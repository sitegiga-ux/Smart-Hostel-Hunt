import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { ArrowLeft, Users, AlertCircle, Plus } from 'lucide-react'
import { rooms as roomsAPI, bookings } from '../services/api'
import { useAuth } from '../hooks/useAuth'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import PaymentModal from '../components/PaymentModal'
import ImageGallery from '../components/ImageGallery'

function RoomDetailsPage() {
  const { roomId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const [room, setRoom] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [bookingStep, setBookingStep] = useState(1)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [bookingData, setBookingData] = useState({
    checkInDate: '',
    duration: 1,
    notes: '',
  })

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const { data } = await roomsAPI.getById(roomId)
        if (data.success) {
          setRoom(data.room)
        }
      } catch (err) {
        setError('Failed to load room details')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchRoom()
  }, [roomId])

  const handleBookingStep1 = () => {
    setError('')
    if (!bookingData.checkInDate) {
      setError('Please select a check-in date')
      return
    }
    if (!bookingData.duration || parseInt(bookingData.duration) < 1) {
      setError('Please enter a valid duration')
      return
    }
    setBookingStep(2)
  }

  const handleBookingSubmit = async () => {
    if (!user) {
      navigate('/login')
      return
    }

    setIsSubmitting(true)
    try {
      const { data } = await bookings.create({
        room: room._id,
        hostel: location.state?.hostelId,
        checkInDate: bookingData.checkInDate,
        duration: parseInt(bookingData.duration),
        notes: bookingData.notes,
      })

      if (data.success) {
        setError('')
        alert('Booking request submitted successfully!')
        navigate('/login')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-teal-50/30 flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
        </main>
        <Footer />
      </div>
    )
  }

  if (!room) {
    return (
      <div className="min-h-screen bg-teal-50/30 flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h1 className="text-xl font-bold text-teal-900">Room not found</h1>
            <button onClick={() => navigate(-1)} className="mt-4 px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700">
              Go Back
            </button>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const totalAmount = room.monthlyRent * parseInt(bookingData.duration)

  return (
    <div className="min-h-screen bg-teal-50/30 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-teal-600 hover:text-teal-700 mb-6 font-medium">
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Images & Details */}
          <div className="lg:col-span-2">
            {room.images?.length > 0 ? (
              <ImageGallery images={room.images} />
            ) : (
              <div className="h-64 bg-teal-100 rounded-lg flex items-center justify-center text-teal-400">
                <AlertCircle className="w-12 h-12" />
              </div>
            )}

            <div className="mt-8 bg-white rounded-lg border border-teal-100 p-6">
              <h1 className="text-3xl font-bold text-teal-900 mb-4">Room {room.roomNumber}</h1>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-sm text-teal-600 mb-1">Room Type</p>
                  <p className="text-lg font-semibold text-teal-900 capitalize">{room.roomType}</p>
                </div>
                <div>
                  <p className="text-sm text-teal-600 mb-1">Status</p>
                  <p className={`text-lg font-semibold capitalize ${
                    room.status === 'available' ? 'text-green-600' : 
                    room.status === 'occupied' ? 'text-orange-600' : 'text-gray-600'
                  }`}>
                    {room.status}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-teal-600 mb-1">Total Capacity</p>
                  <p className="text-lg font-semibold text-teal-900">{room.capacity} beds</p>
                </div>
                <div>
                  <p className="text-sm text-teal-600 mb-1">Available Seats</p>
                  <p className={`text-lg font-semibold ${room.availableSeats > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {room.availableSeats} seats
                  </p>
                </div>
              </div>

              {room.facilities?.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-teal-900 mb-3">Room Facilities</h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {room.facilities.map(facility => (
                      <div key={facility} className="bg-teal-50 px-3 py-2 rounded capitalize text-sm text-teal-700 font-medium">
                        ✓ {facility}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Booking Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg border border-teal-100 p-6 sticky top-20">
              <div className="mb-6 pb-6 border-b border-teal-100">
                <h3 className="text-2xl font-bold text-teal-600 mb-1">Rs. {room.monthlyRent.toLocaleString()}</h3>
                <p className="text-sm text-teal-600">/month</p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-3 py-2 rounded-lg mb-4">
                  {error}
                </div>
              )}

              {room.availableSeats <= 0 && bookingStep === 1 && (
                <div className="bg-orange-50 border border-orange-200 text-orange-600 text-sm px-3 py-3 rounded-lg mb-4">
                  No available seats in this room at the moment
                </div>
              )}

              {bookingStep === 1 && room.availableSeats > 0 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-teal-700 mb-2">Check-in Date</label>
                    <input
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      value={bookingData.checkInDate}
                      onChange={(e) => setBookingData({ ...bookingData, checkInDate: e.target.value })}
                      className="w-full px-3 py-2 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-teal-700 mb-2">Duration (months)</label>
                    <input
                      type="number"
                      min="1"
                      max="24"
                      value={bookingData.duration}
                      onChange={(e) => setBookingData({ ...bookingData, duration: e.target.value })}
                      className="w-full px-3 py-2 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div className="bg-teal-50 p-3 rounded-lg">
                    <p className="text-sm text-teal-600">Total Amount:</p>
                    <p className="text-xl font-bold text-teal-700">Rs. {totalAmount.toLocaleString()}</p>
                  </div>
                  <button
                    onClick={handleBookingStep1}
                    className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-lg transition-colors"
                  >
                    Continue
                  </button>
                </div>
              )}

              {bookingStep === 2 && (
                <div className="space-y-4">
                  <div className="bg-teal-50 p-3 rounded-lg mb-4">
                    <p className="text-sm text-teal-600">Total Amount:</p>
                    <p className="text-xl font-bold text-teal-700">Rs. {totalAmount.toLocaleString()}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-teal-700 mb-2">Additional Notes (optional)</label>
                    <textarea
                      value={bookingData.notes}
                      onChange={(e) => setBookingData({ ...bookingData, notes: e.target.value })}
                      placeholder="Any special requirements or questions?"
                      rows="3"
                      className="w-full px-3 py-2 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <button
                    onClick={() => setShowPaymentModal(true)}
                    disabled={isSubmitting}
                    className="w-full py-3 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Plus className="w-5 h-5" />
                        Request Booking
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => setBookingStep(1)}
                    className="w-full py-2 border border-teal-200 text-teal-700 font-semibold rounded-lg hover:bg-teal-50 transition-colors"
                  >
                    Back
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {showPaymentModal && (
        <PaymentModal
          onClose={() => setShowPaymentModal(false)}
          onSubmit={handleBookingSubmit}
          amount={totalAmount}
        />
      )}

      <Footer />
    </div>
  )
}

export default RoomDetailsPage
