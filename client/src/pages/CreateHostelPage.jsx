import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, Plus, Image as ImageIcon, AlertCircle } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { hostels as api, rooms } from '../services/api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function CreateHostelPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    city: '',
    address: '',
    genderPolicy: 'both',
    minRent: '',
    maxRent: '',
    facilities: [],
  })
  const [images, setImages] = useState([])

  const facilityOptions = ['WiFi', 'AC', 'Generator', 'Security', 'Mess', 'Kitchen', 'Gym', 'Laundry', 'Parking']

  const toggleFacility = (facility) => {
    setFormData(prev => ({
      ...prev,
      facilities: prev.facilities.includes(facility)
        ? prev.facilities.filter(f => f !== facility)
        : [...prev.facilities, facility]
    }))
  }

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files)
    setImages(prevImages => [...prevImages, ...files])
  }

  const removeImage = (index) => {
    setImages(prevImages => prevImages.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!formData.name || !formData.city || !formData.address || !formData.minRent || !formData.maxRent) {
      setError('Please fill in all required fields')
      return
    }

    if (formData.facilities.length === 0) {
      setError('Please select at least one facility')
      return
    }

    try {
      setIsLoading(true)
      
      // Create FormData for multipart form submission
      const form = new FormData()
      form.append('name', formData.name)
      form.append('city', formData.city)
      form.append('address', formData.address)
      form.append('minRent', Number(formData.minRent))
      form.append('maxRent', Number(formData.maxRent))
      form.append('genderPolicy', formData.genderPolicy)
      form.append('facilities', JSON.stringify(formData.facilities))

      // Add each image file to the FormData
      images.forEach((img, idx) => {
        form.append(`images`, img)
      })

      console.log('Submitting hostel with FormData')

      // Create request with proper headers for multipart/form-data
      const { data } = await api.create(form)
      
      if (data.success) {
        setError('')
        alert('Hostel created successfully!')
        navigate('/owner-dashboard', { replace: true })
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create hostel')
      console.error('Create hostel error:', err)
    } finally {
      setIsLoading(false)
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
            <p className="text-teal-600 mb-6">Only hostel owners can create hostels.</p>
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
        <div className="bg-white rounded-xl border border-teal-100 p-8">
          <div className="flex items-center gap-3 mb-8">
            <Building2 className="w-8 h-8 text-teal-600" />
            <h1 className="text-3xl font-bold text-teal-900">Create New Hostel</h1>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-teal-900">Basic Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Hostel Name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="px-4 py-2.5 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <input
                  type="text"
                  placeholder="City"
                  value={formData.city}
                  onChange={(e) => setFormData({...formData, city: e.target.value})}
                  className="px-4 py-2.5 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <input
                type="text"
                placeholder="Full Address"
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                className="w-full px-4 py-2.5 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="number"
                  placeholder="Min Monthly Rent (PKR)"
                  value={formData.minRent}
                  onChange={(e) => setFormData({...formData, minRent: e.target.value})}
                  className="px-4 py-2.5 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <input
                  type="number"
                  placeholder="Max Monthly Rent (PKR)"
                  value={formData.maxRent}
                  onChange={(e) => setFormData({...formData, maxRent: e.target.value})}
                  className="px-4 py-2.5 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <select
                value={formData.genderPolicy}
                onChange={(e) => setFormData({...formData, genderPolicy: e.target.value})}
                className="w-full px-4 py-2.5 border border-teal-200 rounded-lg text-teal-800 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="both">All Genders</option>
                <option value="male">Boys Only</option>
                <option value="female">Girls Only</option>
              </select>
            </div>

            {/* Facilities */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-teal-900">Facilities</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {facilityOptions.map(facility => (
                  <label key={facility} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.facilities.includes(facility)}
                      onChange={() => toggleFacility(facility)}
                      className="w-4 h-4 rounded border-teal-300 text-teal-600"
                    />
                    <span className="text-sm text-teal-700">{facility}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Images */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-teal-900">Images</h2>
              <div className="border-2 border-dashed border-teal-200 rounded-lg p-8 text-center cursor-pointer hover:border-teal-400 transition-colors">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  id="image-upload"
                />
                <label htmlFor="image-upload" className="cursor-pointer">
                  <ImageIcon className="w-8 h-8 text-teal-400 mx-auto mb-2" />
                  <p className="text-teal-700 font-medium">Click to upload images</p>
                  <p className="text-xs text-teal-500">PNG, JPG up to 10MB each</p>
                </label>
              </div>
              
              {images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {images.map((img, idx) => (
                    <div key={idx} className="relative group">
                      <img
                        src={URL.createObjectURL(img)}
                        alt="preview"
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 rounded-lg flex items-center justify-center text-white text-sm font-medium transition-opacity"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit */}
            <div className="flex gap-4 pt-6">
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 py-3 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Plus className="w-5 h-5" />
                    Create Hostel
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate('/owner-dashboard')}
                className="px-6 py-3 border border-teal-200 text-teal-700 font-semibold rounded-lg hover:bg-teal-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default CreateHostelPage
