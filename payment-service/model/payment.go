package model

import (
	"time"

	"github.com/google/uuid"
)

type Payment struct {
	ID            string    `json:"id" db:"id"`
	UserID        string    `json:"user_id" db:"user_id"`
	RideID        string    `json:"ride_id" db:"ride_id"`
	Amount        float64   `json:"amount" db:"amount"`
	Currency      string    `json:"currency" db:"currency"`
	Status        string    `json:"status" db:"status"`
	PaymentMethod string    `json:"payment_method" db:"payment_method"`
	TransactionID string    `json:"transaction_id" db:"transaction_id"`
	ProcessedAt   time.Time `json:"processed_at" db:"processed_at"`
	CreatedAt     time.Time `json:"created_at" db:"created_at"`
	UpdatedAt     time.Time `json:"updated_at" db:"updated_at"`
}

type CreatePaymentRequest struct {
	UserID        string  `json:"user_id" binding:"required"`
	RideID        string  `json:"ride_id" binding:"required"`
	Amount        float64 `json:"amount" binding:"required"`
	Currency      string  `json:"currency" binding:"required"`
	PaymentMethod string  `json:"payment_method" binding:"required"`
	PaymentToken  string  `json:"payment_token" binding:"required"`
	Description   string  `json:"description"`
}

const (
	PaymentStatusPending    = "pending"
	PaymentStatusProcessing = "processing"
	PaymentStatusCompleted  = "completed"
	PaymentStatusFailed     = "failed"
)

const (
	PaymentMethodCreditCard    = "credit_card"
	PaymentMethodDebitCard     = "debit_card"
	PaymentMethodDigitalWallet = "digital_wallet"
	PaymentMethodBankTransfer  = "bank_transfer"
)

func NewPayment(userID, rideID string, amount float64, currency, paymentMethod string) *Payment {
	return &Payment{
		ID:            uuid.New().String(),
		UserID:        userID,
		RideID:        rideID,
		Amount:        amount,
		Currency:      currency,
		Status:        PaymentStatusPending,
		PaymentMethod: paymentMethod,
		TransactionID: uuid.New().String(),
		ProcessedAt:   time.Now(),
		CreatedAt:     time.Now(),
		UpdatedAt:     time.Now(),
	}
}
