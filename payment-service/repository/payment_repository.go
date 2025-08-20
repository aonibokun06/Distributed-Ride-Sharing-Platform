package repository

import (
	"context"
	"time"

	"payment-service/model"

	"github.com/jackc/pgx/v5/pgxpool"
)

type PaymentRepository struct {
	db *pgxpool.Pool
}

func NewPaymentRepository(db *Database) *PaymentRepository {
	return &PaymentRepository{db: db.GetPool()}
}

func (r *PaymentRepository) Create(ctx context.Context, payment *model.Payment) error {
	query := `
		INSERT INTO payments (id, user_id, ride_id, amount, currency, status, payment_method, transaction_id, processed_at, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
	`

	_, err := r.db.Exec(ctx, query,
		payment.ID, payment.UserID, payment.RideID, payment.Amount, payment.Currency,
		payment.Status, payment.PaymentMethod, payment.TransactionID, payment.ProcessedAt,
		payment.CreatedAt, payment.UpdatedAt)

	return err
}

func (r *PaymentRepository) GetByID(ctx context.Context, id string) (*model.Payment, error) {
	query := `
		SELECT id, user_id, ride_id, amount, currency, status, payment_method, transaction_id, processed_at, created_at, updated_at
		FROM payments WHERE id = $1
	`

	var payment model.Payment
	err := r.db.QueryRow(ctx, query, id).Scan(
		&payment.ID, &payment.UserID, &payment.RideID, &payment.Amount, &payment.Currency,
		&payment.Status, &payment.PaymentMethod, &payment.TransactionID, &payment.ProcessedAt,
		&payment.CreatedAt, &payment.UpdatedAt)

	if err != nil {
		return nil, err
	}

	return &payment, nil
}

func (r *PaymentRepository) UpdateStatus(ctx context.Context, id, status string) error {
	query := `
		UPDATE payments SET status = $1, updated_at = $2 WHERE id = $3
	`

	_, err := r.db.Exec(ctx, query, status, time.Now(), id)
	return err
}

func (r *PaymentRepository) GetAll(ctx context.Context) ([]*model.Payment, error) {
	query := `
		SELECT id, user_id, ride_id, amount, currency, status, payment_method, transaction_id, processed_at, created_at, updated_at
		FROM payments ORDER BY created_at DESC
	`

	rows, err := r.db.Query(ctx, query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var payments []*model.Payment
	for rows.Next() {
		var payment model.Payment
		err := rows.Scan(
			&payment.ID, &payment.UserID, &payment.RideID, &payment.Amount, &payment.Currency,
			&payment.Status, &payment.PaymentMethod, &payment.TransactionID, &payment.ProcessedAt,
			&payment.CreatedAt, &payment.UpdatedAt)
		if err != nil {
			return nil, err
		}
		payments = append(payments, &payment)
	}

	return payments, nil
}
