package service

import (
	"context"
	"fmt"
	"log"
	"time"

	"payment-service/model"
	"payment-service/repository"
)

type PaymentService struct {
	repo *repository.PaymentRepository
}

func NewPaymentService(repo *repository.PaymentRepository) *PaymentService {
	return &PaymentService{repo: repo}
}

func (s *PaymentService) ProcessPayment(ctx context.Context, req *model.CreatePaymentRequest) (*model.Payment, error) {
	log.Printf("Processing payment for user: %s, ride: %s, amount: %.2f", req.UserID, req.RideID, req.Amount)

	// Create new payment
	payment := model.NewPayment(req.UserID, req.RideID, req.Amount, req.Currency, req.PaymentMethod)

	// Validate payment method
	if !s.isValidPaymentMethod(req.PaymentMethod) {
		payment.Status = model.PaymentStatusFailed
		if err := s.repo.Create(ctx, payment); err != nil {
			return nil, fmt.Errorf("failed to save failed payment: %w", err)
		}
		return nil, fmt.Errorf("invalid payment method: %s", req.PaymentMethod)
	}

	// Simulate payment processing
	payment.Status = model.PaymentStatusProcessing
	if err := s.repo.Create(ctx, payment); err != nil {
		return nil, fmt.Errorf("failed to create payment: %w", err)
	}

	// Simulate payment gateway processing
	success := s.simulatePaymentGateway(req.PaymentToken, req.Amount)
	if success {
		payment.Status = model.PaymentStatusCompleted
		payment.ProcessedAt = time.Now()
	} else {
		payment.Status = model.PaymentStatusFailed
	}

	// Update payment status
	if err := s.repo.UpdateStatus(ctx, payment.ID, payment.Status); err != nil {
		return nil, fmt.Errorf("failed to update payment status: %w", err)
	}

	log.Printf("Payment processed successfully. ID: %s, Status: %s", payment.ID, payment.Status)
	return payment, nil
}

func (s *PaymentService) GetPayment(ctx context.Context, id string) (*model.Payment, error) {
	payment, err := s.repo.GetByID(ctx, id)
	if err != nil {
		return nil, fmt.Errorf("payment not found: %w", err)
	}
	return payment, nil
}

func (s *PaymentService) ListAllPayments(ctx context.Context) ([]*model.Payment, error) {
	payments, err := s.repo.GetAll(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to get all payments: %w", err)
	}
	return payments, nil
}

// Helper methods

func (s *PaymentService) isValidPaymentMethod(method string) bool {
	validMethods := []string{
		model.PaymentMethodCreditCard,
		model.PaymentMethodDebitCard,
		model.PaymentMethodDigitalWallet,
		model.PaymentMethodBankTransfer,
	}

	for _, validMethod := range validMethods {
		if method == validMethod {
			return true
		}
	}
	return false
}

func (s *PaymentService) simulatePaymentGateway(token string, amount float64) bool {
	// Simulate payment gateway processing
	// In a real implementation, this would call an actual payment gateway
	time.Sleep(100 * time.Millisecond) // Simulate processing time

	// Simulate 95% success rate
	return true // For demo purposes, always return true
}
