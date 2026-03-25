import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { CreditCard, ArrowLeft, Save, Loader, Check, AlertCircle } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { users } from '../services/api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function OwnerPaymentSettingsPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)

  const [formData, setFormData] = useState({
    bankName: '',
    accountHolder: '',
    accountNumber: '',
    accountIban: '',
    jazzcash: '',
    easypaisa: '',
    preferredMethod: 'bank',
  })

  // Fetch existing payment details
  useEffect(() => {
    const fetchPaymentDetails = async () => {
      try {
        setIsLoading(true)
        const { data } = await users.getPaymentDetails()
        
        if (data.success && data.paymentDetails) {
          setFormData({
            bankName: data.paymentDetails.bankName || '',
            accountHolder: data.paymentDetails.accountHolder || '',
            accountNumber: data.paymentDetails.accountNumber || '',
            accountIban: data.paymentDetails.accountIban || '',
            jazzcash: data.paymentDetails.jazzcash || '',
            easypaisa: data.paymentDetails.easypaisa || '',
            preferredMethod: data.paymentDetails.preferredMethod || 'bank',
          })
        }
      } catch (err) {
        console.error('Fetch payment details error:', err)
      } finally {
        setIsLoading(false)
      }
    }

    if (user?.role === 'owner') {
      fetchPaymentDetails()
    }
  }, [user])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    setMessage('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setSuccess(false)

    // Validate at least one payment method
    if (!formData.bankName && !formData.jazzcash && !formData.easypaisa) {
      setMessage('Please add at least one payment method')
      return
    }

    // Validate bank details if bank is selected
    if (formData.bankName && (!formData.accountHolder || !formData.accountNumber)) {
      setMessage('Please complete all bank details')
      return
    }

    try {
      setIsSaving(true)
      const { data } = await users.updatePaymentDetails(formData)
      
      if (data.success) {
        setSuccess(true)
        setMessage('Payment details saved successfully!')
        setTimeout(() => {
          setMessage('')
          setSuccess(false)
        }, 3000)
      }
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to save payment details')
      console.error('Update payment details error:', err)
    } finally {
      setIsSaving(false)
    }
  }

  if (!user || user.role !== 'owner') {
    return (
      <div className="min-h-screen bg-teal-50/30 flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center pk-4 py-12">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h1 className="text-xl font-bold text-teal-900 mb-2">Access Denied</h1>
            <p className="text-teal-600 mb-6">Only hostel owners can access payment settings.</p>
            <button onClick={() => navigate('/')} className="px-6 py-2 bg-teal-600 text-white rounded-lg">
              Go Home
            </button>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-teal-50/30 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-12">
        {/* Back Button */}
        <button
          onClick={() => navigate('/owner-dashboard')}
          className="inline-flex items-center gap-1.5 text-sm text-teal-600 hover:text-teal-700 font-medium mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>

        <div className="bg-white rounded-xl border border-teal-100 p-8">
          <div className="flex items-center gap-3 mb-8">
            <CreditCard className="w-8 h-8 text-teal-600" />
            <h1 className="text-3xl font-bold text-teal-900">Payment Details</h1>
          </div>

          <p className="text-teal-600 mb-6">
            Add your payment information. Students will see these details when making payments for bookings.
          </p>

          {message && (
            <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
              success 
                ? 'bg-green-50 border border-green-200 text-green-700' 
                : 'bg-red-50 border border-red-200 text-red-700'
            }`}>
              {success ? (
                <Check className="w-5 h-5 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
              )}
              <span>{message}</span>
            </div>
          )}

          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader className="w-8 h-8 text-teal-600 animate-spin" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Bank Account Details */}
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-teal-900 flex items-center gap-2">
                  <div className="w-6 h-6 bg-teal-100 rounded-full flex items-center justify-center text-sm font-bold text-teal-600">1</div>
                  Bank Transfer
                </h2>
                <p className="text-sm text-teal-600">Add your bank account details for direct transfers</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-teal-900 mb-2">
                      Bank Name
                    </label>
                    <input
                      type="text"
                      name="bankName"
                      placeholder="e.g., HBL, UBL, NBP"
                      value={formData.bankName}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-teal-900 mb-2">
                      Account Holder Name
                    </label>
                    <input
                      type="text"
                      name="accountHolder"
                      placeholder="Your name on account"
                      value={formData.accountHolder}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-teal-900 mb-2">
                      Account Number
                    </label>
                    <input
                      type="text"
                      name="accountNumber"
                      placeholder="Your account number"
                      value={formData.accountNumber}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-teal-900 mb-2">
                      IBAN (Optional)
                    </label>
                    <input
                      type="text"
                      name="accountIban"
                      placeholder="Your IBAN"
                      value={formData.accountIban}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>
              </div>

              {/* JazzCash Details */}
              <div className="space-y-4 pb-6 border-b border-teal-100">
                <h2 className="text-xl font-semibold text-teal-900 flex items-center gap-2">
                  <div className="w-6 h-6 bg-teal-100 rounded-full flex items-center justify-center text-sm font-bold text-teal-600">2</div>
                  JazzCash
                </h2>
                <p className="text-sm text-teal-600">Add your JazzCash account number</p>

                <div>
                  <label className="block text-sm font-medium text-teal-900 mb-2">
                    JazzCash Number
                  </label>
                  <input
                    type="text"
                    name="jazzcash"
                    placeholder="03XX-XXXXXXX"
                    value={formData.jazzcash}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              {/* EasyPaisa Details */}
              <div className="space-y-4 pb-6">
                <h2 className="text-xl font-semibold text-teal-900 flex items-center gap-2">
                  <div className="w-6 h-6 bg-teal-100 rounded-full flex items-center justify-center text-sm font-bold text-teal-600">3</div>
                  EasyPaisa
                </h2>
                <p className="text-sm text-teal-600">Add your EasyPaisa account number</p>

                <div>
                  <label className="block text-sm font-medium text-teal-900 mb-2">
                    EasyPaisa Number
                  </label>
                  <input
                    type="text"
                    name="easypaisa"
                    placeholder="03XX-XXXXXXX"
                    value={formData.easypaisa}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              {/* Preferred Method */}
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-teal-900">Preferred Payment Method</h2>
                <p className="text-sm text-teal-600">Students will see this as the default option</p>

                <select
                  name="preferredMethod"
                  value={formData.preferredMethod}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="bank">Bank Transfer</option>
                  <option value="jazzcash">JazzCash</option>
                  <option value="easypaisa">EasyPaisa</option>
                </select>
              </div>

              {/* Submit Button */}
              <div className="flex gap-4 pt-6 border-t border-teal-100">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 py-3 bg-teal-600 text-white rounded-lg font-semibold hover:bg-teal-700 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSaving ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Save Payment Details
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/owner-dashboard')}
                  className="px-6 py-3 border border-teal-200 text-teal-600 rounded-lg font-semibold hover:bg-teal-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Info Box */}
        <div className="mt-8 bg-teal-50 border border-teal-200 rounded-xl p-6">
          <h3 className="font-semibold text-teal-900 mb-3">📌 Important Notes</h3>
          <ul className="text-sm text-teal-700 space-y-2">
            <li>✓ Keep your payment information secure and private</li>
            <li>✓ Only registered hostel owners can view complete details</li>
            <li>✓ Students will see abbreviated payment instructions</li>
            <li>✓ You can update these details anytime</li>
          </ul>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default OwnerPaymentSettingsPage
