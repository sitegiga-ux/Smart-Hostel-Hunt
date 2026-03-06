import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Building2, LayoutDashboard, Home, CalendarCheck, Users,
  BedDouble, UserCheck, Clock, Menu, LogOut, AlertCircle, 
  CheckCircle2, XCircle, Pencil, Trash2, Plus, Loader, TrendingUp, DollarSign,
  Edit2
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth.js'
import * as api from '../services/api.js'

function OwnerDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [activeTab, setActiveTab] = useState('dashboard')
  
  // Data states
  const [hostelList, setHostelList] = useState([])
  const [bookingsList, setBookingsList] = useState([])
  const [recordsList, setRecordsList] = useState([])
  
  // Loading and error states
  const [loading, setLoading] = useState({
    hostels: false,
    bookings: false,
    records: false,
  })
  const [errors, setErrors] = useState({})


  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      await Promise.all([
        fetchHostels(),
        fetchBookings(),
        fetchRecords(),
      ])
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    }
  }

  const fetchHostels = async () => {
    try {
      setLoading(prev => ({ ...prev, hostels: true }))
      const response = await api.hostels.getMyHostels();
      let data = response.data?.hostels || response.data || []
      console.log('Fetch hostels response:', data)
      if (!Array.isArray(data)) data = []
      setHostelList(data)
      setErrors(prev => ({ ...prev, hostels: null }))
    } catch (error) {
      setHostelList([])
      setErrors(prev => ({ ...prev, hostels: error.response?.data?.message || 'Failed to load hostels' }))
      console.error('Fetch hostels error:', error)
    } finally {
      setLoading(prev => ({ ...prev, hostels: false }))
    }
  }

  const fetchBookings = async () => {
    try {
      setLoading(prev => ({ ...prev, bookings: true }))
      const response = await api.bookings.getOwnerBookings()
      let data = response.data?.data || response.data || []
      if (!Array.isArray(data)) data = []
      setBookingsList(data)
      setErrors(prev => ({ ...prev, bookings: null }))
    } catch (error) {
      setBookingsList([])
      setErrors(prev => ({ ...prev, bookings: error.response?.data?.message || 'Failed to load bookings' }))
      console.error('Fetch bookings error:', error)
    } finally {
      setLoading(prev => ({ ...prev, bookings: false }))
    }
  }

  const fetchRecords = async () => {
    try {
      setLoading(prev => ({ ...prev, records: true }))
      const response = await api.studentRecords.getOwnerRecords()
      let data = response.data?.data || response.data || []
      if (!Array.isArray(data)) data = []
      setRecordsList(data)
      setErrors(prev => ({ ...prev, records: null }))
    } catch (error) {
      setRecordsList([])
      setErrors(prev => ({ ...prev, records: error.response?.data?.message || 'Failed to load records' }))
      console.error('Fetch records error:', error)
    } finally {
      setLoading(prev => ({ ...prev, records: false }))
    }
  }

  const handleDeleteHostel = async (hostelId) => {
    if (confirm('Are you sure you want to delete this hostel? This action cannot be undone.')) {
      try {
        await api.hostels.delete(hostelId)
        setHostelList(hostelList.filter(h => h._id !== hostelId))
        alert('Hostel deleted successfully')
      } catch (error) {
        alert(error.response?.data?.message || 'Failed to delete hostel')
      }
    }
  }

  const handleUpdateBookingStatus = async (bookingId, newStatus) => {
    try {
      await api.bookings.updateStatus(bookingId, { status: newStatus })
      setBookingsList(bookingsList.map(b =>
        b._id === bookingId ? { ...b, status: newStatus } : b
      ))
      alert('Booking status updated successfully')
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update booking status')
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  // Calculate stats - defensive checks for arrays
  const stats = {
    totalHostels: Array.isArray(hostelList) ? hostelList.length : 0,
    totalBeds: Array.isArray(hostelList) ? hostelList.reduce((sum, h) => sum + (h.totalBeds || 0), 0) : 0,
    pendingBookings: Array.isArray(bookingsList) ? bookingsList.filter(b => b.status === 'pending').length : 0,
    activeRecords: Array.isArray(recordsList) ? recordsList.filter(r => r.status === 'active').length : 0,
    totalRevenue: Array.isArray(recordsList) ? recordsList.reduce((sum, r) => sum + (r.rentAmount || 0), 0) : 0,
  }


  const sidebarLinks = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'hostels', label: 'My Hostels', icon: Home },
    { id: 'rooms', label: 'Manage Rooms', icon: BedDouble },
    { id: 'bookings', label: 'Booking Requests', icon: CalendarCheck },
    { id: 'records', label: 'Student Records', icon: Users },
  ]

  return (
    <div className="min-h-screen bg-teal-50/30 flex">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-white border-r border-teal-100 flex flex-col transition-all duration-300 fixed h-full z-40 lg:relative`}>
        <div className="p-4 border-b border-teal-100">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-teal-600 rounded-lg flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            {sidebarOpen && (
              <span className="text-base font-bold text-teal-800 truncate">
                Owner Panel
              </span>
            )}
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {sidebarLinks.map((link) => {
            const Icon = link.icon
            return (
              <button
                key={link.id}
                onClick={() => setActiveTab(link.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === link.id
                    ? 'bg-teal-50 text-teal-700'
                    : 'text-teal-500 hover:bg-teal-50 hover:text-teal-700'
                }`}
                title={!sidebarOpen ? link.label : undefined}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {sidebarOpen && <span>{link.label}</span>}
                {sidebarOpen && link.id === 'bookings' && stats.pendingBookings > 0 && (
                  <span className="ml-auto bg-teal-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {stats.pendingBookings}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="p-3 border-t border-teal-100 space-y-2">
          <Link
            to="/"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-teal-500 hover:bg-teal-50 hover:text-teal-700 transition-colors"
          >
            <Home className="w-5 h-5 shrink-0" />
            {sidebarOpen && <span>Back to Home</span>}
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 hover:text-red-700 transition-colors"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top Bar */}
        <header className="bg-white border-b border-teal-100 h-16 flex items-center px-4 lg:px-8 sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 text-teal-600 hover:bg-teal-50 rounded-lg mr-4 lg:hidden"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-lg font-bold text-teal-900">
              {sidebarLinks.find(l => l.id === activeTab)?.label || 'Dashboard'}
            </h2>
            <p className="text-xs text-teal-400">Welcome, {user?.name || 'Owner'}</p>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-600 rounded-full flex items-center justify-center">
              <span className="text-sm font-bold text-white">{user?.name?.charAt(0) || 'O'}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          {/* Dashboard Overview */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  icon={Building2}
                  label="Total Hostels"
                  value={stats.totalHostels}
                  color="teal"
                />
                <StatCard
                  icon={BedDouble}
                  label="Total Beds"
                  value={stats.totalBeds}
                  color="emerald"
                />
                <StatCard
                  icon={CalendarCheck}
                  label="Pending Bookings"
                  value={stats.pendingBookings}
                  color="amber"
                  onClick={() => setActiveTab('bookings')}
                />
                <StatCard
                  icon={DollarSign}
                  label="Total Revenue"
                  value={`PKR ${stats.totalRevenue?.toLocaleString() || 0}`}
                  color="blue"
                />
              </div>

              {/* Recent Bookings */}
              <div className="bg-white rounded-xl border border-teal-100 overflow-hidden shadow-sm">
                <div className="px-6 py-4 border-b border-teal-100 flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-teal-900">Recent Booking Requests</h3>
                    <p className="text-xs text-teal-400 mt-0.5">Manage incoming bookings</p>
                  </div>
                  {stats.pendingBookings > 0 && (
                    <span className="bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full">
                      {stats.pendingBookings} Pending
                    </span>
                  )}
                </div>
                {loading.bookings ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader className="w-6 h-6 text-teal-600 animate-spin" />
                  </div>
                ) : bookingsList.length === 0 ? (
                  <div className="py-8 text-center text-teal-400">No bookings yet</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-teal-50/50">
                          <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Student</th>
                          <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Hostel</th>
                          <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Check-in</th>
                          <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Status</th>
                          <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-teal-50">
                        {bookingsList.slice(0, 5).map((booking) => (
                          <tr key={booking._id} className="hover:bg-teal-50/30 transition-colors">
                            <td className="px-6 py-3.5 text-sm font-medium text-teal-800">{booking.student?.name || 'N/A'}</td>
                            <td className="px-6 py-3.5 text-sm text-teal-600">{booking.hostel?.name || 'N/A'}</td>
                            <td className="px-6 py-3.5 text-sm text-teal-600">
                              {booking.checkInDate ? new Date(booking.checkInDate).toLocaleDateString() : 'N/A'}
                            </td>
                            <td className="px-6 py-3.5">
                              <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                                booking.status === 'pending'
                                  ? 'bg-amber-50 text-amber-700'
                                  : booking.status === 'confirmed'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-red-50 text-red-600'
                              }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${
                                  booking.status === 'pending' ? 'bg-amber-500' : booking.status === 'confirmed' ? 'bg-emerald-500' : 'bg-red-500'
                                }`} />
                                {booking.status}
                              </span>
                            </td>
                            <td className="px-6 py-3.5">
                              {booking.status === 'pending' ? (
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleUpdateBookingStatus(booking._id, 'confirmed')}
                                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-emerald-700 bg-emerald-50 rounded hover:bg-emerald-100 transition-colors"
                                  >
                                    <CheckCircle2 className="w-3 h-3" />
                                    Approve
                                  </button>
                                  <button
                                    onClick={() => handleUpdateBookingStatus(booking._id, 'rejected')}
                                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-red-600 bg-red-50 rounded hover:bg-red-100 transition-colors"
                                  >
                                    <XCircle className="w-3 h-3" />
                                    Reject
                                  </button>
                                </div>
                              ) : (
                                <span className="text-xs text-teal-400">-</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* My Hostels Tab */}
          {activeTab === 'hostels' && (
            <div className="space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-teal-500">Manage your hostel listings</p>
                <Link
                  to="/create-hostel"
                  className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Hostel
                </Link>
              </div>

              {errors.hostels && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                  <span className="text-sm text-red-700">{errors.hostels}</span>
                </div>
              )}

              {loading.hostels ? (
                <div className="flex items-center justify-center py-12">
                  <Loader className="w-8 h-8 text-teal-600 animate-spin" />
                </div>
              ) : hostelList.length === 0 ? (
                <div className="bg-white rounded-xl border border-teal-100 p-12 text-center">
                  <Building2 className="w-12 h-12 text-teal-200 mx-auto mb-3" />
                  <p className="text-teal-600 font-medium">No hostels yet</p>
                  <Link
                    to="/create-hostel"
                    className="text-teal-600 hover:text-teal-700 text-sm font-medium mt-2 inline-block"
                  >
                    Create your first hostel →
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {hostelList.map((hostel) => (
                    <div key={hostel._id} className="bg-white rounded-xl border border-teal-100 overflow-hidden shadow-sm">
                      <div className="flex flex-col sm:flex-row items-start gap-4 p-4">
                        <div className="w-full sm:w-48 h-32 bg-teal-100 rounded-lg flex-shrink-0 overflow-hidden">
                          {hostel.images?.[0] ? (
                            <img
                              src={hostel.images[0]}
                              alt={hostel.name}
                              className="w-full h-full object-cover"
                              crossOrigin="anonymous"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Building2 className="w-8 h-8 text-teal-300" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-lg font-bold text-teal-900 truncate">{hostel.name}</h3>
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${
                              hostel.approved
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}>
                              {hostel.approved ? 'Approved' : 'Pending'}
                            </span>
                          </div>
                          <p className="text-sm text-teal-500 mb-2 truncate">{hostel.address || hostel.city}</p>
                          <div className="flex flex-wrap gap-2 mb-3">
                            <span className="text-xs bg-teal-50 text-teal-600 px-2 py-0.5 rounded">
                              {hostel.genderPolicy || 'Mixed'}
                            </span>
                            <span className="text-xs bg-teal-50 text-teal-600 px-2 py-0.5 rounded">
                              PKR {hostel.minRent} - {hostel.maxRent || 'N/A'}
                            </span>
                          </div>
                          <div className="flex gap-2 flex-wrap">
                            <Link
                              to={`/edit-hostel/${hostel._id}`}
                              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-teal-700 border border-teal-200 rounded-lg hover:bg-teal-50 transition-colors"
                            >
                              <Pencil className="w-3 h-3" />
                              Edit
                            </Link>
                            <button
                              onClick={() => handleDeleteHostel(hostel._id)}
                              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-3 h-3" />
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Manage Rooms Tab */}
          {activeTab === 'rooms' && (
            <div className="space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-teal-500">Add and manage rooms for your hostels</p>
              </div>

              {hostelList.length === 0 ? (
                <div className="bg-white rounded-xl border border-teal-100 p-12 text-center">
                  <BedDouble className="w-12 h-12 text-teal-200 mx-auto mb-3" />
                  <p className="text-teal-600 font-medium">No hostels available</p>
                  <Link
                    to="/create-hostel"
                    className="text-teal-600 hover:text-teal-700 text-sm font-medium mt-2 inline-block"
                  >
                    Create a hostel first to add rooms →
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {hostelList.map((hostel) => (
                    <div key={hostel._id} className="bg-white rounded-xl border border-teal-100 p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="text-lg font-bold text-teal-900">{hostel.name}</h3>
                          <p className="text-sm text-teal-500">{hostel.address || hostel.city}</p>
                        </div>
                        <Link
                          to={`/rooms/${hostel._id}`}
                          className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                          Manage Rooms
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Booking Requests Tab */}
          {activeTab === 'bookings' && (
            <div className="space-y-4 animate-in fade-in">
              <p className="text-sm text-teal-500 mb-2">Manage all incoming booking requests</p>

              {errors.bookings && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                  <span className="text-sm text-red-700">{errors.bookings}</span>
                </div>
              )}

              {loading.bookings ? (
                <div className="flex items-center justify-center py-12">
                  <Loader className="w-8 h-8 text-teal-600 animate-spin" />
                </div>
              ) : bookingsList.length === 0 ? (
                <div className="bg-white rounded-xl border border-teal-100 p-12 text-center">
                  <CalendarCheck className="w-12 h-12 text-teal-200 mx-auto mb-3" />
                  <p className="text-teal-600 font-medium">No booking requests yet</p>
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-teal-100 overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-teal-50/50">
                          <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Student</th>
                          <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Hostel</th>
                          <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Check-in</th>
                          <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Status</th>
                          <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-teal-50">
                        {bookingsList.map((booking) => (
                          <tr key={booking._id} className="hover:bg-teal-50/30 transition-colors">
                            <td className="px-6 py-3.5 text-sm font-medium text-teal-800">{booking.student?.name || 'N/A'}</td>
                            <td className="px-6 py-3.5 text-sm text-teal-600">{booking.hostel?.name || 'N/A'}</td>
                            <td className="px-6 py-3.5 text-sm text-teal-600">
                              {booking.checkInDate ? new Date(booking.checkInDate).toLocaleDateString() : 'N/A'}
                            </td>
                            <td className="px-6 py-3.5">
                              <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                                booking.status === 'pending'
                                  ? 'bg-amber-50 text-amber-700'
                                  : booking.status === 'confirmed'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-red-50 text-red-600'
                              }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${
                                  booking.status === 'pending' ? 'bg-amber-500' : booking.status === 'confirmed' ? 'bg-emerald-500' : 'bg-red-500'
                                }`} />
                                {booking.status}
                              </span>
                            </td>
                            <td className="px-6 py-3.5">
                              {booking.status === 'pending' ? (
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => handleUpdateBookingStatus(booking._id, 'confirmed')}
                                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-emerald-700 bg-emerald-50 rounded hover:bg-emerald-100 transition-colors"
                                  >
                                    <CheckCircle2 className="w-3 h-3" />
                                    Approve
                                  </button>
                                  <button
                                    onClick={() => handleUpdateBookingStatus(booking._id, 'rejected')}
                                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-red-600 bg-red-50 rounded hover:bg-red-100 transition-colors"
                                  >
                                    <XCircle className="w-3 h-3" />
                                    Reject
                                  </button>
                                </div>
                              ) : (
                                <span className="text-xs text-teal-400">-</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Student Records Tab */}
          {activeTab === 'records' && (
            <div className="space-y-4 animate-in fade-in">
              <p className="text-sm text-teal-500 mb-2">Track student stay and rent payments</p>

              {errors.records && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                  <span className="text-sm text-red-700">{errors.records}</span>
                </div>
              )}

              {loading.records ? (
                <div className="flex items-center justify-center py-12">
                  <Loader className="w-8 h-8 text-teal-600 animate-spin" />
                </div>
              ) : recordsList.length === 0 ? (
                <div className="bg-white rounded-xl border border-teal-100 p-12 text-center">
                  <Users className="w-12 h-12 text-teal-200 mx-auto mb-3" />
                  <p className="text-teal-600 font-medium">No active student records</p>
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-teal-100 overflow-hidden shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-teal-50/50">
                          <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Student</th>
                          <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Room</th>
                          <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Check-in</th>
                          <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Rent Amount</th>
                          <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-teal-50">
                        {recordsList.map((record) => (
                          <tr key={record._id} className="hover:bg-teal-50/30 transition-colors">
                            <td className="px-6 py-3.5 text-sm font-medium text-teal-800">{record.student?.name || 'N/A'}</td>
                            <td className="px-6 py-3.5 text-sm text-teal-600">{record.room?.number || 'N/A'}</td>
                            <td className="px-6 py-3.5 text-sm text-teal-600">
                              {record.checkInDate ? new Date(record.checkInDate).toLocaleDateString() : 'N/A'}
                            </td>
                            <td className="px-6 py-3.5 text-sm font-medium text-teal-800">
                              PKR {record.rentAmount?.toLocaleString() || 0}
                            </td>
                            <td className="px-6 py-3.5">
                              <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                                record.status === 'active'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-red-50 text-red-600'
                              }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${
                                  record.status === 'active' ? 'bg-emerald-500' : 'bg-red-500'
                                }`} />
                                {record.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, color, onClick }) {
  const colors = {
    teal: 'bg-teal-50 text-teal-600 border-teal-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
  }

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl border ${colors[color]} p-4 cursor-${onClick ? 'pointer' : 'default'} hover:shadow-md transition-shadow ${onClick ? 'hover:shadow-lg' : ''}`}
    >
      <div className="flex items-start justify-between mb-2">
        <div className={`p-2 rounded-lg ${colors[color].replace('text-', 'bg-').replace('border-', '')}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <p className="text-sm text-gray-600 mb-1">{label}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  )
}

export default OwnerDashboard
