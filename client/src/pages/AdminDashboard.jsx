import React, { useState, useEffect } from 'react'
import { Building2, CheckCircle, XCircle, Eye, AlertCircle, Loader, MapPin, Users, Home } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { hostels } from '../services/api'

function AdminDashboard() {
  const [pendingHostels, setPendingHostels] = useState([])
  const [approvedHostels, setApprovedHostels] = useState([])
  const [rejectedHostels, setRejectedHostels] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedHostel, setSelectedHostel] = useState(null)
  const [activeTab, setActiveTab] = useState('pending')

  useEffect(() => {
    fetchHostels()
  }, [])

  const fetchHostels = async () => {
    try {
      setIsLoading(true)
      setError('')

      // Fetch pending hostels
      const { data: pendingData } = await hostels.getPending()
      setPendingHostels(pendingData.hostels || [])

      // Fetch approved hostels
      const { data: approvedData } = await hostels.list({ status: 'approved' })
      setApprovedHostels(approvedData.hostels || [])

      // Fetch rejected hostels
      const { data: rejectedData } = await hostels.list({ status: 'rejected' })
      setRejectedHostels(rejectedData.hostels || [])
    } catch (err) {
      setError('Failed to load hostels: ' + (err.response?.data?.message || err.message))
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleApproveHostel = async (hostelId) => {
    try {
      await hostels.approve(hostelId, { status: 'approved' })
      fetchHostels()
    } catch (err) {
      setError('Failed to approve hostel')
    }
  }

  const handleRejectHostel = async (hostelId) => {
    try {
      await hostels.approve(hostelId, { status: 'rejected' })
      fetchHostels()
    } catch (err) {
      setError('Failed to reject hostel')
    }
  }

  const getHostelsForTab = () => {
    switch (activeTab) {
      case 'pending':
        return pendingHostels
      case 'approved':
        return approvedHostels
      case 'rejected':
        return rejectedHostels
      default:
        return []
    }
  }

  const getStatusBadge = (status) => {
    const badges = {
      pending: <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">Pending</span>,
      approved: <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">Approved</span>,
      rejected: <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">Rejected</span>,
    }
    return badges[status] || badges.pending
  }

  return (
    <div className="min-h-screen bg-teal-50/30 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-12">
        <div className="flex items-center gap-3 mb-8">
          <Building2 className="w-8 h-8 text-teal-600" />
          <h1 className="text-3xl font-bold text-teal-900">Hostel Management</h1>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-teal-200">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-6 py-3 font-semibold border-b-2 transition-colors ${
              activeTab === 'pending'
                ? 'text-teal-600 border-teal-600'
                : 'text-teal-500 border-transparent hover:text-teal-600'
            }`}
          >
            Pending
            {pendingHostels.length > 0 && (
              <span className="ml-2 px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs">
                {pendingHostels.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('approved')}
            className={`px-6 py-3 font-semibold border-b-2 transition-colors ${
              activeTab === 'approved'
                ? 'text-teal-600 border-teal-600'
                : 'text-teal-500 border-transparent hover:text-teal-600'
            }`}
          >
            Approved
            <span className="ml-2 px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">
              {approvedHostels.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('rejected')}
            className={`px-6 py-3 font-semibold border-b-2 transition-colors ${
              activeTab === 'rejected'
                ? 'text-teal-600 border-teal-600'
                : 'text-teal-500 border-transparent hover:text-teal-600'
            }`}
          >
            Rejected
            <span className="ml-2 px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs">
              {rejectedHostels.length}
            </span>
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Content */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="text-center">
              <Loader className="w-10 h-10 text-teal-600 animate-spin mx-auto mb-3" />
              <p className="text-teal-600">Loading...</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {getHostelsForTab().length > 0 ? (
              getHostelsForTab().map((hostel) => (
                <div key={hostel._id} className="bg-white rounded-xl border border-teal-100 p-6">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-teal-900">{hostel.name}</h3>
                        {getStatusBadge(hostel.status)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-teal-600 mb-2">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {hostel.city}
                        </span>
                        <span className="flex items-center gap-1">
                          <Home className="w-4 h-4" />
                          {hostel.address}
                        </span>
                      </div>
                      <p className="text-sm text-teal-500 flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        Owner: {hostel.owner?.name || 'N/A'}
                      </p>
                      {hostel.owner?.email && (
                        <p className="text-xs text-teal-400 mt-1">{hostel.owner.email}</p>
                      )}
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setSelectedHostel(hostel)}
                        className="px-6 py-2 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
                      >
                        <Eye className="w-4 h-4" />
                        View Details
                      </button>
                      {activeTab === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApproveHostel(hostel._id)}
                            className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Approve
                          </button>
                          <button
                            onClick={() => handleRejectHostel(hostel._id)}
                            className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
                          >
                            <XCircle className="w-4 h-4" />
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-teal-500">
                <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No {activeTab} hostels</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Hostel Detail Modal */}
      {selectedHostel && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-teal-100 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-teal-900">Hostel Details</h2>
              <button
                onClick={() => setSelectedHostel(null)}
                className="text-teal-600 hover:text-teal-800 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Images */}
              {selectedHostel.images && selectedHostel.images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {selectedHostel.images.slice(0, 6).map((img, idx) => (
                    <img
                      key={idx}
                      src={img}
                      alt={`${selectedHostel.name} ${idx + 1}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                  ))}
                </div>
              )}

              {/* Basic Info */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-semibold text-teal-900 mb-2">{selectedHostel.name}</h3>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(selectedHostel.status)}
                    <span className="text-sm text-teal-600">
                      {selectedHostel.verified ? '• Verified' : '• Not Verified'}
                    </span>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-teal-500 mb-1">City</p>
                    <p className="font-medium text-teal-900">{selectedHostel.city}</p>
                  </div>
                  <div>
                    <p className="text-sm text-teal-500 mb-1">Address</p>
                    <p className="font-medium text-teal-900">{selectedHostel.address}</p>
                  </div>
                  <div>
                    <p className="text-sm text-teal-500 mb-1">Rent Range</p>
                    <p className="font-medium text-teal-900">
                      Rs. {selectedHostel.minRent.toLocaleString()} - Rs. {selectedHostel.maxRent.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-teal-500 mb-1">Gender Policy</p>
                    <p className="font-medium text-teal-900 capitalize">{selectedHostel.genderPolicy}</p>
                  </div>
                  <div>
                    <p className="text-sm text-teal-500 mb-1">Occupancy</p>
                    <p className="font-medium text-teal-900">{selectedHostel.occupancy || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-teal-500 mb-1">Rating</p>
                    <p className="font-medium text-teal-900">⭐ {selectedHostel.rating?.toFixed(1) || '0.0'}</p>
                  </div>
                </div>

                {selectedHostel.university && (
                  <div>
                    <p className="text-sm text-teal-500 mb-1">Nearby University</p>
                    <p className="font-medium text-teal-900">{selectedHostel.university}</p>
                  </div>
                )}

                {selectedHostel.distance && (
                  <div>
                    <p className="text-sm text-teal-500 mb-1">Distance from University</p>
                    <p className="font-medium text-teal-900">{selectedHostel.distance}</p>
                  </div>
                )}

                {selectedHostel.facilities && selectedHostel.facilities.length > 0 && (
                  <div>
                    <p className="text-sm text-teal-500 mb-2">Facilities</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedHostel.facilities.map((facility, idx) => (
                        <span key={idx} className="px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-sm">
                          {facility}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedHostel.rules && selectedHostel.rules.length > 0 && (
                  <div>
                    <p className="text-sm text-teal-500 mb-2">Rules</p>
                    <ul className="list-disc list-inside space-y-1 text-teal-800">
                      {selectedHostel.rules.map((rule, idx) => (
                        <li key={idx}>{rule}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedHostel.description && (
                  <div>
                    <p className="text-sm text-teal-500 mb-2">Description</p>
                    <p className="text-teal-800">{selectedHostel.description}</p>
                  </div>
                )}
              </div>

              {/* Owner Info */}
              <div className="border-t border-teal-100 pt-6">
                <h3 className="text-lg font-semibold text-teal-900 mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Owner Information
                </h3>
                <div className="grid md:grid-cols-2 gap-4 bg-teal-50 p-4 rounded-lg">
                  <div>
                    <p className="text-sm text-teal-500 mb-1">Name</p>
                    <p className="font-medium text-teal-900">{selectedHostel.owner?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-teal-500 mb-1">Email</p>
                    <p className="font-medium text-teal-900">{selectedHostel.owner?.email || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-teal-500 mb-1">Phone</p>
                    <p className="font-medium text-teal-900">{selectedHostel.ownerPhone || selectedHostel.owner?.phone || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-teal-500 mb-1">Owner Verified</p>
                    <p className="font-medium">
                      {selectedHostel.owner?.isVerified ? (
                        <span className="text-green-600 flex items-center gap-1">
                          <CheckCircle className="w-4 h-4" />
                          Verified
                        </span>
                      ) : (
                        <span className="text-red-600 flex items-center gap-1">
                          <XCircle className="w-4 h-4" />
                          Not Verified
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              {selectedHostel.status === 'pending' && (
                <div className="border-t border-teal-100 pt-6 flex gap-3">
                  <button
                    onClick={() => {
                      handleApproveHostel(selectedHostel._id)
                      setSelectedHostel(null)
                    }}
                    className="flex-1 px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-5 h-5" />
                    Approve Hostel
                  </button>
                  <button
                    onClick={() => {
                      handleRejectHostel(selectedHostel._id)
                      setSelectedHostel(null)
                    }}
                    className="flex-1 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <XCircle className="w-5 h-5" />
                    Reject Hostel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}

export default AdminDashboard
