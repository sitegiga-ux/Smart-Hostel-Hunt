import React, { useState } from 'react'
import { X, Star, Upload, Loader, AlertCircle, CheckCircle } from 'lucide-react'
import { reviews as reviewsAPI } from '../services/api'

function ReviewModal({ booking, isOpen, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    rating: 5,
    title: '',
    comment: '',
    cleanliness: 5,
    safety: 5,
    management: 5,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name.includes('rating') || name.includes('cleanliness') || name.includes('safety') || name.includes('management')
        ? Number(value)
        : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!formData.title.trim() || !formData.comment.trim()) {
      setError('Title and comment are required')
      return
    }

    if (formData.title.length < 5) {
      setError('Title must be at least 5 characters')
      return
    }

    if (formData.comment.length < 10) {
      setError('Comment must be at least 10 characters')
      return
    }

    try {
      setLoading(true)
      const payload = {
        bookingId: booking._id,
        rating: formData.rating,
        title: formData.title,
        comment: formData.comment,
        cleanliness: formData.cleanliness,
        safety: formData.safety,
        management: formData.management,
      }

      await reviewsAPI.create(payload)
      setSuccess('Review submitted successfully!')
      
      // Reset form
      setFormData({
        rating: 5,
        title: '',
        comment: '',
        cleanliness: 5,
        safety: 5,
        management: 5,
      })

      setTimeout(() => {
        onSuccess?.()
        onClose()
      }, 1500)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit review')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  const StarRating = ({ value, onChange, name }) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => onChange({ target: { name, value: star } })}
          className="text-2xl transition-transform hover:scale-110"
        >
          <Star
            className={`w-6 h-6 ${
              star <= value
                ? 'fill-amber-400 text-amber-400'
                : 'text-gray-300'
            }`}
          />
        </button>
      ))}
    </div>
  )

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-teal-100 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <h3 className="text-lg font-bold text-teal-900">Share Your Experience</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-teal-50 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5 text-teal-500" />
          </button>
        </div>

        <div className="p-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-600 text-sm px-4 py-3 rounded-lg mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Hostel Info */}
            <div className="bg-teal-50 rounded-lg p-4 border border-teal-100">
              <p className="text-sm text-teal-600 mb-1">Reviewing</p>
              <h4 className="font-bold text-teal-900">{booking.hostel?.name}</h4>
              <p className="text-xs text-teal-500 mt-1">
                Booking: {new Date(booking.checkInDate).toLocaleDateString()} - {new Date(booking.checkOutDate).toLocaleDateString()}
              </p>
            </div>

            {/* Overall Rating */}
            <div>
              <label className="block text-sm font-semibold text-teal-900 mb-2">
                Overall Rating <span className="text-red-500">*</span>
              </label>
              <StarRating
                value={formData.rating}
                onChange={handleInputChange}
                name="rating"
              />
              <p className="text-xs text-teal-500 mt-1">Select your overall rating</p>
            </div>

            {/* Category Ratings */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-teal-900 mb-2">
                  Cleanliness
                </label>
                <StarRating
                  value={formData.cleanliness}
                  onChange={handleInputChange}
                  name="cleanliness"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-teal-900 mb-2">
                  Safety
                </label>
                <StarRating
                  value={formData.safety}
                  onChange={handleInputChange}
                  name="safety"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-teal-900 mb-2">
                  Management
                </label>
                <StarRating
                  value={formData.management}
                  onChange={handleInputChange}
                  name="management"
                />
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-teal-900 mb-2">
                Review Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Summarize your experience in a few words"
                className="w-full px-4 py-2 border border-teal-200 rounded-lg text-sm text-teal-900 placeholder-teal-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
                maxLength={100}
              />
              <p className="text-xs text-teal-500 mt-1">
                {formData.title.length}/100 characters
              </p>
            </div>

            {/* Comment */}
            <div>
              <label className="block text-sm font-semibold text-teal-900 mb-2">
                Your Review <span className="text-red-500">*</span>
              </label>
              <textarea
                name="comment"
                value={formData.comment}
                onChange={handleInputChange}
                placeholder="Share details about your stay - what you liked, what could improve, etc."
                rows={5}
                className="w-full px-4 py-2 border border-teal-200 rounded-lg text-sm text-teal-900 placeholder-teal-300 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
                maxLength={500}
              />
              <p className="text-xs text-teal-500 mt-1">
                {formData.comment.length}/500 characters
              </p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Submit Review
                </>
              )}
            </button>

            <p className="text-xs text-teal-500 text-center">
              Your review will help other students make informed decisions
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}

export default ReviewModal
