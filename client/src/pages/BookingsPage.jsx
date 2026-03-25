import React, { useState, useEffect } from 'react'
import { Loader, Calendar, DollarSign, AlertCircle, Trash2, Eye, CheckCircle, Clock, XCircle } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import PaymentModal from '../components/PaymentModal'
import { bookings } from '../services/api'
import { Link } from 'react-router-dom'

function BookingsPage() {
  const [studentBookings, setStudentBookings] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [filterStatus, setFilterStatus] = useState('all')
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    fetchBookings()
  }, [])

  const fetchBookings = async () => {
    try {
      setIsLoading(true)
      setError('')
      const { data } = await bookings.getStudentBookings()
      setStudentBookings(data.bookings || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load bookings')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancelBooking = async (bookingId) => {
    try {
      await bookings.cancel(bookingId, { reason: 'User cancelled booking' })
      setSuccessMessage('Booking cancelled successfully')
      setDeleteConfirm(null)
      fetchBookings()
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel booking')
    }
  }

  const handlePaymentSuccess = () => {
    setShowPaymentModal(false)
    fetchBookings()
    setSuccessMessage('Payment submitted successfully!')
    setTimeout(() => setSuccessMessage(''), 3000)
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-4 h-4" />
      case 'pending':
        return <Clock className="w-4 h-4" />
      case 'rejected':
        return <XCircle className="w-4 h-4" />
      case 'cancelled':
        return <XCircle className="w-4 h-4" />
      default:
        return null
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      case 'cancelled':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-teal-100 text-teal-800'
    }
  }

  const getPaymentColor = (status) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-teal-100 text-teal-800'
    }
  }

  const filteredBookings = filterStatus === 'all' 
    ? studentBookings 
    : studentBookings.filter(b => b.status === filterStatus)

  const canCancel = (booking) => {
    return booking.status !== 'cancelled' && booking.paymentStatus !== 'paid'
  }

  const canPay = (booking) => {
    const isPayWindow = booking.status === 'pending' || booking.status === 'approved'
    if (!isPayWindow) return false
    if (booking.paymentStatus === 'paid') return false

    // If proof is already submitted and waiting for owner verification, block resubmission.
    if (booking.payment?.status === 'pending') return false

    return true
  }

  return (
    <div className="min-h-screen bg-teal-50/30 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-12">
        <div className="flex items-center gap-3 mb-8">
          <Calendar className="w-8 h-8 text-teal-600" />
          <h1 className="text-3xl font-bold text-teal-900">My Bookings</h1>
        </div>

        {successMessage && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            {successMessage}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            {error}
          </div>
        )}

        {/* Filter Tabs */}
        {studentBookings.length > 0 && (
          <div className="flex gap-2 mb-6 flex-wrap">
            {['all', 'pending', 'approved', 'rejected', 'cancelled'].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors capitalize ${
                  filterStatus === status
                    ? 'bg-teal-600 text-white'
                    : 'bg-white text-teal-600 border border-teal-200 hover:bg-teal-50'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="text-center">
              <Loader className="w-10 h-10 text-teal-600 animate-spin mx-auto mb-3" />
              <p className="text-teal-600">Loading bookings...</p>
            </div>
          </div>
        ) : filteredBookings.length > 0 ? (
          <div className="grid gap-6">
            {filteredBookings.map((booking) => (
              <div key={booking._id} className="bg-white rounded-xl border border-teal-100 p-6 hover:shadow-lg transition-shadow">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold text-teal-900">{booking.hostel?.name}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize inline-flex items-center gap-1 ${getStatusColor(booking.status)}`}>
                        {getStatusIcon(booking.status)}
                        {booking.status}
                      </span>
                    </div>
                    <p className="text-sm text-teal-600">Room {booking.room?.roomNumber} • {booking.hostel?.city}</p>
                  </div>
                  
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize inline-flex items-center gap-1 ${getPaymentColor(booking.paymentStatus)}`}>
                    {booking.paymentStatus === 'paid' ? <CheckCircle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                    {booking.paymentStatus}
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-6">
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
                    <p className="text-teal-500 text-xs uppercase tracking-wider">Rent/Month</p>
                    <p className="text-teal-800 font-medium">PKR {booking.room?.monthlyRent?.toLocaleString()}</p>
                  </div>
                </div>

                {booking.notes && (
                  <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800"><span className="font-semibold">Notes:</span> {booking.notes}</p>
                  </div>
                )}

                {booking.cancellationReason && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-800"><span className="font-semibold">Cancellation Reason:</span> {booking.cancellationReason}</p>
                  </div>
                )}

                <div className="flex gap-2 flex-wrap">
                  <Link
                    to={`/booking/${booking._id}`}
                    className="px-4 py-2 bg-teal-100 hover:bg-teal-200 text-teal-700 font-medium rounded-lg transition-colors flex items-center gap-2 text-sm"
                  >
                    <Eye className="w-4 h-4" />
                    View Details
                  </Link>

                  {canPay(booking) && (
                    <button
                      onClick={() => {
                        setSelectedBooking(booking)
                        setShowPaymentModal(true)
                      }}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2 text-sm"
                    >
                      <DollarSign className="w-4 h-4" />
                      Pay Now
                    </button>
                  )}

                  {canCancel(booking) && (
                    <button
                      onClick={() => setDeleteConfirm(booking._id)}
                      className="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 font-medium rounded-lg transition-colors flex items-center gap-2 text-sm"
                    >
                      <Trash2 className="w-4 h-4" />
                      Cancel
                    </button>
                  )}
                </div>

                {deleteConfirm === booking._id && (
                  <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-800 mb-3">Are you sure you want to cancel this booking?</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleCancelBooking(booking._id)}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors"
                      >
                        Yes, Cancel Booking
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(null)}
                        className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm font-medium rounded-lg transition-colors"
                      >
                        No, Keep It
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center bg-white rounded-xl border border-teal-100 p-8">
            <AlertCircle className="w-12 h-12 text-teal-400 mb-4" />
            <h3 className="text-lg font-semibold text-teal-800 mb-2">
              {filterStatus === 'all' ? 'No bookings yet' : `No ${filterStatus} bookings`}
            </h3>
            <p className="text-teal-600 mb-6">Start exploring hostels and make your first booking!</p>
            <Link to="/find-hostels" className="px-6 py-2 bg-teal-600 text-white font-medium rounded-lg hover:bg-teal-700">
              Browse Hostels
            </Link>
          </div>
        )}
      </main>

      {showPaymentModal && (
        <PaymentModal 
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          booking={selectedBooking}
          onSuccess={handlePaymentSuccess}
        />
      )}

      <Footer />
    </div>
  )
}

export default BookingsPage
