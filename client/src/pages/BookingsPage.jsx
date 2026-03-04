import React, { useState, useEffect } from 'react'
import { Loader, Calendar, DollarSign, AlertCircle } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { bookings, payments } from '../services/api'

function BookingsPage() {
  const [studentBookings, setStudentBookings] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [showPaymentModal, setShowPaymentModal] = useState(false)

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setIsLoading(true)
        const { data } = await bookings.getStudentBookings()
        setStudentBookings(data.data || [])
      } catch (err) {
        setError('Failed to load bookings',err.response?.data?.message || err.message)
      } finally {
        setIsLoading(false)
      }
    }

    fetchBookings()
  }, [])

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-teal-100 text-teal-800'
    }
  }

  return (
    <div className="min-h-screen bg-teal-50/30 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-12">
        <div className="flex items-center gap-3 mb-8">
          <Calendar className="w-8 h-8 text-teal-600" />
          <h1 className="text-3xl font-bold text-teal-900">My Bookings</h1>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="text-center">
              <Loader className="w-10 h-10 text-teal-600 animate-spin mx-auto mb-3" />
              <p className="text-teal-600">Loading bookings...</p>
            </div>
          </div>
        ) : studentBookings.length > 0 ? (
          <div className="grid gap-6">
            {studentBookings.map((booking) => (
              <div key={booking._id} className="bg-white rounded-xl border border-teal-100 p-6 hover:shadow-lg transition-shadow">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold text-teal-900">{booking.hostel?.name}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusColor(booking.status)}`}>
                        {booking.status}
                      </span>
                    </div>
                    <p className="text-sm text-teal-600 mb-3">Room {booking.room?.roomNumber} • {booking.hostel?.city}</p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-teal-500 text-xs uppercase tracking-wider">Check-in</p>
                        <p className="text-teal-800 font-medium">
                          {new Date(booking.checkInDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-teal-500 text-xs uppercase tracking-wider">Check-out</p>
                        <p className="text-teal-800 font-medium">
                          {new Date(booking.checkOutDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-teal-500 text-xs uppercase tracking-wider">Duration</p>
                        <p className="text-teal-800 font-medium">{booking.durationMonths} month(s)</p>
                      </div>
                      <div>
                        <p className="text-teal-500 text-xs uppercase tracking-wider">Payment</p>
                        <p className={`font-medium ${booking.paymentStatus === 'paid' ? 'text-green-600' : 'text-red-600'}`}>
                          {booking.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 w-full md:w-auto">
                    {booking.paymentStatus !== 'paid' && (
                      <button
                        onClick={() => { setSelectedBooking(booking); setShowPaymentModal(true); }}
                        className="flex-1 md:flex-none px-6 py-2 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-lg transition-colors"
                      >
                        <DollarSign className="w-4 h-4 inline mr-2" />
                        Pay Now
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <AlertCircle className="w-12 h-12 text-teal-400 mb-4" />
            <h3 className="text-lg font-semibold text-teal-800 mb-2">No bookings yet</h3>
            <p className="text-teal-600 mb-6">Start exploring hostels and make your first booking!</p>
            <a href="/find-hostels" className="px-6 py-2 bg-teal-600 text-white font-medium rounded-lg hover:bg-teal-700">
              Browse Hostels
            </a>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default BookingsPage
