import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Building2, LayoutDashboard, Home, CalendarCheck, Users,
  BedDouble, UserCheck, Clock, ChevronLeft, Menu, LogOut,
  CheckCircle2, XCircle, Eye, Pencil
} from 'lucide-react'
import { ownerStudentRecords, ownerBookingRequests } from '../data/mockData.js'

function OwnerDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [records, setRecords] = useState(ownerStudentRecords)
  const [bookings, setBookings] = useState(ownerBookingRequests)

  const stats = {
    totalBeds: 20,
    occupiedBeds: records.filter(r => r.status === 'Active').length,
    pendingPayments: records.filter(r => r.rentStatus === 'Pending' && r.status === 'Active').length,
    pendingBookings: bookings.filter(b => b.status === 'Pending').length,
  }

  const toggleRentStatus = (id) => {
    setRecords(records.map(r =>
      r.id === id
        ? { ...r, rentStatus: r.rentStatus === 'Paid' ? 'Pending' : 'Paid' }
        : r
    ))
  }

  const handleBookingAction = (id, action) => {
    setBookings(bookings.map(b =>
      b.id === id ? { ...b, status: action } : b
    ))
  }

  const sidebarLinks = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'hostels', label: 'My Hostels', icon: Home },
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

        <div className="p-3 border-t border-teal-100">
          <Link
            to="/"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-teal-500 hover:bg-teal-50 hover:text-teal-700 transition-colors"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {sidebarOpen && <span>Back to Site</span>}
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top Bar */}
        <header className="bg-white border-b border-teal-100 h-16 flex items-center px-4 lg:px-8 sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 text-teal-600 hover:bg-teal-50 rounded-lg mr-4"
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? <ChevronLeft className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div>
            <h2 className="text-lg font-bold text-teal-900 capitalize">{activeTab === 'records' ? 'Student Records' : activeTab}</h2>
            <p className="text-xs text-teal-400">Al-Noor Boys Hostel</p>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center">
              <span className="text-xs font-bold text-teal-700">MN</span>
            </div>
          </div>
        </header>

        <main className={`flex-1 p-4 lg:p-8 ${sidebarOpen ? '' : ''}`}>
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  icon={BedDouble}
                  label="Total Beds"
                  value={stats.totalBeds}
                  color="teal"
                />
                <StatCard
                  icon={UserCheck}
                  label="Occupied Beds"
                  value={stats.occupiedBeds}
                  color="emerald"
                />
                <StatCard
                  icon={Clock}
                  label="Pending Payments"
                  value={stats.pendingPayments}
                  color="amber"
                />
                <StatCard
                  icon={CalendarCheck}
                  label="Pending Bookings"
                  value={stats.pendingBookings}
                  color="blue"
                />
              </div>

              {/* Quick Overview Table */}
              <div className="bg-white rounded-xl border border-teal-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-teal-100">
                  <h3 className="text-base font-bold text-teal-900">Recent Student Records</h3>
                  <p className="text-xs text-teal-400 mt-0.5">Active students in your hostel</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-teal-50/50">
                        <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Student</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Room</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Status</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Rent ({records[0]?.month})</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-teal-50">
                      {records.filter(r => r.status === 'Active').slice(0, 5).map((record) => (
                        <tr key={record.id} className="hover:bg-teal-50/30 transition-colors">
                          <td className="px-6 py-3.5 text-sm font-medium text-teal-800">{record.name}</td>
                          <td className="px-6 py-3.5 text-sm text-teal-600">{record.room}</td>
                          <td className="px-6 py-3.5">
                            <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-xs font-semibold px-2 py-0.5 rounded-full">
                              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                              Active
                            </span>
                          </td>
                          <td className="px-6 py-3.5">
                            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                              record.rentStatus === 'Paid'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-red-50 text-red-600'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${record.rentStatus === 'Paid' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                              {record.rentStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* My Hostels Tab */}
          {activeTab === 'hostels' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-teal-500">Your hostel listings</p>
                <button className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg transition-colors">
                  + Add Hostel
                </button>
              </div>

              <div className="bg-white rounded-xl border border-teal-100 p-6">
                <div className="flex flex-col sm:flex-row items-start gap-4">
                  <img
                    src="https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=300&h=200&fit=crop"
                    alt="Al-Noor Boys Hostel"
                    className="w-full sm:w-48 h-32 object-cover rounded-lg"
                    crossOrigin="anonymous"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-bold text-teal-900">Al-Noor Boys Hostel</h3>
                      <span className="bg-emerald-50 text-emerald-700 text-xs font-semibold px-2 py-0.5 rounded-full">Approved</span>
                    </div>
                    <p className="text-sm text-teal-500 mb-2">45-B, Township Sector C2, Lahore</p>
                    <div className="flex flex-wrap gap-2 mb-3">
                      <span className="text-xs bg-teal-50 text-teal-600 px-2 py-0.5 rounded">20 Beds</span>
                      <span className="text-xs bg-teal-50 text-teal-600 px-2 py-0.5 rounded">PKR 10,000 - 15,000</span>
                      <span className="text-xs bg-teal-50 text-teal-600 px-2 py-0.5 rounded">Boys</span>
                    </div>
                    <div className="flex gap-2">
                      <button className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-teal-700 border border-teal-200 rounded-lg hover:bg-teal-50 transition-colors">
                        <Pencil className="w-3 h-3" />
                        Edit
                      </button>
                      <button className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-teal-700 border border-teal-200 rounded-lg hover:bg-teal-50 transition-colors">
                        <Eye className="w-3 h-3" />
                        View
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Booking Requests Tab */}
          {activeTab === 'bookings' && (
            <div className="space-y-4">
              <p className="text-sm text-teal-500 mb-2">Manage incoming booking requests</p>

              <div className="bg-white rounded-xl border border-teal-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-teal-50/50">
                        <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Student</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Room Type</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Check-in</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Requested</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Status</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-teal-50">
                      {bookings.map((booking) => (
                        <tr key={booking.id} className="hover:bg-teal-50/30 transition-colors">
                          <td className="px-6 py-3.5 text-sm font-medium text-teal-800">{booking.studentName}</td>
                          <td className="px-6 py-3.5 text-sm text-teal-600">{booking.roomType}</td>
                          <td className="px-6 py-3.5 text-sm text-teal-600">{booking.checkIn}</td>
                          <td className="px-6 py-3.5 text-sm text-teal-500">{booking.date}</td>
                          <td className="px-6 py-3.5">
                            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                              booking.status === 'Pending'
                                ? 'bg-amber-50 text-amber-700'
                                : booking.status === 'Approved'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-red-50 text-red-600'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                booking.status === 'Pending' ? 'bg-amber-500' : booking.status === 'Approved' ? 'bg-emerald-500' : 'bg-red-500'
                              }`} />
                              {booking.status}
                            </span>
                          </td>
                          <td className="px-6 py-3.5">
                            {booking.status === 'Pending' ? (
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleBookingAction(booking.id, 'Approved')}
                                  className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors"
                                >
                                  <CheckCircle2 className="w-3 h-3" />
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleBookingAction(booking.id, 'Rejected')}
                                  className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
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
            </div>
          )}

          {/* Student Records Tab */}
          {activeTab === 'records' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-teal-500">Monthly Rent Tracker - manage student stay and rent records</p>
              </div>

              <div className="bg-white rounded-xl border border-teal-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-teal-100 flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-teal-900">Monthly Rent Tracker</h3>
                    <p className="text-xs text-teal-400 mt-0.5">Track and update rent status for each student</p>
                  </div>
                  <span className="text-xs font-semibold text-teal-600 bg-teal-50 px-3 py-1 rounded-full">
                    {records[0]?.month}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-teal-50/50">
                        <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Student Name</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Room</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Check-in</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Residency</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Amount</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Rent Status</th>
                        <th className="text-left px-6 py-3 text-xs font-semibold text-teal-600 uppercase tracking-wider">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-teal-50">
                      {records.map((record) => (
                        <tr key={record.id} className="hover:bg-teal-50/30 transition-colors">
                          <td className="px-6 py-3.5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center shrink-0">
                                <span className="text-xs font-bold text-teal-700">
                                  {record.name.split(' ').map(n => n[0]).join('')}
                                </span>
                              </div>
                              <span className="text-sm font-medium text-teal-800">{record.name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-3.5 text-sm text-teal-600">{record.room} / {record.bed}</td>
                          <td className="px-6 py-3.5 text-sm text-teal-600">{record.checkIn}</td>
                          <td className="px-6 py-3.5">
                            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                              record.status === 'Active'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-gray-100 text-gray-500'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${record.status === 'Active' ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                              {record.status}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-sm font-medium text-teal-700">
                            PKR {record.rentAmount.toLocaleString()}
                          </td>
                          <td className="px-6 py-3.5">
                            <button
                              onClick={() => record.status === 'Active' && toggleRentStatus(record.id)}
                              disabled={record.status !== 'Active'}
                              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                record.status !== 'Active'
                                  ? 'bg-gray-200 cursor-not-allowed'
                                  : record.rentStatus === 'Paid'
                                  ? 'bg-emerald-500'
                                  : 'bg-red-400'
                              }`}
                            >
                              <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm ${
                                  record.rentStatus === 'Paid' ? 'translate-x-6' : 'translate-x-1'
                                }`}
                              />
                            </button>
                            <span className={`ml-2 text-xs font-semibold ${
                              record.rentStatus === 'Paid' ? 'text-emerald-600' : 'text-red-500'
                            }`}>
                              {record.rentStatus}
                            </span>
                          </td>
                          <td className="px-6 py-3.5">
                            <button className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-teal-700 border border-teal-200 rounded-lg hover:bg-teal-50 transition-colors">
                              <Pencil className="w-3 h-3" />
                              Update Record
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, color }) {
  const colorMap = {
    teal: { bg: 'bg-teal-50', icon: 'bg-teal-100 text-teal-600', text: 'text-teal-700' },
    emerald: { bg: 'bg-emerald-50', icon: 'bg-emerald-100 text-emerald-600', text: 'text-emerald-700' },
    amber: { bg: 'bg-amber-50', icon: 'bg-amber-100 text-amber-600', text: 'text-amber-700' },
    blue: { bg: 'bg-blue-50', icon: 'bg-blue-100 text-blue-600', text: 'text-blue-700' },
  }
  const c = colorMap[color] || colorMap.teal

  return (
    <div className={`${c.bg} rounded-xl p-5 border border-${color}-100`}>
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 ${c.icon} rounded-lg flex items-center justify-center`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs font-medium text-teal-500">{label}</p>
          <p className={`text-2xl font-bold ${c.text}`}>{value}</p>
        </div>
      </div>
    </div>
  )
}

export default OwnerDashboard
