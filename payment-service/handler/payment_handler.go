package handler

import (
	"context"
	"net/http"
	"time"

	"payment-service/model"
	pb "payment-service/proto"
	"payment-service/service"

	"github.com/gin-gonic/gin"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
)

type PaymentHandler struct {
	pb.UnimplementedPaymentServiceServer
	service *service.PaymentService
}

func NewPaymentHandler(service *service.PaymentService) *PaymentHandler {
	return &PaymentHandler{service: service}
}

// HTTP Handlers

func (h *PaymentHandler) ProcessPayment(c *gin.Context) {
	var req model.CreatePaymentRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	payment, err := h.service.ProcessPayment(c.Request.Context(), &req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, payment)
}

func (h *PaymentHandler) GetPayment(c *gin.Context) {
	id := c.Param("id")
	if id == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "payment ID is required"})
		return
	}

	payment, err := h.service.GetPayment(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, payment)
}

func (h *PaymentHandler) ListAllPayments(c *gin.Context) {
	payments, err := h.service.ListAllPayments(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, payments)
}

// gRPC Handlers

func (h *PaymentHandler) ProcessPaymentGRPC(ctx context.Context, req *pb.ProcessPaymentRequest) (*pb.ProcessPaymentResponse, error) {
	createReq := &model.CreatePaymentRequest{
		UserID:        req.UserId,
		RideID:        req.RideId,
		Amount:        req.Amount,
		Currency:      req.Currency,
		PaymentMethod: req.PaymentMethod.String(),
		PaymentToken:  req.PaymentToken,
		Description:   req.Description,
	}

	payment, err := h.service.ProcessPayment(ctx, createReq)
	if err != nil {
		return &pb.ProcessPaymentResponse{
			Success:      false,
			ErrorMessage: err.Error(),
		}, nil
	}

	grpcPayment := &pb.Payment{
		Id:            payment.ID,
		UserId:        payment.UserID,
		RideId:        payment.RideID,
		Amount:        payment.Amount,
		Currency:      payment.Currency,
		Status:        pb.PaymentStatus(pb.PaymentStatus_value[payment.Status]),
		PaymentMethod: pb.PaymentMethod(pb.PaymentMethod_value[payment.PaymentMethod]),
		TransactionId: payment.TransactionID,
		ProcessedAt:   payment.ProcessedAt.Format(time.RFC3339),
		CreatedAt:     payment.CreatedAt.Format(time.RFC3339),
		UpdatedAt:     payment.UpdatedAt.Format(time.RFC3339),
	}

	return &pb.ProcessPaymentResponse{
		Payment: grpcPayment,
		Message: "Payment processed successfully",
		Success: true,
	}, nil
}

func (h *PaymentHandler) GetPaymentGRPC(ctx context.Context, req *pb.GetPaymentRequest) (*pb.GetPaymentResponse, error) {
	payment, err := h.service.GetPayment(ctx, req.PaymentId)
	if err != nil {
		return nil, status.Errorf(codes.NotFound, "payment not found: %v", err)
	}

	grpcPayment := &pb.Payment{
		Id:            payment.ID,
		UserId:        payment.UserID,
		RideId:        payment.RideID,
		Amount:        payment.Amount,
		Currency:      payment.Currency,
		Status:        pb.PaymentStatus(pb.PaymentStatus_value[payment.Status]),
		PaymentMethod: pb.PaymentMethod(pb.PaymentMethod_value[payment.PaymentMethod]),
		TransactionId: payment.TransactionID,
		ProcessedAt:   payment.ProcessedAt.Format(time.RFC3339),
		CreatedAt:     payment.CreatedAt.Format(time.RFC3339),
		UpdatedAt:     payment.UpdatedAt.Format(time.RFC3339),
	}

	return &pb.GetPaymentResponse{
		Payment: grpcPayment,
	}, nil
}
