import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Edit2, Trash2, Loader, AlertCircle, CheckCircle, X, Upload } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { hostels, rooms } from '../services/api'

// ✅ FIXED: Professional approval checker using same logic everywhere
function isHostelApproved(hostel) {
  if (!hostel) return false
  const status = hostel.status || hostel.approvalStatus || 'pending'
  return String(status).toLowerCase().trim() === 'approved'
}

function ManageRoomsPage() {
  const { hostelId } = useParams()
  const navigate = useNavigate()

  // States
  const [hostel, setHostel] = useState(null)
  const [roomList, setRoomList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingRoom, setEditingRoom] = useState(null)
  const [uploading, setUploading] = useState(false)

  // Form state
  const [formData, setFormData] = useState({
    roomNumber: '',
    roomType: 'shared',
    capacity: 2,
    monthlyRent: '',
    facilities: [],
    images: []
  })

  const fetchHostelAndRooms = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      // Fetch hostel details
      const hostelRes = await hostels.getById(hostelId)
      const hostelData = hostelRes.data?.hostel

      if (!hostelData || typeof hostelData !== 'object') {
        console.error('❌ hostelData is invalid')
        setError('Failed to load hostel data')
        setLoading(false)
        return
      }

      // ✅ FIXED: Store approval status in hostel state
      const approved = isHostelApproved(hostelData)
      console.log(`🔐 Hostel Status: "${hostelData.status}" → Approved: ${approved}`)
      
      setHostel({
        ...hostelData,
        isApproved: approved  // ✅ Add computed approval flag
      })

      if (!approved) {
        setError('You can only manage rooms for approved hostels')
        setRoomList([])
        setLoading(false)
        return
      }

      // Fetch rooms only if approved
      const roomsRes = await rooms.getByHostel(hostelId)
      const roomsList = roomsRes.data?.rooms || []
      console.log(`✅ Loaded ${roomsList.length} rooms`)
      setRoomList(roomsList)
    } catch (err) {
      console.error('❌ ERROR in fetchHostelAndRooms:', err)
      const errorMsg = err.response?.data?.message || err.message || 'Unknown error'
      setError(errorMsg)
    } finally {
      setLoading(false)
    }
  }, [hostelId])

  useEffect(() => {
    fetchHostelAndRooms()
  }, [fetchHostelAndRooms])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'capacity' || name === 'monthlyRent' ? Number(value) : value
    }))
  }

  const handleFacilityChange = (facility) => {
    setFormData(prev => ({
      ...prev,
      facilities: prev.facilities.includes(facility)
        ? prev.facilities.filter(f => f !== facility)
        : [...prev.facilities, facility]
    }))
  }

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files)
    if (!files.length) return

    setUploading(true)
    const uploadedUrls = []

    try {
      for (const file of files) {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('upload_preset', 'hostel_rooms')

        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`,
          {
            method: 'POST',
            body: formData
          }
        )

        if (!response.ok) throw new Error('Image upload failed')
        const data = await response.json()
        uploadedUrls.push(data.secure_url)
      }

      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls]
      }))
      setSuccessMessage(`${uploadedUrls.length} image(s) uploaded successfully`)
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (err) {
      setError('Failed to upload images: ' + err.message)
    } finally {
      setUploading(false)
    }
  }

  const handleRemoveImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const submitData = {
        hostelId: hostelId,
        ...formData
      }

      if (editingRoom) {
        await rooms.update(editingRoom._id, submitData)
        setSuccessMessage('Room updated successfully!')
      } else {
        await rooms.create(submitData)
        setSuccessMessage('Room added successfully!')
      }

      resetForm()
      fetchHostelAndRooms()
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save room')
    } finally {
      setLoading(false)
    }
  }

  const handleEditRoom = (room) => {
    setEditingRoom(room)
    setFormData({
      roomNumber: room.roomNumber,
      roomType: room.roomType,
      capacity: room.capacity,
      monthlyRent: room.monthlyRent,
      facilities: room.facilities || [],
      images: room.images || []
    })
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeleteRoom = async (roomId) => {
    if (!confirm('Are you sure you want to delete this room?')) return

    try {
      setLoading(true)
      await rooms.update(roomId, { status: 'deleted' })
      setSuccessMessage('Room deleted successfully!')
      fetchHostelAndRooms()
      setTimeout(() => setSuccessMessage(''), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete room')
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setShowForm(false)
    setEditingRoom(null)
    setFormData({
      roomNumber: '',
      roomType: 'shared',
      capacity: 2,
      monthlyRent: '',
      facilities: [],
      images: []
    })
  }

  if (loading && !hostel) {
    return (
      <div className="min-h-screen bg-teal-50/30 flex flex-col">
        <Navbar />
        <div className="flex-1 flex justify-center items-center">
          <div className="text-center">
            <Loader className="w-10 h-10 text-teal-600 animate-spin mx-auto mb-3" />
            <p className="text-teal-600">Loading...</p>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-teal-50/30 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-12">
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

        {hostel && (
          <>
            <div className="bg-white rounded-xl border border-teal-100 p-6 mb-8">
              <h1 className="text-3xl font-bold text-teal-900 mb-2">{hostel.name}</h1>
              <p className="text-teal-600">{hostel.address} • {hostel.city}</p>
              {/* ✅ FIXED: Use consistent isApproved flag */}
              {!hostel.isApproved && (
                <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-sm">
                  ⚠️ This hostel is not approved yet. You can only manage rooms for approved hostels.
                </div>
              )}
            </div>

            {/* ✅ FIXED: Use consistent isApproved flag */}
            {hostel.isApproved && (
              <>
                {/* Add/Edit Room Form */}
                {showForm && (
                  <div className="bg-white rounded-xl border border-teal-100 p-6 mb-8">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-bold text-teal-900">
                        {editingRoom ? 'Edit Room' : 'Add New Room'}
                      </h2>
                      <button
                        onClick={resetForm}
                        className="text-teal-600 hover:text-teal-700"
                      >
                        <X className="w-6 h-6" />
                      </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-semibold text-teal-900 mb-2">
                            Room Number *
                          </label>
                          <input
                            type="text"
                            name="roomNumber"
                            value={formData.roomNumber}
                            onChange={handleInputChange}
                            placeholder="e.g., 101, A1, Ground Floor"
                            className="w-full px-3 py-2 border border-teal-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-teal-900 mb-2">
                            Room Type *
                          </label>
                          <select
                            name="roomType"
                            value={formData.roomType}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-teal-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                          >
                            <option value="shared">Shared</option>
                            <option value="private">Private</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-teal-900 mb-2">
                            Capacity (Beds) *
                          </label>
                          <input
                            type="number"
                            name="capacity"
                            value={formData.capacity}
                            onChange={handleInputChange}
                            min="1"
                            max="8"
                            className="w-full px-3 py-2 border border-teal-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-teal-900 mb-2">
                            Monthly Rent (PKR) *
                          </label>
                          <input
                            type="number"
                            name="monthlyRent"
                            value={formData.monthlyRent}
                            onChange={handleInputChange}
                            placeholder="e.g., 5000"
                            className="w-full px-3 py-2 border border-teal-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-teal-900 mb-3">
                          Facilities
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {['wifi', 'ac', 'geyser', 'tv', 'fridge', 'balcony', 'laundry', 'security'].map(facility => (
                            <label key={facility} className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={formData.facilities.includes(facility)}
                                onChange={() => handleFacilityChange(facility)}
                                className="w-4 h-4 text-teal-600 rounded"
                              />
                              <span className="text-sm text-teal-900 capitalize">{facility}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-teal-900 mb-2">
                          Room Images
                        </label>
                        <div className="mb-4">
                          <label className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-teal-300 rounded-lg cursor-pointer hover:bg-teal-50">
                            <Upload className="w-5 h-5 text-teal-600" />
                            <span className="text-teal-600 text-sm font-medium">
                              {uploading ? 'Uploading...' : 'Click to upload images'}
                            </span>
                            <input
                              type="file"
                              multiple
                              accept="image/*"
                              onChange={handleImageUpload}
                              disabled={uploading}
                              className="hidden"
                            />
                          </label>
                        </div>

                        {formData.images.length > 0 && (
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {formData.images.map((image, idx) => (
                              <div key={idx} className="relative group">
                                <img
                                  src={image}
                                  alt={`Room ${idx}`}
                                  className="w-full h-32 object-cover rounded-lg"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleRemoveImage(idx)}
                                  className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex gap-3">
                        <button
                          type="submit"
                          disabled={loading}
                          className="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
                        >
                          {loading ? (
                            <>
                              <Loader className="w-4 h-4 animate-spin" />
                              Saving...
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-4 h-4" />
                              {editingRoom ? 'Update Room' : 'Add Room'}
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={resetForm}
                          className="px-6 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium rounded-lg transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Rooms List */}
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-teal-900">
                      Rooms ({roomList.length})
                    </h2>
                    {!showForm && (
                      <button
                        onClick={() => setShowForm(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-lg transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        Add Room
                      </button>
                    )}
                  </div>

                  {roomList.length === 0 ? (
                    <div className="bg-white rounded-xl border border-teal-100 p-12 text-center">
                      <p className="text-teal-600 font-medium mb-4">No rooms added yet</p>
                      {!showForm && (
                        <button
                          onClick={() => setShowForm(true)}
                          className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-lg"
                        >
                          Add Your First Room
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {roomList.map(room => (
                        <div key={room._id} className="bg-white rounded-xl border border-teal-100 p-6 hover:shadow-lg transition-shadow">
                          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
                            <div>
                              <h3 className="text-lg font-bold text-teal-900">Room {room.roomNumber}</h3>
                              <p className="text-sm text-teal-600">
                                {room.roomType === 'shared' ? 'Shared Room' : 'Private Room'} • {room.capacity} Bed(s)
                              </p>
                            </div>
                            <span className="px-3 py-1 bg-teal-100 text-teal-800 text-sm font-semibold rounded-full">
                              PKR {room.monthlyRent?.toLocaleString()}
                            </span>
                          </div>

                          {room.facilities && room.facilities.length > 0 && (
                            <div className="mb-4">
                              <p className="text-xs text-teal-500 uppercase font-semibold mb-2">Facilities</p>
                              <div className="flex flex-wrap gap-2">
                                {room.facilities.map(facility => (
                                  <span key={facility} className="text-xs bg-emerald-50 text-emerald-700 px-2 py-1 rounded capitalize">
                                    {facility}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {room.images && room.images.length > 0 && (
                            <div className="mb-4">
                              <p className="text-xs text-teal-500 uppercase font-semibold mb-2">Images</p>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                {room.images.map((image, idx) => (
                                  <img
                                    key={idx}
                                    src={image}
                                    alt={`Room ${idx}`}
                                    className="w-full h-20 object-cover rounded"
                                  />
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEditRoom(room)}
                              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-700 border border-blue-200 rounded hover:bg-blue-50 transition-colors"
                            >
                              <Edit2 className="w-3 h-3" />
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteRoom(room._id)}
                              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-600 border border-red-200 rounded hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-3 h-3" />
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default ManageRoomsPage
