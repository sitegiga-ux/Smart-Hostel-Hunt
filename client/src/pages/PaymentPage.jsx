import React, { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import {
  ArrowLeft, Upload, BadgeCheck, AlertCircle, Loader, Copy, Check, X
} from 'lucide-react'
import { bookings, users } from '../services/api.js'

function PaymentPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { bookingId, hostel, roomType, checkInDate, duration } = location.state || {}

  const [paymentScreenshot, setPaymentScreenshot] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('') // 'success' or 'error'
  const [copied, setCopied] = useState(false)
  const [step, setStep] = useState('upload') // 'upload' or 'success'
  const [uploadProgress, setUploadProgress] = useState(0)
  const [paymentDetails, setPaymentDetails] = useState(null)
  const [loadingDetails, setLoadingDetails] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('') // jazzcash, easypaisa, or bank

  // Fetch owner's payment details
  useEffect(() => {
    if (bookingId && hostel?.owner?._id) {
      const fetchPaymentDetails = async () => {
        try {
          setLoadingDetails(true)
          const { data } = await users.getOwnerPaymentDetailsPublic(hostel.owner._id)
          if (data.success) {
            setPaymentDetails(data.paymentDetails)
          }
        } catch (err) {
          console.error('Failed to fetch payment details:', err)
        } finally {
          setLoadingDetails(false)
        }
      }
      fetchPaymentDetails()
    }
  }, [bookingId, hostel])

  // Redirect if no booking data
  if (!bookingId || !hostel) {
    return (
      <div className="min-h-screen bg-teal-50/30 flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-4xl mx-auto px-4 lg:px-8 py-6">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-sm text-teal-600 hover:text-teal-700 font-medium mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </button>
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-red-900 mb-2">Invalid Request</h2>
            <p className="text-sm text-red-700">
              We couldn't find your booking information. Please try booking again.
            </p>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const firstMonthRent = hostel.minRent || hostel.maxRent || 0

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setMessage('Please select an image file (PNG, JPG, etc.)')
      setMessageType('error')
      return
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setMessage('File size must be less than 5MB')
      setMessageType('error')
      return
    }

    setPaymentScreenshot(file)
    setPreviewUrl(URL.createObjectURL(file))
    setMessage('')
    setUploadProgress(0)
  }

  const uploadImageToCloudinary = async (file) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('upload_preset', 'hostel_booking')

    try {
      const xhr = new XMLHttpRequest()

      // Track upload progress
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentComplete = (e.loaded / e.total) * 100
          setUploadProgress(Math.round(percentComplete))
        }
      })

      return new Promise((resolve, reject) => {
        xhr.addEventListener('load', () => {
          if (xhr.status === 200) {
            const data = JSON.parse(xhr.responseText)
            resolve(data.secure_url)
          } else {
            reject(new Error('Upload failed'))
          }
        })

        xhr.addEventListener('error', () => {
          reject(new Error('Upload error'))
        })

        xhr.open(
          'POST',
          `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`
        )
        xhr.send(formData)
      })
    } catch (err) {
      throw new Error('Failed to upload image to cloud storage')
    }
  }

  const handlePaymentSubmit = async (e) => {
    e.preventDefault()

    if (!paymentScreenshot) {
      setMessage('Please upload a payment screenshot')
      setMessageType('error')
      return
    }

    if (!paymentMethod) {
      setMessage('Please select a payment method')
      setMessageType('error')
      return
    }

    setSubmitting(true)
    setMessage('')
    setMessageType('')

    try {
      console.log('📤 Uploading payment screenshot...')
      const paymentProofUrl = await uploadImageToCloudinary(paymentScreenshot)
      console.log('✅ Image uploaded:', paymentProofUrl)

      const paymentData = {
        paymentProofUrl,
        paymentMethod,
        amount: firstMonthRent
      }
      
      console.log('📤 Submitting payment to backend...')
      console.log('Payment data:', paymentData)
      console.log('Booking ID:', bookingId)
      
      const { data } = await bookings.submitPayment(bookingId, paymentData)

      console.log('✅ Payment submitted:', data)
      setMessage('Payment submitted successfully!')
      setMessageType('success')
      setStep('success')
    } catch (err) {
      console.error('❌ Payment error:', err)
      const errorMsg = err.response?.data?.message || err.message || 'Failed to submit payment. Please try again.'
      setMessage(errorMsg)
      setMessageType('error')
    } finally {
      setSubmitting(false)
      setUploadProgress(0)
    }
  }

  const handleCopyEmail = () => {
    const email = hostel.owner?.email || hostel.owner?.phone || ''
    if (email) {
      navigator.clipboard.writeText(email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const removeImage = () => {
    setPaymentScreenshot(null)
    setPreviewUrl('')
    setUploadProgress(0)
  }

  return (
    <div className="min-h-screen bg-teal-50/30 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto px-4 lg:px-8 py-6 w-full">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm text-teal-600 hover:text-teal-700 font-medium mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {step === 'upload' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Payment Form */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-xl border border-teal-100 p-6">
                <h1 className="text-2xl font-bold text-teal-900 mb-2">Complete Payment</h1>
                <p className="text-sm text-teal-600">
                  Your booking is confirmed. Please complete the payment to finalize your request.
                </p>
              </div>

              {/* Owner Details */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-amber-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-xs">ℹ</span>
                  </div>
                  <h3 className="text-lg font-bold text-amber-900">Owner Payment Details</h3>
                </div>

                {loadingDetails ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader className="w-6 h-6 text-amber-600 animate-spin mr-2" />
                    <span className="text-amber-600">Loading payment details...</span>
                  </div>
                ) : paymentDetails ? (
                  <div className="bg-white rounded-lg p-4 border border-amber-200 space-y-4">
                    {/* Bank Transfer */}
                    {paymentDetails.bankName && (
                      <div className="pb-4 border-b border-amber-100">
                        <p className="text-xs font-semibold text-amber-700 mb-2">🏦 BANK TRANSFER</p>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-amber-600">Bank:</span>
                            <span className="font-semibold text-amber-900">{paymentDetails.bankName}</span>
                          </div>
                          {paymentDetails.accountHolder && (
                            <div className="flex justify-between">
                              <span className="text-amber-600">Account Holder:</span>
                              <span className="font-semibold text-amber-900">{paymentDetails.accountHolder}</span>
                            </div>
                          )}
                          {paymentDetails.accountNumber && (
                            <div className="flex justify-between">
                              <span className="text-amber-600">Account Number:</span>
                              <span className="font-semibold text-amber-900 font-mono">{paymentDetails.accountNumber}</span>
                            </div>
                          )}
                          {paymentDetails.accountIban && (
                            <div className="flex justify-between">
                              <span className="text-amber-600">IBAN:</span>
                              <span className="font-semibold text-amber-900 font-mono">{paymentDetails.accountIban}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* JazzCash */}
                    {paymentDetails.jazzcash && (
                      <div className="pb-4 border-b border-amber-100">
                        <p className="text-xs font-semibold text-amber-700 mb-2">📱 JAZZCASH</p>
                        <div className="bg-amber-100 px-4 py-3 rounded-lg flex items-center justify-between">
                          <span className="font-mono font-semibold text-amber-900">{paymentDetails.jazzcash}</span>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(paymentDetails.jazzcash)
                              setCopied(true)
                              setTimeout(() => setCopied(false), 2000)
                            }}
                            className="p-2 hover:bg-amber-200 rounded-lg transition-colors"
                          >
                            {copied ? (
                              <Check className="w-4 h-4 text-amber-700" />
                            ) : (
                              <Copy className="w-4 h-4 text-amber-700" />
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* EasyPaisa */}
                    {paymentDetails.easypaisa && (
                      <div>
                        <p className="text-xs font-semibold text-amber-700 mb-2">💳 EASYPAISA</p>
                        <div className="bg-amber-100 px-4 py-3 rounded-lg flex items-center justify-between">
                          <span className="font-mono font-semibold text-amber-900">{paymentDetails.easypaisa}</span>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(paymentDetails.easypaisa)
                              setCopied(true)
                              setTimeout(() => setCopied(false), 2000)
                            }}
                            className="p-2 hover:bg-amber-200 rounded-lg transition-colors"
                          >
                            {copied ? (
                              <Check className="w-4 h-4 text-amber-700" />
                            ) : (
                              <Copy className="w-4 h-4 text-amber-700" />
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Amount and Instructions */}
                    <div className="bg-amber-50 rounded-lg p-3 mt-4 space-y-2">
                      <p className="text-xs text-amber-600">
                        <span className="font-semibold">Amount:</span> PKR {firstMonthRent.toLocaleString()}
                      </p>
                      <p className="text-xs text-amber-600 leading-relaxed">
                        Send the first month rent to the payment details above. Include booking details or hostel name in transfer description.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-lg p-4 border border-amber-200">
                    <p className="text-sm text-amber-600">
                      ⚠️ The owner hasn't added payment details yet. Please contact them at:
                    </p>
                    <div className="flex items-center justify-between bg-amber-100 px-4 py-3 rounded-lg mt-3">
                      <p className="text-sm font-semibold text-amber-900">
                        {hostel.owner?.email || hostel.owner?.phone || 'Owner contact not available'}
                      </p>
                      <button
                        onClick={handleCopyEmail}
                        className="ml-2 p-2 hover:bg-amber-200 rounded-lg transition-colors shrink-0"
                        title="Copy to clipboard"
                      >
                        {copied ? (
                          <Check className="w-4 h-4 text-amber-700" />
                        ) : (
                          <Copy className="w-4 h-4 text-amber-700" />
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Upload Screenshot */}
              <div className="bg-white rounded-xl border border-teal-100 p-6">
                <h3 className="text-lg font-bold text-teal-900 mb-4">Upload Payment Proof</h3>
                <p className="text-sm text-teal-600 mb-4">
                  After sending the payment, upload a screenshot or receipt as proof. This helps the hostel owner verify your payment quickly.
                </p>

                <form onSubmit={handlePaymentSubmit} className="space-y-4">
                  {/* Payment Method Selection */}
                  <div>
                    <label className="block text-sm font-medium text-teal-700 mb-3">
                      Payment Method
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {/* JazzCash */}
                      <label className={`relative flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        paymentMethod === 'jazzcash'
                          ? 'border-teal-500 bg-teal-50'
                          : 'border-teal-200 hover:border-teal-300'
                      }`}>
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="jazzcash"
                          checked={paymentMethod === 'jazzcash'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="sr-only"
                          disabled={submitting}
                        />
                        <span className="text-2xl mb-1">📱</span>
                        <span className="text-xs font-semibold text-teal-900">JazzCash</span>
                      </label>

                      {/* EasyPaisa */}
                      <label className={`relative flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        paymentMethod === 'easypaisa'
                          ? 'border-teal-500 bg-teal-50'
                          : 'border-teal-200 hover:border-teal-300'
                      }`}>
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="easypaisa"
                          checked={paymentMethod === 'easypaisa'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="sr-only"
                          disabled={submitting}
                        />
                        <span className="text-2xl mb-1">💳</span>
                        <span className="text-xs font-semibold text-teal-900">EasyPaisa</span>
                      </label>

                      {/* Bank Transfer */}
                      <label className={`relative flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        paymentMethod === 'bank'
                          ? 'border-teal-500 bg-teal-50'
                          : 'border-teal-200 hover:border-teal-300'
                      }`}>
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="bank"
                          checked={paymentMethod === 'bank'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="sr-only"
                          disabled={submitting}
                        />
                        <span className="text-2xl mb-1">🏦</span>
                        <span className="text-xs font-semibold text-teal-900">Bank</span>
                      </label>
                    </div>
                  </div>

                  {/* File Input */}
                  <div>
                    <label htmlFor="payment-file" className="block text-sm font-medium text-teal-700 mb-2">
                      Payment Screenshot
                    </label>
                    <div className="border-2 border-dashed border-teal-200 rounded-lg p-8 text-center hover:border-teal-400 transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="hidden"
                        id="payment-file"
                        disabled={submitting}
                      />

                      {previewUrl ? (
                        <div className="space-y-4">
                          <div className="relative inline-block">
                            <img
                              src={previewUrl}
                              alt="Payment Preview"
                              className="w-full h-48 object-cover rounded-lg"
                            />
                            {!submitting && (
                              <button
                                type="button"
                                onClick={removeImage}
                                className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            )}
                          </div>

                          {/* Upload Progress */}
                          {submitting && (
                            <div className="w-full bg-teal-100 rounded-full h-2 overflow-hidden">
                              <div
                                className="bg-teal-600 h-full transition-all duration-300"
                                style={{ width: `${uploadProgress}%` }}
                              />
                            </div>
                          )}

                          {!submitting && (
                            <label
                              htmlFor="payment-file"
                              className="inline-block px-4 py-2 bg-teal-100 text-teal-700 rounded-lg hover:bg-teal-200 transition-colors cursor-pointer text-sm font-medium"
                            >
                              Change Image
                            </label>
                          )}
                        </div>
                      ) : (
                        <label htmlFor="payment-file" className="cursor-pointer">
                          <Upload className="w-10 h-10 text-teal-300 mx-auto mb-2" />
                          <p className="text-sm text-teal-600 font-medium">Click to upload screenshot</p>
                          <p className="text-xs text-teal-400 mt-1">PNG, JPG up to 5MB</p>
                        </label>
                      )}
                    </div>
                  </div>

                  {/* Message Alert */}
                  {message && (
                    <div className={`p-4 rounded-lg text-sm flex items-center gap-2 ${
                      messageType === 'success'
                        ? 'bg-green-50 text-green-700 border border-green-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}>
                      {messageType === 'success' ? (
                        <Check className="w-5 h-5 flex-shrink-0" />
                      ) : (
                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                      )}
                      <span>{message}</span>
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={submitting || !paymentScreenshot || !paymentMethod}
                    className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        Uploading... {uploadProgress > 0 && `${uploadProgress}%`}
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        Submit Payment Proof
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Booking Summary Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl border border-teal-100 p-6 sticky top-24 space-y-4">
                <h3 className="text-lg font-bold text-teal-900 mb-4">Booking Summary</h3>

                <div className="space-y-3 pb-4 border-b border-teal-100">
                  <div>
                    <p className="text-xs text-teal-500 font-medium">Hostel</p>
                    <p className="text-sm font-semibold text-teal-900">{hostel.name}</p>
                  </div>
                  {roomType && (
                    <div>
                      <p className="text-xs text-teal-500 font-medium">Room Type</p>
                      <p className="text-sm font-semibold text-teal-900 capitalize">{roomType}</p>
                    </div>
                  )}
                  {checkInDate && (
                    <div>
                      <p className="text-xs text-teal-500 font-medium">Check-in Date</p>
                      <p className="text-sm font-semibold text-teal-900">{checkInDate}</p>
                    </div>
                  )}
                  {duration && (
                    <div>
                      <p className="text-xs text-teal-500 font-medium">Duration</p>
                      <p className="text-sm font-semibold text-teal-900">{duration} month(s)</p>
                    </div>
                  )}
                </div>

                <div className="space-y-2 pt-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-teal-600">First Month Rent</span>
                    <span className="text-lg font-bold text-teal-900">
                      PKR {firstMonthRent.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="bg-teal-50 rounded-lg p-3 mt-4">
                  <p className="text-xs text-teal-600">
                    <span className="font-semibold block mb-1">Booking ID:</span>
                    <span className="font-mono text-teal-700 break-all">{bookingId}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Success Step */
          <div className="bg-white rounded-xl border border-teal-100 p-8 max-w-lg mx-auto text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <BadgeCheck className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-teal-900 mb-2">Payment Submitted!</h2>
            <p className="text-sm text-teal-600 mb-6">
              Your payment proof has been submitted successfully. The hostel owner will verify it shortly.
            </p>
            <div className="bg-teal-50 rounded-lg p-4 mb-6 border border-teal-100">
              <p className="text-xs text-teal-600 font-medium mb-2">What happens next?</p>
              <ul className="text-xs text-teal-700 space-y-1 text-left">
                <li>✓ Owner verifies your payment (usually within 24 hours)</li>
                <li>✓ Booking status updates to confirmed</li>
                <li>✓ You'll receive a confirmation email</li>
                <li>✓ Check your bookings page for updates</li>
              </ul>
            </div>
            <button
              onClick={() => navigate('/bookings')}
              className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-lg transition-colors mb-3"
            >
              View Your Bookings
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full py-3 border border-teal-200 text-teal-600 hover:bg-teal-50 text-sm font-semibold rounded-lg transition-colors"
            >
              Back to Home
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default PaymentPage
