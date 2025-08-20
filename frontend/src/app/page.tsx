'use client'

import { useState } from 'react'
import Header from '@/components/Header'
import Dashboard from '@/components/Dashboard'
import UserManagement from '@/components/UserManagement'
import RideBooking from '@/components/RideBooking'
import PaymentHistory from '@/components/PaymentHistory'

export default function Home() {
  const [activeTab, setActiveTab] = useState('dashboard')

  const tabs = [
    { id: 'dashboard', name: 'Dashboard', component: Dashboard },
    { id: 'users', name: 'User Management', component: UserManagement },
    { id: 'rides', name: 'Ride Booking', component: RideBooking },
    { id: 'payments', name: 'Payment History', component: PaymentHistory },
  ]

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component || Dashboard

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tab Navigation */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Active Tab Content */}
        <div className="bg-white rounded-lg shadow">
          <ActiveComponent />
        </div>
      </div>
    </div>
  )
}
