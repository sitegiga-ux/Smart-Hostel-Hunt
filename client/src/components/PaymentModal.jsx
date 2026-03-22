import React, { useState, useRef } from 'react'
import { X, Upload, CheckCircle, CreditCard, ImageIcon, Loader } from 'lucide-react'
import { bookings } from '../services/api'

function PaymentModal({ isOpen, onClose, booking, onSuccess }) {
  const [screenshot, setScreenshot] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('jazzcash')
  const [amount, setAmount] = useState('')
  const fileInputRef = useRef(null)

  if (!isOpen || !booking) return null

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB')
        return
      }
      setError('')
      setScreenshot(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  const uploadImageToCloudinary = async (file) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('upload_preset', 'hostel_booking') // Make sure this preset exists

    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: 'POST',
          body: formData,
        }
      )

      if (!response.ok) {
        throw new Error('Failed to upload image')
      }

      const data = await response.json()
      return data.secure_url
    } catch (err) {
      console.error('Cloudinary upload error:', err)
      throw new Error('Failed to upload screenshot. Please try again.')
    }
  }

  const handleSubmit = async () => {
    if (!screenshot || !amount || !paymentMethod) {
      setError('Please fill all fields')
      return
    }

    if (Number(amount) <= 0) {
      setError('Amount must be greater than 0')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Upload screenshot to Cloudinary
      const paymentProofUrl = await uploadImageToCloudinary(screenshot)

      // Submit payment to backend
      const response = await bookings.submitPayment(booking._id, {
        paymentMethod,
        amount: Number(amount),
        paymentProofUrl,
      })

      if (response.data.success) {
        setSubmitted(true)
        if (onSuccess) onSuccess(response.data.payment)
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to submit payment')
      console.error('Payment submission error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setScreenshot(null)
    setPreviewUrl('')
    setSubmitted(false)
    setError('')
    setAmount('')
    setPaymentMethod('jazzcash')
    onClose()
  }

  const monthlyRent = booking?.room?.monthlyRent || 0

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-teal-900/50 backdrop-blur-sm" onClick={handleClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-teal-100">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-teal-100 rounded-lg flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-teal-600" />
            </div>
            <h3 className="text-lg font-bold text-teal-900">Manual Payment</h3>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-teal-50 transition-colors"
            aria-label="Close payment modal"
          >
            <X className="w-5 h-5 text-teal-500" />
          </button>
        </div>

        <div className="p-5">
          {submitted ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-teal-600" />
              </div>
              <h4 className="text-lg font-bold text-teal-900 mb-2">Payment Submitted</h4>
              <p className="text-sm text-teal-600 mb-6 leading-relaxed">
                Your payment proof has been sent to {booking.owner?.name}. They will verify and confirm your payment shortly.
              </p>
              <button
                onClick={handleClose}
                className="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                Done
              </button>
            </div>
          ) : (
            <>
              <div className="bg-teal-50 rounded-xl p-4 mb-5">
                <p className="text-xs font-semibold text-teal-500 uppercase tracking-wider mb-1">Booking Details</p>
                <p className="text-sm font-medium text-teal-800">{booking.hostel?.name}</p>
                <p className="text-xs text-teal-600 mt-1">Room {booking.room?.roomNumber} • {booking.durationMonths} month(s)</p>
              </div>

              <div className="bg-teal-50 rounded-xl p-4 mb-5">
                <p className="text-xs font-semibold text-teal-500 uppercase tracking-wider mb-1">Monthly Rent</p>
                <p className="text-2xl font-bold text-teal-700">PKR {monthlyRent.toLocaleString()}</p>
              </div>

              <div className="mb-5">
                <label className="block text-sm font-semibold text-teal-800 mb-2">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 border border-teal-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"
                >
                  <option value="jazzcash">Jazz Cash</option>
                  <option value="easypaisa">Easy Paisa</option>
                  <option value="bank">Bank Transfer</option>
                </select>
              </div>

              <div className="mb-5">
                <label className="block text-sm font-semibold text-teal-800 mb-2">
                  Amount (PKR)
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder={`e.g., ${monthlyRent}`}
                  className="w-full px-3 py-2 border border-teal-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"
                />
              </div>

              <div className="mb-5">
                <label className="block text-sm font-semibold text-teal-800 mb-2">
                  Upload Payment Screenshot
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {previewUrl ? (
                  <div className="relative rounded-xl overflow-hidden border-2 border-teal-200 bg-teal-50">
                    <img
                      src={previewUrl}
                      alt="Payment screenshot"
                      className="w-full max-h-48 object-contain"
                    />
                    <button
                      onClick={() => {
                        setScreenshot(null)
                        setPreviewUrl('')
                      }}
                      className="absolute top-2 right-2 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-red-50 transition-colors"
                      aria-label="Remove screenshot"
                    >
                      <X className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => fileInputRef.current.click()}
                    className="w-full py-8 border-2 border-dashed border-teal-200 rounded-xl flex flex-col items-center gap-2 hover:bg-teal-50 hover:border-teal-400 transition-all"
                  >
                    <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                      <ImageIcon className="w-6 h-6 text-teal-500" />
                    </div>
                    <span className="text-sm font-medium text-teal-600">Click to upload screenshot</span>
                    <span className="text-xs text-teal-400">PNG, JPG up to 5MB</span>
                  </button>
                )}
              </div>

              {error && (
                <div className="mb-5 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg">
                  {error}
                </div>
              )}

              <button
                onClick={handleSubmit}
                disabled={!screenshot || !amount || loading}
                className={`w-full py-3 text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 ${
                  screenshot && amount && !loading
                    ? 'bg-teal-600 hover:bg-teal-700 text-white'
                    : 'bg-teal-100 text-teal-400 cursor-not-allowed'
                }`}
              >
                {loading ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Submit Payment Proof
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default PaymentModal
