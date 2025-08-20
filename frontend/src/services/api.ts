const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  status: string;
  createdAt: string;
}

export interface CreateUserRequest {
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  password: string;
}

export interface Ride {
  id: string;
  userId: string;
  pickupLocation: string;
  destinationLocation: string;
  status: string;
  fare: number;
  rideType: string;
  createdAt: string;
}

export interface CreateRideRequest {
  userId: string;
  pickupLocation: string;
  destinationLocation: string;
  rideType?: string;
}

export interface Payment {
  id: string;
  user_id: string;
  ride_id: string;
  amount: number;
  currency: string;
  status: string;
  payment_method: string;
  transaction_id: string;
  processed_at: string;
  created_at: string;
  updated_at: string;
}

// User Service API
export const userApi = {
  async getUsers(): Promise<User[]> {
    const response = await fetch(`${API_BASE_URL}/api/v1/users`);
    if (!response.ok) {
      throw new Error('Failed to fetch users');
    }
    return response.json();
  },

  async createUser(userData: CreateUserRequest): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/api/v1/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });
    if (!response.ok) {
      throw new Error('Failed to create user');
    }
    return response.json();
  },
};

// Ride Service API
export const rideApi = {
  async getRides(): Promise<Ride[]> {
    const response = await fetch(`${API_BASE_URL}/api/v1/rides`);
    if (!response.ok) {
      throw new Error('Failed to fetch rides');
    }
    return response.json();
  },

  async createRide(rideData: CreateRideRequest): Promise<Ride> {
    const response = await fetch(`${API_BASE_URL}/api/v1/rides`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(rideData),
    });
    if (!response.ok) {
      throw new Error('Failed to create ride');
    }
    return response.json();
  },
};

       // Payment Service API
       export const paymentApi = {
         async getPayments(): Promise<Payment[]> {
           const response = await fetch(`${API_BASE_URL}/api/v1/payments/`);
           if (!response.ok) {
             throw new Error('Failed to fetch payments');
           }
           return response.json();
         },

  async getPayment(id: string): Promise<Payment> {
    const response = await fetch(`${API_BASE_URL}/api/v1/payments/${id}`);
    if (!response.ok) {
      throw new Error('Failed to fetch payment');
    }
    return response.json();
  },
};

// Dashboard API
export const dashboardApi = {
  async getStats() {
    try {
      const [users, payments] = await Promise.all([
        userApi.getUsers(),
        paymentApi.getPayments(),
      ]);

      const completedPayments = payments.filter(payment => payment.status === 'completed');
      
      return {
        totalUsers: users.length,
        totalRevenue: completedPayments.reduce((sum, payment) => sum + payment.amount, 0),
        totalPayments: completedPayments.length,
      };
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      return {
        totalUsers: 0,
        totalRevenue: 0,
        totalPayments: 0
      };
    }
  },

  async getRecentRides(): Promise<Ride[]> {
    try {
      const rides = await rideApi.getRides();
      return rides
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5);
    } catch (error) {
      console.error('Error fetching recent rides:', error);
      return [];
    }
  },
};
