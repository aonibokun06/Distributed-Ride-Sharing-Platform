package main

import (
	"context"
	"fmt"
	"log"
	"net"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	"google.golang.org/grpc"
	"google.golang.org/grpc/reflection"

	"payment-service/config"
	"payment-service/handler"
	pb "payment-service/proto"
	"payment-service/repository"
	"payment-service/service"
)

func main() {
	// Load environment variables
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using environment variables")
	}

	// Initialize configuration
	cfg := config.Load()

	// Initialize database
	db, err := repository.NewDatabase(cfg.Database)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer db.Close()

	// Initialize repositories
	paymentRepo := repository.NewPaymentRepository(db)

	// Initialize services
	paymentService := service.NewPaymentService(paymentRepo)

	// Initialize handlers
	paymentHandler := handler.NewPaymentHandler(paymentService)

	// Create gRPC server
	grpcServer := grpc.NewServer()
	pb.RegisterPaymentServiceServer(grpcServer, &grpcPaymentHandler{handler: paymentHandler})
	reflection.Register(grpcServer)

	// Start gRPC server
	go func() {
		lis, err := net.Listen("tcp", fmt.Sprintf(":%s", cfg.GRPCPort))
		if err != nil {
			log.Fatalf("Failed to listen for gRPC: %v", err)
		}
		log.Printf("gRPC server listening on port %s", cfg.GRPCPort)
		if err := grpcServer.Serve(lis); err != nil {
			log.Fatalf("Failed to serve gRPC: %v", err)
		}
	}()

	// Create HTTP server
	router := gin.Default()

	// Add middleware
	router.Use(gin.Logger())
	router.Use(gin.Recovery())

	// Setup routes
	setupRoutes(router, paymentHandler)

	// Create HTTP server
	httpServer := &http.Server{
		Addr:    fmt.Sprintf(":%s", cfg.HTTPPort),
		Handler: router,
	}

	// Start HTTP server
	go func() {
		log.Printf("HTTP server listening on port %s", cfg.HTTPPort)
		if err := httpServer.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Failed to start HTTP server: %v", err)
		}
	}()

	// Wait for interrupt signal to gracefully shutdown the servers
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	log.Println("Shutting down servers...")

	// Graceful shutdown
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	// Shutdown HTTP server
	if err := httpServer.Shutdown(ctx); err != nil {
		log.Printf("HTTP server forced to shutdown: %v", err)
	}

	// Shutdown gRPC server
	grpcServer.GracefulStop()

	log.Println("Servers exited")
}

// gRPC wrapper to handle method name conflicts
type grpcPaymentHandler struct {
	pb.UnimplementedPaymentServiceServer
	handler *handler.PaymentHandler
}

func (g *grpcPaymentHandler) ProcessPayment(ctx context.Context, req *pb.ProcessPaymentRequest) (*pb.ProcessPaymentResponse, error) {
	return g.handler.ProcessPaymentGRPC(ctx, req)
}

func (g *grpcPaymentHandler) GetPayment(ctx context.Context, req *pb.GetPaymentRequest) (*pb.GetPaymentResponse, error) {
	return g.handler.GetPaymentGRPC(ctx, req)
}

func setupRoutes(router *gin.Engine, paymentHandler *handler.PaymentHandler) {
	// Health check
	router.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"message": "Payment Service is running!"})
	})

	// API routes
	api := router.Group("/api/v1")
	{
		payments := api.Group("/payments")
		{
			payments.GET("/", paymentHandler.ListAllPayments)
			payments.POST("/", paymentHandler.ProcessPayment)
			payments.GET("/:id", paymentHandler.GetPayment)
		}
	}
}
