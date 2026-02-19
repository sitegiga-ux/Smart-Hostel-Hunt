import React, { useState, useRef } from 'react'
import { X, Upload, CheckCircle, CreditCard, ImageIcon } from 'lucide-react'

function PaymentModal({ isOpen, onClose, ownerAccount, rent, hostelName }) {
  const [screenshot, setScreenshot] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const fileInputRef = useRef(null)

  if (!isOpen) return null

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setScreenshot(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  const handleSubmit = () => {
    if (screenshot) {
      setSubmitted(true)
    }
  }

  const handleClose = () => {
    setScreenshot(null)
    setPreviewUrl('')
    setSubmitted(false)
    onClose()
  }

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
                Your booking request and payment screenshot have been sent to the hostel owner. You will be notified once confirmed.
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
                <p className="text-xs font-semibold text-teal-500 uppercase tracking-wider mb-1">Booking For</p>
                <p className="text-sm font-medium text-teal-800">{hostelName}</p>
              </div>

              <div className="bg-teal-50 rounded-xl p-4 mb-5">
                <p className="text-xs font-semibold text-teal-500 uppercase tracking-wider mb-1">Amount to Pay</p>
                <p className="text-2xl font-bold text-teal-700">PKR {rent.toLocaleString()}</p>
                <p className="text-xs text-teal-500 mt-0.5">Per month</p>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5">
                <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider mb-1">Owner Account Details</p>
                <p className="text-sm font-bold text-amber-800">{ownerAccount}</p>
                <p className="text-xs text-amber-600 mt-1">Send the payment to this account and upload the screenshot below.</p>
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

              <button
                onClick={handleSubmit}
                disabled={!screenshot}
                className={`w-full py-3 text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 ${
                  screenshot
                    ? 'bg-teal-600 hover:bg-teal-700 text-white'
                    : 'bg-teal-100 text-teal-400 cursor-not-allowed'
                }`}
              >
                <Upload className="w-4 h-4" />
                Submit Payment Proof
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default PaymentModal
