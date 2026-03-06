import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Plus, Trash2, Edit2, ArrowLeft, AlertCircle, Loader, Upload, X } from 'lucide-react'
import { rooms as roomsAPI, hostels as hostelsAPI } from '../services/api'
import { useAuth } from '../hooks/useAuth'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const facilityOptions = ['wifi', 'ac', 'geyser', 'tv', 'fridge', 'balcony', 'laundry', 'security']

function RoomManagementPage() {
  const { hostelId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  
  const [hostel, setHostel] = useState(null)
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingRoom, setEditingRoom] = useState(null)
  const [formData, setFormData] = useState({
    roomNumber: '',
    roomType: 'shared',
    capacity: 2,
    monthlyRent: '',
    facilities: [],
    status: 'available',
    images: [],
  })
  const [imagePreviews, setImagePreviews] = useState([])
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    fetchData()
  }, [hostelId])

  const fetchData = async () => {
    try {
      setLoading(true)
      setError('')
      
      // Fetch hostel data
      const { data: hostelData } = await hostelsAPI.getById(hostelId)
      if (hostelData.success) {
        setHostel(hostelData.hostel)
      }
      
      // Fetch rooms
      const { data: roomsData } = await roomsAPI.getByHostel(hostelId)
      if (roomsData.success) {
        setRooms(roomsData.rooms)
      }
    } catch (err) {
      setError('Failed to load data')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleResetForm = () => {
    setFormData({
      roomNumber: '',
      roomType: 'shared',
      capacity: 2,
      monthlyRent: '',
      facilities: [],
      status: 'available',
      images: [],
    })
    setImagePreviews([])
    setEditingRoom(null)
    setSubmitError('')
  }

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files || [])
    if (files.length + formData.images.length > 5) {
      setSubmitError('Maximum 5 images allowed')
      return
    }
    setFormData(prev => ({ ...prev, images: [...prev.images, ...files] }))
    
    // Create previews
    files.forEach(file => {
      const reader = new FileReader()
      reader.onload = (e) => {
        setImagePreviews(prev => [...prev, e.target.result])
      }
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }))
    setImagePreviews(prev => prev.filter((_, i) => i !== index))
  }

  const toggleFacility = (facility) => {
    setFormData(prev => ({
      ...prev,
      facilities: prev.facilities.includes(facility)
        ? prev.facilities.filter(f => f !== facility)
        : [...prev.facilities, facility]
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    
    if (!formData.roomNumber || !formData.monthlyRent) {
      setSubmitError('Please fill in all required fields')
      return
    }

    setIsSubmitting(true)
    try {
      const formDataObj = new FormData()
      formDataObj.append('hostelId', hostelId)
      formDataObj.append('roomNumber', formData.roomNumber)
      formDataObj.append('roomType', formData.roomType)
      formDataObj.append('capacity', Number(formData.capacity))
      formDataObj.append('monthlyRent', Number(formData.monthlyRent))
      formDataObj.append('status', formData.status)
      
      // Append each facility individually so backend receives as array
      formData.facilities.forEach(facility => {
        formDataObj.append('facilities', facility)
      })
      
      // Add new image files
      formData.images.forEach(image => {
        if (image instanceof File) {
          formDataObj.append('images', image)
        }
      })

      if (editingRoom) {
        await roomsAPI.update(editingRoom._id, formDataObj)
      } else {
        await roomsAPI.create(formDataObj)
      }

      await fetchData()
      handleResetForm()
      setShowForm(false)
      alert(editingRoom ? 'Room updated successfully!' : 'Room created successfully!')
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to save room')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEdit = (room) => {
    setEditingRoom(room)
    setFormData({
      roomNumber: room.roomNumber,
      roomType: room.roomType,
      capacity: room.capacity,
      monthlyRent: room.monthlyRent,
      facilities: room.facilities || [],
      status: room.status,
      images: room.images || [], // Store existing URLs
    })
    setImagePreviews(room.images || []) // Show existing images
    setShowForm(true)
  }

  const handleDelete = async (roomId) => {
    if (!window.confirm('Are you sure you want to delete this room?')) return

    try {
      await roomsAPI.delete(roomId)
      await fetchData()
      alert('Room deleted successfully!')
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete room')
    }
  }

  if (!user || user.role !== 'owner') {
    return (
      <div className="min-h-screen bg-teal-50/30 flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h1 className="text-xl font-bold text-teal-900">Access Denied</h1>
            <p className="text-teal-600 mt-2">Only hostel owners can manage rooms.</p>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-teal-50/30 flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <Loader className="w-8 h-8 text-teal-600 animate-spin" />
        </main>
        <Footer />
      </div>
    )
  }

  if (!hostel) {
    return (
      <div className="min-h-screen bg-teal-50/30 flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h1 className="text-xl font-bold text-teal-900">Hostel not found</h1>
            <button onClick={() => navigate('/owner-dashboard')} className="mt-4 px-6 py-2 bg-teal-600 text-white rounded-lg">
              Go Back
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

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <button onClick={() => navigate('/owner-dashboard')} className="flex items-center gap-2 text-teal-600 hover:text-teal-700 mb-6 font-medium">
          <ArrowLeft className="w-5 h-5" />
          Back to Dashboard
        </button>

        <div className="bg-white rounded-xl border border-teal-100 p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-teal-900">Room Management</h1>
              <p className="text-teal-600 mt-1">{hostel.name}</p>
            </div>
            {!showForm && (
              <button
                onClick={() => { setShowForm(true); handleResetForm() }}
                className="flex items-center gap-2 px-4 py-3 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-lg transition-colors"
              >
                <Plus className="w-5 h-5" />
                Add Room
              </button>
            )}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          {showForm && (
            <div className="bg-teal-50 rounded-lg border border-teal-100 p-6 mb-8">
              <h2 className="text-lg font-bold text-teal-900 mb-4">
                {editingRoom ? 'Edit Room' : 'Add New Room'}
              </h2>

              {submitError && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4">
                  {submitError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Room Number & Type */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-teal-700 mb-2">Room Number *</label>
                    <input
                      type="text"
                      value={formData.roomNumber}
                      onChange={(e) => setFormData({...formData, roomNumber: e.target.value})}
                      placeholder="e.g., 101, A-5"
                      className="w-full px-4 py-2.5 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-teal-700 mb-2">Room Type *</label>
                    <select
                      value={formData.roomType}
                      onChange={(e) => setFormData({...formData, roomType: e.target.value})}
                      className="w-full px-4 py-2.5 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
                    >
                      <option value="shared">Shared</option>
                      <option value="private">Private</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-teal-700 mb-2">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value})}
                      className="w-full px-4 py-2.5 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
                    >
                      <option value="available">Available</option>
                      <option value="occupied">Occupied</option>
                      <option value="maintenance">Maintenance</option>
                    </select>
                  </div>
                </div>

                {/* Capacity & Rent */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-teal-700 mb-2">Capacity (beds) *</label>
                    <input
                      type="number"
                      min="1"
                      max="8"
                      value={formData.capacity}
                      onChange={(e) => setFormData({...formData, capacity: e.target.value})}
                      className="w-full px-4 py-2.5 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-teal-700 mb-2">Monthly Rent (PKR) *</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.monthlyRent}
                      onChange={(e) => setFormData({...formData, monthlyRent: e.target.value})}
                      placeholder="e.g., 10000"
                      className="w-full px-4 py-2.5 border border-teal-200 rounded-lg text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                {/* Facilities */}
                <div>
                  <label className="block text-sm font-medium text-teal-700 mb-2">Facilities</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {facilityOptions.map(facility => (
                      <label key={facility} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.facilities.includes(facility)}
                          onChange={() => toggleFacility(facility)}
                          className="w-4 h-4 rounded border-teal-300 text-teal-600 focus:ring-teal-500"
                        />
                        <span className="text-sm text-teal-700 capitalize">{facility}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Images Upload */}
                <div>
                  <label className="block text-sm font-medium text-teal-700 mb-2">Room Images (Max 5)</label>
                  <div className="border-2 border-dashed border-teal-300 rounded-lg p-6 text-center hover:border-teal-500 transition-colors cursor-pointer bg-teal-50/50">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageSelect}
                      className="hidden"
                      id="room-images"
                    />
                    <label htmlFor="room-images" className="cursor-pointer flex flex-col items-center">
                      <Upload className="w-8 h-8 text-teal-400 mb-2" />
                      <p className="text-sm text-teal-700 font-medium">Click to upload images</p>
                      <p className="text-xs text-teal-500 mt-1">PNG, JPG up to 5MB each</p>
                    </label>
                  </div>

                  {/* Image Previews */}
                  {imagePreviews.length > 0 && (
                    <div className="mt-4">
                      <p className="text-sm text-teal-700 font-medium mb-3">Preview ({imagePreviews.length})</p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {imagePreviews.map((preview, idx) => (
                          <div key={idx} className="relative group">
                            <img src={preview} alt={`Preview ${idx}`} className="w-full h-24 object-cover rounded-lg border border-teal-200" />
                            <button
                              type="button"
                              onClick={() => removeImage(idx)}
                              className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Buttons */}
                <div className="flex gap-4 pt-4 border-t border-teal-200">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 py-3 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        {editingRoom ? 'Update Room' : 'Create Room'}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowForm(false); handleResetForm() }}
                    className="px-6 py-3 border border-teal-200 text-teal-700 font-semibold rounded-lg hover:bg-teal-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Rooms List */}
          <div>
            <h2 className="text-lg font-bold text-teal-900 mb-4">Available Rooms ({rooms.length})</h2>
            {rooms.length === 0 ? (
              <div className="bg-teal-50 rounded-lg border border-teal-100 p-8 text-center">
                <p className="text-teal-600">No rooms added yet. Create your first room to get started!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-teal-100 bg-teal-50">
                      <th className="px-6 py-3 text-left text-sm font-semibold text-teal-900">Image</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-teal-900">Room</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-teal-900">Type</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-teal-900">Capacity</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-teal-900">Monthly Rent</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-teal-900">Status</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-teal-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rooms.map(room => (
                      <tr key={room._id} className="border-b border-teal-100 hover:bg-teal-50 transition-colors">
                        <td className="px-6 py-4">
                          {room.images && room.images.length > 0 ? (
                            <img src={room.images[0]} alt="Room" className="w-12 h-12 object-cover rounded-lg" />
                          ) : (
                            <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center">
                              <span className="text-xs text-teal-500">No image</span>
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-medium text-teal-900">Room {room.roomNumber}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="capitalize text-teal-700">{room.roomType}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-teal-700">{room.capacity} beds</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-medium text-teal-700">Rs. {room.monthlyRent.toLocaleString()}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium capitalize ${
                            room.status === 'available' ? 'bg-green-100 text-green-800' :
                            room.status === 'occupied' ? 'bg-orange-100 text-orange-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {room.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(room)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Edit room"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(room._id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete room"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default RoomManagementPage
