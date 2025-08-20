# Distributed Ride Sharing Platform

This is a ride-sharing platform built with a microservice architecture. I created this project to explore my interests in microservices and backend infrastructure. 

## Architecture

- `frontend` (Next.js): Admin dashboard and simple UI workflow
- `api-gateway` (Nginx): Routes frontend requests to backend services with CORS configured
- `user-service` (Java Spring Boot): User management
- `ride-service` (Java Spring Boot): Ride booking and fare calculation
- `payment-service` (Go): Payment processing (HTTP + gRPC server)
- `notification-service` (Node.js): Kafka consumer that sends ride booking emails
- `postgres` per service: `user_db`, `ride_db`, `payment_db`
- `kafka` + `zookeeper`: Event streaming 

### Communication
- Frontend → Backend: REST via Nginx (`http://localhost/...`)
- Service-to-service: gRPC from `ride-service` → `payment-service` (port 9093)
- Events: Kafka topic `ride-events` (produced by `ride-service`, consumed by `notification-service`)

## Tech Stack
- Java Spring Boot
- Go 
- Node.js 
- Next.js 
- Kafka 
- PostgreSQL
- Docker + Docker Compose
- Protobuf for gRPC contracts (payment only)

## Getting Started

### Prerequisites
- Docker and Docker Compose
- Make


   
### Quick Start
1. Start everything
   ```bash
   make up
   ```

2. Open the app
   - Frontend: `http://localhost:3000`
   - API Gateway (Nginx): `http://localhost`

3. Stop everything
   ```bash
   make down
   ```

### Rebuilds
- Rebuild all services:
  ```bash
  make build
  ```
- Frontend only (when UI changes don't show):
  ```bash
  docker-compose build frontend && docker-compose up -d frontend
  ```
## Real Email notifications

The `notification-service` sends a booking email when a ride is created. By default it uses the email in `SMTP_USER` both to authenticate (when enabled) and as the recipient address.

1. Create `notification-service/.env` with your email
   ```env
   # Recipient and (if sending real mail) SMTP username
   SMTP_USER=your-email@example.com

   # If you want to actually send emails (not just log them), provide SMTP creds
   # For Gmail, use an App Password (requires 2FA). Do NOT use your normal password.
   SMTP_PASS=your-app-password
   ```

   Notes:
   - If `SMTP_USER`/`SMTP_PASS` are NOT set, emails are not sent; they are logged to the console as "EMAIL WOULD BE SENT" with the `to` address taken from `SMTP_USER` if present.
   - With Gmail, enable 2-Step Verification and create an App Password for SMTP.

2. Restart the notification service
   ```bash
   docker-compose up -d --build notification-service
   ```

## Project Structure
```
├── docker-compose.yml          # Orchestration
├── nginx.conf                  # API Gateway config 
├── Makefile                    # Common tasks
├── frontend/                   # Next.js app
├── user-service/               # Spring Boot user service
├── ride-service/               # Spring Boot ride service (gRPC client)
├── payment-service/            # Go payment service (HTTP + gRPC server)
├── notification-service/       # Node.js Kafka consumer + email sender
└── proto/                      # Protos 
```

## Services & Ports
- Frontend: 3000
- API Gateway (Nginx): 80 
- User Service: 8081 
- Ride Service: 8082 
- Payment Service: 8083, gRPC: 9093
- Notification Service: 8084 (internal), consumes Kafka `ride-events`

## Core Workflow
1. Create a user in the User Management tab
2. Book a ride selecting an existing user in the Ride Booking tab
3. Ride Service saves the ride, calculates a mock fare
4. Ride Service calls Payment Service via gRPC to create a payment (status `completed`)
5. Ride Service publishes a `RIDE_BOOKED` Kafka event
6. Notification Service consumes the event and sends a booking email
7. Dashboard shows total revenue (from completed payments) and total users; Payment History shows transactions


## Notes
- Java services expose REST only; gRPC is used as a client in `ride-service` to call the Payment Service gRPC server
- Kafka is active and required for email notifications
- CORS is handled at the API Gateway (`nginx.conf`)



