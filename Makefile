# Distributed Ride Sharing Platform Makefile

.PHONY: help build up down proto-gen clean logs test

# Default target
help:
	@echo "Available commands:"
	@echo "  proto-gen  - Generate protocol buffer code for all services"
	@echo "  build      - Build all services"
	@echo "  up         - Start all services with docker-compose"
	@echo "  down       - Stop all services"
	@echo "  logs       - Show logs from all services"
	@echo "  clean      - Clean up containers, images, and volumes"
	@echo "  test       - Run tests for all services"

# Generate protocol buffer code
proto-gen:
	@echo "Generating protocol buffer code..."
	@mkdir -p payment-service/proto
	
	# Generate Go code for payment service only
	protoc --go_out=. --go-grpc_out=. --go_opt=paths=source_relative --go-grpc_opt=paths=source_relative proto/payment.proto
	mv proto/payment.pb.go payment-service/proto/
	mv proto/payment_grpc.pb.go payment-service/proto/
	
	@echo "Protocol buffer code generated successfully!"

# Build all services
build: proto-gen
	@echo "Building all services..."
	docker-compose build

# Start all services
up: build
	@echo "Starting all services..."
	docker-compose up -d

# Stop all services
down:
	@echo "Stopping all services..."
	docker-compose down

# Show logs
logs:
	docker-compose logs -f

# Clean up everything
clean:
	@echo "Cleaning up containers, images, and volumes..."
	docker-compose down -v --rmi all
	docker system prune -f

# Run tests
test:
	@echo "Running tests for all services..."
	# Add test commands for each service here
	@echo "Tests completed!"

# Individual service commands
build-user:
	@echo "Building user service..."
	docker-compose build user-service

build-ride:
	@echo "Building ride service..."
	docker-compose build ride-service

build-payment:
	@echo "Building payment service..."
	docker-compose build payment-service

build-notification:
	@echo "Building notification service..."
	docker-compose build notification-service

build-frontend:
	@echo "Building frontend..."
	docker-compose build frontend

# Development helpers
dev-up:
	@echo "Starting development environment..."
	docker-compose -f docker-compose.yml -f docker-compose.dev.yml up -d

dev-down:
	@echo "Stopping development environment..."
	docker-compose -f docker-compose.yml -f docker-compose.dev.yml down

# Kafka commands
kafka-up:
	@echo "Starting Kafka..."
	docker-compose up -d zookeeper kafka kafka-ui

kafka-down:
	@echo "Stopping Kafka..."
	docker-compose down zookeeper kafka kafka-ui

kafka-logs:
	docker-compose logs -f kafka zookeeper

kafka-topics:
	@echo "Creating Kafka topics..."
	docker exec kafka kafka-topics --create --topic ride-events --bootstrap-server kafka:29092 --partitions 3 --replication-factor 1 --if-not-exists
	docker exec kafka kafka-topics --create --topic payment-events --bootstrap-server kafka:29092 --partitions 3 --replication-factor 1 --if-not-exists
	docker exec kafka kafka-topics --create --topic user-events --bootstrap-server kafka:29092 --partitions 3 --replication-factor 1 --if-not-exists
