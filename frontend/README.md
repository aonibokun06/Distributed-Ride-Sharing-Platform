# RideShare Frontend

A modern Next.js frontend for the RideShare distributed ride-sharing platform.

## Features

- **Dashboard**: Overview of platform statistics and recent rides
- **User Management**: Create, view, and manage users
- **Ride Booking**: Book new rides and view ride history
- **Payment History**: Track payment transactions and revenue

## Tech Stack

- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Beautiful icons
- **Axios**: HTTP client for API calls

## Getting Started

### Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

The frontend will be available at `http://localhost:3000`

### Production

```bash
# Build the application
npm run build

# Start production server
npm start
```

### Docker

```bash
# Build and run with Docker Compose
make up

# Or build just the frontend
make build-frontend
```

## API Integration

The frontend is designed to integrate with the following microservices:

- **User Service**: Port 8081 - User management
- **Ride Service**: Port 8082 - Ride booking and management
- **Payment Service**: Port 8083 - Payment processing
- **Notification Service**: Port 8084 - Notifications

## Project Structure

```
src/
├── app/                 # Next.js App Router
│   ├── layout.tsx      # Root layout
│   └── page.tsx        # Main dashboard page
├── components/         # React components
│   ├── Header.tsx      # Navigation header
│   ├── Dashboard.tsx   # Dashboard overview
│   ├── UserManagement.tsx # User management interface
│   ├── RideBooking.tsx # Ride booking interface
│   └── PaymentHistory.tsx # Payment tracking
└── styles/            # Global styles
```

## Development Notes

- Currently uses mock data for demonstration
- Ready for API integration with the backend services
- Responsive design for mobile and desktop
- TypeScript for better development experience
