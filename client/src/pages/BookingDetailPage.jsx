import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Loader, AlertCircle, ArrowLeft, MapPin, User, Calendar, DollarSign, Phone, Mail, Building2, CheckCircle, Clock, XCircle, Star } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import PaymentModal from '../components/PaymentModal'
import ReviewModal from '../components/ReviewModal'
import { bookings } from '../services/api'
import { useAuth } from '../hooks/useAuth'

function BookingDetailPage() {
  const { bookingId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [booking, setBooking] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [cancelReason, setCancelReason] = useState('')
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  const fetchBookingDetails = useCallback(async () => {
    try {
      setIsLoading(true)
      setError('')
      const { data } = await bookings.getDetails(bookingId)
      setBooking(data.booking)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load booking details')
    } finally {
      setIsLoading(false)
    }
  }, [bookingId])

  useEffect(() => {
    fetchBookingDetails()
  }, [fetchBookingDetails])

  const handleCancelBooking = async () => {
    try {
      setActionLoading(true)
      await bookings.cancel(bookingId, { reason: cancelReason || 'User cancelled booking' })
      setSuccessMessage('Booking cancelled successfully')
      setShowCancelModal(false)
      fetchBookingDetails()
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel booking')
    } finally {
      setActionLoading(false)
    }
  }

  const handlePaymentSuccess = () => {
    setShowPaymentModal(false)
    fetchBookingDetails()
    setSuccessMessage('Payment submitted successfully!')
    setTimeout(() => setSuccessMessage(''), 3000)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-teal-50/30 flex flex-col">
        <Navbar />
        <div className="flex-1 flex justify-center items-center">
          <div className="text-center">
            <Loader className="w-10 h-10 text-teal-600 animate-spin mx-auto mb-3" />
            <p className="text-teal-600">Loading booking details...</p>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen bg-teal-50/30 flex flex-col">
        <Navbar />
        <div className="flex-1 max-w-4xl mx-auto w-full px-4 py-12">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-teal-600 hover:text-teal-700 mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            Go Back
          </button>
          <div className="bg-red-50 border border-red-200 text-red-600 px-6 py-4 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-6 h-6 shrink-0" />
            <div>
              <h3 className="font-semibold mb-1">Error</h3>
              <p>{error}</p>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    )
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

  const isStudent = user?.role === 'student' && booking.student._id === user._id
  const canPay =
    isStudent &&
    (booking.status === 'pending' || booking.status === 'approved') &&
    booking.paymentStatus !== 'paid' &&
    (!booking.payment || booking.payment.status === 'rejected')
  const canCancel = isStudent && booking.status !== 'cancelled' && booking.paymentStatus !== 'paid'
  const canReview = isStudent && (new Date(booking.checkOutDate) < new Date()) && booking.paymentStatus === 'confirmed'

  return (
    <div className="min-h-screen bg-teal-50/30 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-12">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-teal-600 hover:text-teal-700 mb-8"
        >
          <ArrowLeft className="w-5 h-5" />
          Go Back
        </button>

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

        {/* Header */}
        <div className="bg-white rounded-xl border border-teal-100 p-8 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-teal-900 mb-2">{booking.hostel.name}</h1>
              <p className="text-teal-600 flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                {booking.hostel.address} • {booking.hostel.city}
              </p>
            </div>
            <div className="flex gap-3">
              <span className={`px-4 py-2 rounded-full text-sm font-semibold capitalize inline-flex items-center gap-2 ${getStatusColor(booking.status)}`}>
                {booking.status === 'pending' && <Clock className="w-4 h-4" />}
                {booking.status === 'approved' && <CheckCircle className="w-4 h-4" />}
                {booking.status === 'rejected' && <XCircle className="w-4 h-4" />}
                {booking.status === 'cancelled' && <XCircle className="w-4 h-4" />}
                {booking.status}
              </span>
              <span className={`px-4 py-2 rounded-full text-sm font-semibold capitalize inline-flex items-center gap-2 ${getPaymentColor(booking.paymentStatus)}`}>
                {booking.paymentStatus === 'paid' ? <CheckCircle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                {booking.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Booking Info */}
          <div className="bg-white rounded-xl border border-teal-100 p-6">
            <h2 className="text-lg font-bold text-teal-900 mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5" />
              Booking Details
            </h2>
            <div className="space-y-4">
              <div>
                <p className="text-teal-500 text-xs uppercase tracking-wider font-semibold">Room</p>
                <p className="text-teal-900 font-medium">Room {booking.room.roomNumber} ({booking.room.roomType})</p>
              </div>
              <div>
                <p className="text-teal-500 text-xs uppercase tracking-wider font-semibold">Check-in Date</p>
                <p className="text-teal-900 font-medium">{new Date(booking.checkInDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-teal-500 text-xs uppercase tracking-wider font-semibold">Check-out Date</p>
                <p className="text-teal-900 font-medium">{new Date(booking.checkOutDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-teal-500 text-xs uppercase tracking-wider font-semibold">Duration</p>
                <p className="text-teal-900 font-medium">{booking.durationMonths} month(s)</p>
              </div>
              <div>
                <p className="text-teal-500 text-xs uppercase tracking-wider font-semibold">Monthly Rent</p>
                <p className="text-teal-900 font-medium text-lg">PKR {booking.room.monthlyRent.toLocaleString()}</p>
              </div>
              <div className="border-t border-teal-100 pt-4">
                <p className="text-teal-500 text-xs uppercase tracking-wider font-semibold">Total Amount</p>
                <p className="text-teal-900 font-bold text-2xl">PKR {(booking.room.monthlyRent * booking.durationMonths).toLocaleString()}</p>
              </div>
              {booking.notes && (
                <div className="border-t border-teal-100 pt-4">
                  <p className="text-teal-500 text-xs uppercase tracking-wider font-semibold mb-2">Notes</p>
                  <p className="text-teal-900">{booking.notes}</p>
                </div>
              )}

              {booking.payment && (
                <div className="border-t border-teal-100 pt-4">
                  <p className="text-teal-500 text-xs uppercase tracking-wider font-semibold mb-2">Payment Details</p>

                  <div className="flex items-center gap-2 mb-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold capitalize inline-flex items-center gap-1 ${getPaymentColor(booking.paymentStatus)}`}
                    >
                      {booking.paymentStatus}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm text-teal-900">
                      <span className="font-semibold text-teal-700">Method:</span> {booking.payment.paymentMethod}
                    </p>
                    <p className="text-sm text-teal-900">
                      <span className="font-semibold text-teal-700">Amount:</span> PKR {booking.payment.amount?.toLocaleString() || 'N/A'}
                    </p>

                    {booking.payment.paymentProofUrl && (
                      <div className="mt-3">
                        <p className="text-xs text-teal-600 font-semibold uppercase mb-2">Payment Proof</p>
                        <img
                          src={booking.payment.paymentProofUrl}
                          alt="Payment Proof"
                          className="max-w-full h-auto rounded-lg border border-teal-100 cursor-pointer hover:opacity-90"
                          onClick={() => window.open(booking.payment.paymentProofUrl, '_blank')}
                        />
                        {booking.payment.rejectionReason && (
                          <p className="text-xs text-red-600 mt-2">
                            Rejection reason: {booking.payment.rejectionReason}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Contact Info */}
          <div className="bg-white rounded-xl border border-teal-100 p-6">
            <h2 className="text-lg font-bold text-teal-900 mb-4 flex items-center gap-2">
              <User className="w-5 h-5" />
              {isStudent ? 'Owner Information' : 'Student Information'}
            </h2>
            <div className="space-y-4">
              {isStudent ? (
                <>
                  <div>
                    <p className="text-teal-500 text-xs uppercase tracking-wider font-semibold">Owner Name</p>
                    <p className="text-teal-900 font-medium">{booking.owner.name}</p>
                  </div>
                  <div>
                    <p className="text-teal-500 text-xs uppercase tracking-wider font-semibold">Email</p>
                    <a href={`mailto:${booking.owner.email}`} className="text-teal-600 hover:text-teal-700 underline">{booking.owner.email}</a>
                  </div>
                  <div>
                    <p className="text-teal-500 text-xs uppercase tracking-wider font-semibold">Phone</p>
                    <a href={`tel:${booking.owner.phone}`} className="text-teal-600 hover:text-teal-700 underline">{booking.owner.phone}</a>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <p className="text-teal-500 text-xs uppercase tracking-wider font-semibold">Student Name</p>
                    <p className="text-teal-900 font-medium">{booking.student.name}</p>
                  </div>
                  <div>
                    <p className="text-teal-500 text-xs uppercase tracking-wider font-semibold">Email</p>
                    <a href={`mailto:${booking.student.email}`} className="text-teal-600 hover:text-teal-700 underline">{booking.student.email}</a>
                  </div>
                  <div>
                    <p className="text-teal-500 text-xs uppercase tracking-wider font-semibold">Phone</p>
                    <a href={`tel:${booking.student.phone}`} className="text-teal-600 hover:text-teal-700 underline">{booking.student.phone}</a>
                  </div>
                  {booking.student.university && (
                    <div>
                      <p className="text-teal-500 text-xs uppercase tracking-wider font-semibold">University</p>
                      <p className="text-teal-900 font-medium">{booking.student.university}</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Room Facilities */}
        {booking.room.facilities && booking.room.facilities.length > 0 && (
          <div className="bg-white rounded-xl border border-teal-100 p-6 mb-6">
            <h2 className="text-lg font-bold text-teal-900 mb-4">Room Facilities</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {booking.room.facilities.map((facility) => (
                <div key={facility} className="bg-teal-50 border border-teal-200 rounded-lg p-3 text-center">
                  <p className="text-teal-800 font-medium capitalize text-sm">{facility}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Room Images */}
        {booking.room.images && booking.room.images.length > 0 && (
          <div className="bg-white rounded-xl border border-teal-100 p-6 mb-6">
            <h2 className="text-lg font-bold text-teal-900 mb-4">Room Photos</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {booking.room.images.map((image, idx) => (
                <img
                  key={idx}
                  src={image}
                  alt={`Room ${idx}`}
                  className="rounded-lg object-cover h-48 w-full"
                />
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="bg-white rounded-xl border border-teal-100 p-6">
          <h2 className="text-lg font-bold text-teal-900 mb-4">Actions</h2>
          <div className="flex flex-wrap gap-3">
            {canPay && (
              <button
                onClick={() => setShowPaymentModal(true)}
                className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
              >
                <DollarSign className="w-5 h-5" />
                Pay Now
              </button>
            )}
            {canReview && (
              <button
                onClick={() => setShowReviewModal(true)}
                className="px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
              >
                <Star className="w-5 h-5" />
                Write Review
              </button>
            )}
            {canCancel && (
              <button
                onClick={() => setShowCancelModal(true)}
                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
              >
                Cancel Booking
              </button>
            )}
          </div>

          {/* Cancel Modal */}
          {showCancelModal && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <label className="block text-sm font-semibold text-red-800 mb-2">
                Reason for Cancellation (Optional)
              </label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Tell us why you're cancelling..."
                className="w-full px-3 py-2 border border-red-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm mb-3"
                rows="3"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleCancelBooking}
                  disabled={actionLoading}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  {actionLoading ? 'Cancelling...' : 'Confirm Cancellation'}
                </button>
                <button
                  onClick={() => {
                    setShowCancelModal(false)
                    setCancelReason('')
                  }}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm font-medium rounded-lg transition-colors"
                >
                  Keep Booking
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {showPaymentModal && (
        <PaymentModal 
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          booking={booking}
          onSuccess={handlePaymentSuccess}
        />
      )}

      <ReviewModal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        booking={booking}
        onSuccess={() => {
          setSuccessMessage('Review submitted successfully!')
          fetchBookingDetails()
        }}
      />

      <Footer />
    </div>
  )
}

export default BookingDetailPage
