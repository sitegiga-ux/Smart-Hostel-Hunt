import React, { useState, useEffect } from 'react'
import { Loader, Calendar, DollarSign, AlertCircle, CheckCircle, Clock, XCircle, Eye } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { bookings } from '../services/api'
import { Link } from 'react-router-dom'

function OwnerBookingsPage() {
  const [ownerBookings, setOwnerBookings] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [successMessage, setSuccessMessage] = useState('')
  const [actionLoading, setActionLoading] = useState(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [showRejectionModal, setShowRejectionModal] = useState(null)
  const [paymentRejectReason, setPaymentRejectReason] = useState('')
  const [showPaymentRejectModal, setShowPaymentRejectModal] = useState(null)

  useEffect(() => {
    fetchBookings()
  }, [])

  const fetchBookings = async () => {
    try {
      setIsLoading(true)
      setError('')
      const { data } = await bookings.getOwnerBookings()
      setOwnerBookings(data.bookings || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load bookings')
    } finally {
      setIsLoading(false)
    }
  }

  const handleApproveBooking = async (bookingId) => {
    try {
      setActionLoading(bookingId)
      await bookings.updateStatus(bookingId, { status: 'approved' })
      setSuccessMessage('Booking approved successfully!')
      fetchBookings()
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to approve booking')
    } finally {
      setActionLoading(null)
    }
  }

  const handleRejectBooking = async (bookingId) => {
    try {
      setActionLoading(bookingId)
      await bookings.updateStatus(bookingId, { status: 'rejected' })
      setSuccessMessage('Booking rejected successfully!')
      setShowRejectionModal(null)
      setRejectionReason('')
      fetchBookings()
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject booking')
    } finally {
      setActionLoading(null)
    }
  }

  const handleConfirmPayment = async (bookingId) => {
    try {
      setActionLoading(bookingId)
      await bookings.updatePaymentStatus(bookingId, { status: 'confirmed' })
      setSuccessMessage('Payment confirmed successfully!')
      fetchBookings()
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to confirm payment')
    } finally {
      setActionLoading(null)
    }
  }

  const handleRejectPayment = async (bookingId) => {
    try {
      setActionLoading(bookingId)
      await bookings.updatePaymentStatus(bookingId, { 
        status: 'rejected',
        rejectionReason: paymentRejectReason || 'Invalid payment proof'
      })
      setSuccessMessage('Payment rejected successfully!')
      setShowPaymentRejectModal(null)
      setPaymentRejectReason('')
      fetchBookings()
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject payment')
    } finally {
      setActionLoading(null)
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

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-4 h-4" />
      case 'pending':
        return <Clock className="w-4 h-4" />
      case 'rejected':
        return <XCircle className="w-4 h-4" />
      default:
        return null
    }
  }

  const filteredBookings = filterStatus === 'all' 
    ? ownerBookings 
    : ownerBookings.filter(b => b.status === filterStatus)

  const pendingPayments = ownerBookings.filter(b => b.paymentStatus === 'pending' && b.status === 'approved')
  const totalRevenue = ownerBookings
    .filter(b => b.paymentStatus === 'paid')
    .reduce((sum, b) => sum + (b.room?.monthlyRent || 0) * b.durationMonths, 0)

  return (
    <div className="min-h-screen bg-teal-50/30 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-12">
        <div className="flex items-center gap-3 mb-8">
          <Calendar className="w-8 h-8 text-teal-600" />
          <h1 className="text-3xl font-bold text-teal-900">Booking Requests</h1>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl border border-teal-100 p-6">
            <p className="text-teal-600 text-sm font-semibold mb-1">Pending Approvals</p>
            <p className="text-3xl font-bold text-teal-900">{ownerBookings.filter(b => b.status === 'pending').length}</p>
          </div>
          <div className="bg-white rounded-xl border border-teal-100 p-6">
            <p className="text-yellow-600 text-sm font-semibold mb-1">Awaiting Payment Verification</p>
            <p className="text-3xl font-bold text-yellow-900">{pendingPayments.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-teal-100 p-6">
            <p className="text-green-600 text-sm font-semibold mb-1">Total Revenue (Confirmed)</p>
            <p className="text-3xl font-bold text-green-900">PKR {totalRevenue.toLocaleString()}</p>
          </div>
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
        {ownerBookings.length > 0 && (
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
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-teal-900">{booking.student?.name}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize inline-flex items-center gap-1 ${getStatusColor(booking.status)}`}>
                        {getStatusIcon(booking.status)}
                        {booking.status}
                      </span>
                    </div>
                    <p className="text-sm text-teal-600">
                      Room {booking.room?.roomNumber} ({booking.room?.roomType}) • {booking.durationMonths} month(s)
                    </p>
                    <p className="text-sm text-teal-500 mt-1">
                      📧 {booking.student?.email} • 📱 {booking.student?.phone}
                    </p>
                    {booking.student?.university && (
                      <p className="text-sm text-teal-500">🎓 {booking.student.university}</p>
                    )}
                  </div>
                  
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize inline-flex items-center gap-1 ${getPaymentColor(booking.paymentStatus)}`}>
                    {booking.paymentStatus === 'paid' ? <CheckCircle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                    {booking.paymentStatus}
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-6 border-t border-teal-100 pt-4">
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
                    <p className="text-teal-500 text-xs uppercase tracking-wider">Monthly Rent</p>
                    <p className="text-teal-800 font-medium">PKR {booking.room?.monthlyRent?.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-teal-500 text-xs uppercase tracking-wider">Total Amount</p>
                    <p className="text-teal-800 font-medium">PKR {(booking.room?.monthlyRent * booking.durationMonths).toLocaleString()}</p>
                  </div>
                </div>

                {booking.notes && (
                  <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800"><span className="font-semibold">Student Notes:</span> {booking.notes}</p>
                  </div>
                )}

                {/* Booking Status Actions */}
                {booking.status === 'pending' && (
                  <div className="flex gap-2 flex-wrap mb-4">
                    <button
                      onClick={() => handleApproveBooking(booking._id)}
                      disabled={actionLoading === booking._id}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-medium rounded-lg transition-colors flex items-center gap-2 text-sm"
                    >
                      {actionLoading === booking._id ? (
                        <Loader className="w-4 h-4 animate-spin" />
                      ) : (
                        <CheckCircle className="w-4 h-4" />
                      )}
                      Approve Booking
                    </button>
                    <button
                      onClick={() => setShowRejectionModal(booking._id)}
                      disabled={actionLoading === booking._id}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-medium rounded-lg transition-colors flex items-center gap-2 text-sm"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject Booking
                    </button>
                  </div>
                )}

                {/* Payment Status Actions */}
                {booking.status === 'approved' && booking.payment && booking.paymentStatus === 'pending' && (
                  <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800 mb-3">⏳ Student has submitted payment proof. Please verify and confirm.</p>
                    
                    {/* Payment Proof Display */}
                    {booking.payment && (
                      <div className="mb-4 p-3 bg-white border border-yellow-100 rounded-lg">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-teal-600 font-semibold uppercase mb-2">Payment Method</p>
                            <p className="text-sm font-medium text-teal-900 capitalize">
                              {booking.payment.paymentMethod}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-teal-600 font-semibold uppercase mb-2">Amount Paid</p>
                            <p className="text-sm font-medium text-teal-900">
                              PKR {booking.payment.amount?.toLocaleString() || 'N/A'}
                            </p>
                          </div>
                        </div>
                        
                        {/* Payment Proof Image */}
                        {booking.payment.paymentProofUrl && (
                          <div className="mt-4">
                            <p className="text-xs text-teal-600 font-semibold uppercase mb-2">Payment Proof</p>
                            <img 
                              src={booking.payment.paymentProofUrl} 
                              alt="Payment Proof" 
                              className="max-w-sm h-auto rounded-lg border border-yellow-200 cursor-pointer hover:opacity-90"
                              onClick={() => window.open(booking.payment.paymentProofUrl, '_blank')}
                            />
                            <p className="text-xs text-gray-500 mt-1">Click image to view full size</p>
                          </div>
                        )}
                      </div>
                    )}
                    
                    <div className="flex gap-2 flex-wrap">
                      <button
                        onClick={() => handleConfirmPayment(booking._id)}
                        disabled={actionLoading === booking._id}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-medium rounded-lg transition-colors flex items-center gap-2 text-sm"
                      >
                        {actionLoading === booking._id ? (
                          <Loader className="w-4 h-4 animate-spin" />
                        ) : (
                          <CheckCircle className="w-4 h-4" />
                        )}
                        Confirm Payment
                      </button>
                      <button
                        onClick={() => setShowPaymentRejectModal(booking._id)}
                        disabled={actionLoading === booking._id}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-medium rounded-lg transition-colors flex items-center gap-2 text-sm"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject Payment
                      </button>
                    </div>
                  </div>
                )}

                {/* Payment Not Submitted Yet */}
                {booking.status === 'approved' && !booking.payment && (
                  <div className="mb-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <p className="text-sm text-gray-600">⏳ Awaiting student payment submission...</p>
                  </div>
                )}

                {/* View Details Link */}
                <div className="flex justify-start">
                  <Link
                    to={`/booking/${booking._id}`}
                    className="px-4 py-2 bg-teal-100 hover:bg-teal-200 text-teal-700 font-medium rounded-lg transition-colors flex items-center gap-2 text-sm"
                  >
                    <Eye className="w-4 h-4" />
                    View Full Details
                  </Link>
                </div>

                {/* Rejection Modal */}
                {showRejectionModal === booking._id && (
                  <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <label className="block text-sm font-semibold text-red-800 mb-2">
                      Rejection Reason (Optional)
                    </label>
                    <textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Why are you rejecting this booking?"
                      className="w-full px-3 py-2 border border-red-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm mb-3"
                      rows="3"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleRejectBooking(booking._id)}
                        disabled={actionLoading === booking._id}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white text-sm font-medium rounded-lg transition-colors"
                      >
                        {actionLoading === booking._id ? 'Rejecting...' : 'Confirm Rejection'}
                      </button>
                      <button
                        onClick={() => {
                          setShowRejectionModal(null)
                          setRejectionReason('')
                        }}
                        className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm font-medium rounded-lg transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Payment Rejection Modal */}
                {showPaymentRejectModal === booking._id && (
                  <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <label className="block text-sm font-semibold text-red-800 mb-2">
                      Rejection Reason
                    </label>
                    <textarea
                      value={paymentRejectReason}
                      onChange={(e) => setPaymentRejectReason(e.target.value)}
                      placeholder="Why are you rejecting this payment proof?"
                      className="w-full px-3 py-2 border border-red-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm mb-3"
                      rows="3"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleRejectPayment(booking._id)}
                        disabled={actionLoading === booking._id}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white text-sm font-medium rounded-lg transition-colors"
                      >
                        {actionLoading === booking._id ? 'Rejecting...' : 'Confirm Rejection'}
                      </button>
                      <button
                        onClick={() => {
                          setShowPaymentRejectModal(null)
                          setPaymentRejectReason('')
                        }}
                        className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm font-medium rounded-lg transition-colors"
                      >
                        Cancel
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
            <p className="text-teal-600">Your hostel bookings will appear here</p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default OwnerBookingsPage
