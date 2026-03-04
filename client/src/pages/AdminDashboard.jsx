import React, { useState, useEffect } from 'react'
import { Users, Building2, CheckCircle, AlertCircle, Loader } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { admin, hostels } from '../services/api'

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('users')
  const [users, setUsers] = useState([])
  const [pendingHostels, setPendingHostels] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        
        if (activeTab === 'users') {
          const { data } = await admin.users.getAll()
          setUsers(data.data || [])
        } else if (activeTab === 'hostels') {
          const { data } = await hostels.getPending()
          setPendingHostels(data.data || [])
        }
      } catch (err) {
        setError('Failed to load data')
        console.error(err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [activeTab])

  const handleApproveHostel = async (hostelId) => {
    try {
      await hostels.approve(hostelId, { status: 'approved' })
      setPendingHostels(prev => prev.filter(h => h._id !== hostelId))
    } catch (err) {
      setError('Failed to approve hostel')
    }
  }

  const handleRejectHostel = async (hostelId) => {
    try {
      await hostels.approve(hostelId, { status: 'rejected' })
      setPendingHostels(prev => prev.filter(h => h._id !== hostelId))
    } catch (err) {
      setError('Failed to reject hostel')
    }
  }

  return (
    <div className="min-h-screen bg-teal-50/30 flex flex-col">
      <Navbar />
      
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-12">
        <div className="flex items-center gap-3 mb-8">
          <AlertCircle className="w-8 h-8 text-teal-600" />
          <h1 className="text-3xl font-bold text-teal-900">Admin Dashboard</h1>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-teal-200">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-6 py-3 font-semibold border-b-2 transition-colors ${
              activeTab === 'users'
                ? 'text-teal-600 border-teal-600'
                : 'text-teal-500 border-transparent hover:text-teal-600'
            }`}
          >
            <Users className="w-4 h-4 inline mr-2" />
            Users Management
          </button>
          <button
            onClick={() => setActiveTab('hostels')}
            className={`px-6 py-3 font-semibold border-b-2 transition-colors ${
              activeTab === 'hostels'
                ? 'text-teal-600 border-teal-600'
                : 'text-teal-500 border-transparent hover:text-teal-600'
            }`}
          >
            <Building2 className="w-4 h-4 inline mr-2" />
            Hostel Approvals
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
        ) : activeTab === 'users' ? (
          <div className="bg-white rounded-xl border border-teal-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-teal-50 border-b border-teal-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-teal-900">Name</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-teal-900">Email</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-teal-900">Role</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-teal-900">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id} className="border-t border-teal-100 hover:bg-teal-50">
                      <td className="px-6 py-4 text-sm text-teal-800">{user.name}</td>
                      <td className="px-6 py-4 text-sm text-teal-600">{user.email}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className="px-3 py-1 bg-teal-100 text-teal-700 rounded-full capitalize text-xs font-medium">
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {user.isVerified ? (
                          <span className="flex items-center gap-1 text-green-600">
                            <CheckCircle className="w-4 h-4" />
                            Verified
                          </span>
                        ) : (
                          <span className="text-red-600">Unverified</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {users.length === 0 && (
              <div className="text-center py-8 text-teal-500">No users found</div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {pendingHostels.length > 0 ? (
              pendingHostels.map((hostel) => (
                <div key={hostel._id} className="bg-white rounded-xl border border-teal-100 p-6">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-teal-900 mb-2">{hostel.name}</h3>
                      <p className="text-sm text-teal-600 mb-1">{hostel.city} • {hostel.address}</p>
                      <p className="text-sm text-teal-500">Owner: {hostel.owner?.name}</p>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleApproveHostel(hostel._id)}
                        className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleRejectHostel(hostel._id)}
                        className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-teal-500">No pending hostel approvals</div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default AdminDashboard
