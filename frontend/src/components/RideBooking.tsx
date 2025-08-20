'use client'

import { useState, useEffect } from 'react'
import { MapPin, Car, Clock, DollarSign, Navigation, CreditCard } from 'lucide-react'
import { rideApi, userApi, Ride, CreateRideRequest, User } from '../services/api'

export default function RideBooking() {
  const [rides, setRides] = useState<Ride[]>([])
  const [loading, setLoading] = useState(true)
  const [showBookingForm, setShowBookingForm] = useState(false)
  const [bookingForm, setBookingForm] = useState({
    userId: '',
    pickupLocation: '',
    destinationLocation: '',
    rideType: 'standard'
  })
  const [calculatedFare, setCalculatedFare] = useState<number | null>(null)
  const [showPaymentForm, setShowPaymentForm] = useState(false)
  const [paymentForm, setPaymentForm] = useState({
    paymentMethod: 'credit_card',
    paymentToken: 'tok_' + Math.random().toString(36).substr(2, 9)
  })
  const [users, setUsers] = useState<User[]>([])

  useEffect(() => {
    fetchRides()
    fetchUsers()
  }, [])

  useEffect(() => {
    calculateFare()
  }, [bookingForm.pickupLocation, bookingForm.destinationLocation, bookingForm.rideType])

  const fetchRides = async () => {
    try {
      const ridesData = await rideApi.getRides()
      setRides(ridesData)
    } catch (error) {
      console.error('Error fetching rides:', error)
      // Fallback to empty array if API fails
      setRides([])
    } finally {
      setLoading(false)
    }
  }

  const fetchUsers = async () => {
    try {
      const usersData = await userApi.getUsers()
      setUsers(usersData)
    } catch (error) {
      console.error('Error fetching users:', error)
      setUsers([])
    }
  }

  const calculateFare = () => {
    if (!bookingForm.pickupLocation || !bookingForm.destinationLocation) {
      setCalculatedFare(null)
      return
    }
    
    // Simple fare calculation based on ride type and distance estimation
    const baseFare = 5.0
    const distanceEstimate = Math.abs(bookingForm.pickupLocation.length - bookingForm.destinationLocation.length) + 5
    
    let perKmRate = 1.5
    if (bookingForm.rideType === 'premium') {
      perKmRate = 2.5
    } else if (bookingForm.rideType === 'pool') {
      perKmRate = 1.0
    }
    
    const fare = baseFare + (distanceEstimate * perKmRate)
    setCalculatedFare(Math.round(fare * 100) / 100) // Round to 2 decimal places
  }

  const handleBookRide = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const rideData: CreateRideRequest = {
        userId: bookingForm.userId,
        pickupLocation: bookingForm.pickupLocation,
        destinationLocation: bookingForm.destinationLocation,
        rideType: bookingForm.rideType
      }
      
      const newRide = await rideApi.createRide(rideData)
      setRides([newRide, ...rides])
      setShowPaymentForm(true) // Show payment form after ride creation
    } catch (error) {
      console.error('Error booking ride:', error)
    }
  }

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      // Get the latest ride (the one we just created)
      const latestRide = rides[0]
      
      const paymentData = {
        user_id: latestRide.userId,
        ride_id: latestRide.id,
        amount: latestRide.fare, // Use the backend-calculated fare
        currency: 'USD',
        payment_method: paymentForm.paymentMethod,
        payment_token: paymentForm.paymentToken
      }
      
      // Create payment
      await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost'}/api/v1/payments/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentData),
      })
      
      // Reset forms
      setBookingForm({ 
        userId: '', 
        pickupLocation: '', 
        destinationLocation: '', 
        rideType: 'standard' 
      })
      setPaymentForm({
        paymentMethod: 'credit_card',
        paymentToken: 'tok_' + Math.random().toString(36).substr(2, 9)
      })
      setCalculatedFare(null)
      setShowBookingForm(false)
      setShowPaymentForm(false)
      
      alert('Ride booked and payment completed successfully!')
    } catch (error) {
      console.error('Error processing payment:', error)
      alert('Payment failed. Please try again.')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-100 text-green-800'
      case 'IN_PROGRESS':
        return 'bg-blue-100 text-blue-800'
      case 'REQUESTED':
        return 'bg-yellow-100 text-yellow-800'
      case 'CANCELLED':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getRideTypeIcon = (rideType: string) => {
    switch (rideType) {
      case 'premium':
        return '🚗'
      case 'pool':
        return '🚐'
      default:
        return '🚙'
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Ride Booking</h1>
        <button
          onClick={() => setShowBookingForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center"
        >
          <Car className="h-4 w-4 mr-2" />
          Book a Ride
        </button>
      </div>

      {/* Booking Form */}
      {showBookingForm && (
        <div className="mb-6 p-6 bg-gray-50 rounded-lg border text-black">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Book a New Ride</h2>
          <form onSubmit={handleBookRide} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select User</label>
                <select
                  required
                  value={bookingForm.userId}
                  onChange={(e) => setBookingForm({ ...bookingForm, userId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Choose a user...</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.firstName} {user.lastName} ({user.email})
                    </option>
                  ))}
                </select>
                {users.length === 0 && (
                  <p className="text-sm text-red-600 mt-1">
                    No users available. Please create a user first in User Management.
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ride Type</label>
                <select
                  value={bookingForm.rideType}
                  onChange={(e) => setBookingForm({ ...bookingForm, rideType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="standard">Standard</option>
                  <option value="premium">Premium</option>
                  <option value="pool">Pool</option>
                </select>
              </div>
            </div>
            
            {/* Fare Display */}
            {calculatedFare && (
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-blue-900">Estimated Fare</p>
                    <p className="text-2xl font-bold text-blue-600">${calculatedFare}</p>
                    <p className="text-xs text-blue-600 mt-1">*Final fare will be calculated when ride is booked</p>
                  </div>
                  <DollarSign className="h-8 w-8 text-blue-600" />
                </div>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pickup Location</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  required
                  value={bookingForm.pickupLocation}
                  onChange={(e) => setBookingForm({ ...bookingForm, pickupLocation: e.target.value })}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter pickup location"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Destination</label>
              <div className="relative">
                <Navigation className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  required
                  value={bookingForm.destinationLocation}
                  onChange={(e) => setBookingForm({ ...bookingForm, destinationLocation: e.target.value })}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter destination"
                />
              </div>
            </div>
            <div className="flex space-x-2">
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Book Ride
              </button>
              <button
                type="button"
                onClick={() => setShowBookingForm(false)}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Payment Form */}
      {showPaymentForm && rides.length > 0 && (
        <div className="mb-6 p-6 bg-green-50 rounded-lg border border-green-200">
          <h2 className="text-lg font-medium text-green-900 mb-4">Complete Payment</h2>
          <form onSubmit={handlePayment} className="space-y-4">
            <div className="bg-white p-4 rounded-lg border">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Payment Summary</h3>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Total Amount</p>
                  <p className="text-2xl font-bold text-green-600">${rides[0].fare}</p>
                </div>
              </div>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
                  <select
                    value={paymentForm.paymentMethod}
                    onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="credit_card">Credit Card</option>
                    <option value="debit_card">Debit Card</option>
                    <option value="digital_wallet">Digital Wallet</option>
                    <option value="bank_transfer">Bank Transfer</option>
                  </select>
                </div>
                
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-sm text-gray-600">
                    <strong>Note:</strong> This is a demo payment. No actual charges will be made.
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex space-x-3">
              <button
                type="submit"
                className="flex-1 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 flex items-center justify-center"
              >
                <CreditCard className="h-4 w-4 mr-2" />
                Complete Payment
              </button>
              <button
                type="button"
                onClick={() => setShowPaymentForm(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Rides Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Ride History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ride Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fare
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Requested
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {rides.map((ride) => (
                <tr key={ride.id}>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center text-sm">
                        <MapPin className="h-4 w-4 text-gray-400 mr-1" />
                        <span className="text-gray-900 font-medium">From:</span>
                        <span className="text-gray-500 ml-1">{ride.pickupLocation}</span>
                      </div>
                      <div className="flex items-center text-sm">
                        <Navigation className="h-4 w-4 text-gray-400 mr-1" />
                        <span className="text-gray-900 font-medium">To:</span>
                        <span className="text-gray-500 ml-1">{ride.destinationLocation}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className="text-2xl mr-2">{getRideTypeIcon(ride.rideType)}</span>
                      <span className="text-sm font-medium text-gray-900 capitalize">{ride.rideType}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(ride.status)}`}>
                      {ride.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-900">
                      <DollarSign className="h-4 w-4 text-green-600 mr-1" />
                      {ride.fare?.toFixed(2) || '0.00'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 text-gray-400 mr-1" />
                      {new Date(ride.createdAt).toLocaleString()}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
