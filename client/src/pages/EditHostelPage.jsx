import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Building2, Image as ImageIcon, AlertCircle, Loader } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { hostels as api } from '../services/api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function EditHostelPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const { user } = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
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
  const [existingImages, setExistingImages] = useState([])

  const facilityOptions = ['WiFi', 'AC', 'Generator', 'Security', 'Mess', 'Kitchen', 'Gym', 'Laundry', 'Parking']

  // Fetch existing hostel data
  useEffect(() => {
    const fetchHostel = async () => {
      try {
        setIsLoading(true)
        const { data } = await api.getById(id)
        
        if (data.success) {
          const hostel = data.hostel
          setFormData({
            name: hostel.name || '',
            city: hostel.city || '',
            address: hostel.address || '',
            genderPolicy: hostel.genderPolicy || 'both',
            minRent: hostel.minRent || '',
            maxRent: hostel.maxRent || '',
            facilities: hostel.facilities || [],
          })
          setExistingImages(hostel.images || [])
        } else {
          setError('Failed to load hostel data')
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load hostel')
        console.error('Fetch hostel error:', err)
      } finally {
        setIsLoading(false)
      }
    }

    if (id) {
      fetchHostel()
    }
  }, [id])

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

  const removeNewImage = (index) => {
    setImages(prevImages => prevImages.filter((_, i) => i !== index))
  }

  const removeExistingImage = (index) => {
    setExistingImages(prevImages => prevImages.filter((_, i) => i !== index))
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
      setIsSaving(true)
      
      // Create FormData for multipart form submission
      const form = new FormData()
      form.append('name', formData.name)
      form.append('city', formData.city)
      form.append('address', formData.address)
      form.append('minRent', Number(formData.minRent))
      form.append('maxRent', Number(formData.maxRent))
      form.append('genderPolicy', formData.genderPolicy)
      form.append('facilities', JSON.stringify(formData.facilities))

      // Keep existing images that weren't removed
      form.append('existingImages', JSON.stringify(existingImages))

      // Add new image files to the FormData
      images.forEach((img) => {
        form.append('images', img)
      })

      console.log('Submitting hostel update with FormData')

      // Update request
      const { data } = await api.update(id, form)
      
      if (data.success) {
        setError('')
        alert('Hostel updated successfully!')
        navigate('/owner-dashboard', { replace: true })
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update hostel')
      console.error('Update hostel error:', err)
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
            <p className="text-teal-600 mb-6">Only hostel owners can edit hostels.</p>
            <button onClick={() => navigate('/')} className="px-6 py-2 bg-teal-600 text-white rounded-lg">
              Go Home
            </button>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-teal-50/30 flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Loader className="w-12 h-12 text-teal-600 mx-auto mb-4 animate-spin" />
            <p className="text-teal-600">Loading hostel data...</p>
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
            <h1 className="text-3xl font-bold text-teal-900">Edit Hostel</h1>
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
                placeholder="Address"
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                className="w-full px-4 py-2.5 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-teal-900 mb-2">Min Rent</label>
                  <input
                    type="number"
                    placeholder="Min Rent"
                    value={formData.minRent}
                    onChange={(e) => setFormData({...formData, minRent: e.target.value})}
                    className="w-full px-4 py-2.5 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-teal-900 mb-2">Max Rent</label>
                  <input
                    type="number"
                    placeholder="Max Rent"
                    value={formData.maxRent}
                    onChange={(e) => setFormData({...formData, maxRent: e.target.value})}
                    className="w-full px-4 py-2.5 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-teal-900 mb-2">Gender Policy</label>
                  <select
                    value={formData.genderPolicy}
                    onChange={(e) => setFormData({...formData, genderPolicy: e.target.value})}
                    className="w-full px-4 py-2.5 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="male">Male Only</option>
                    <option value="female">Female Only</option>
                    <option value="both">Both</option>
                  </select>
                </div>
              </div>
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
                      className="w-4 h-4 rounded border-teal-300 text-teal-600 cursor-pointer"
                    />
                    <span className="text-teal-800">{facility}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Existing Images */}
            {existingImages.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-teal-900">Current Images</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {existingImages.map((image, idx) => (
                    <div key={idx} className="relative">
                      <img src={image} alt={`Hostel ${idx + 1}`} className="w-full h-32 object-cover rounded-lg" />
                      <button
                        type="button"
                        onClick={() => removeExistingImage(idx)}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Add New Images */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-teal-900">Add New Images</h2>
              <label className="flex items-center justify-center gap-2 px-4 py-8 border-2 border-dashed border-teal-200 rounded-lg cursor-pointer hover:bg-teal-50">
                <ImageIcon className="w-5 h-5 text-teal-600" />
                <span className="text-teal-600">Click to select images</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              {images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {images.map((image, idx) => (
                    <div key={idx} className="relative">
                      <img src={URL.createObjectURL(image)} alt={`New ${idx + 1}`} className="w-full h-32 object-cover rounded-lg" />
                      <button
                        type="button"
                        onClick={() => removeNewImage(idx)}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-3 bg-teal-600 text-white rounded-lg font-semibold hover:bg-teal-700 disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default EditHostelPage
