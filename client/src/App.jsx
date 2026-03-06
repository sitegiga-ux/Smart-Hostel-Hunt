import React from 'react'
import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/Home.jsx'
import FindHostelsPage from './pages/FindHostelsPage.jsx'
import HostelDetailPage from './pages/HostelDetailPage.jsx'
import RoomDetailsPage from './pages/RoomDetailsPage.jsx'
import OwnerDashboard from './pages/OwnerDashboard.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import VerifyEmailPage from './pages/VerifyEmailPage.jsx'
import CreateHostelPage from './pages/CreateHostelPage.jsx'
import RoomManagementPage from './pages/RoomManagementPage.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import BookingsPage from './pages/BookingsPage.jsx'
import { ProtectedRoute } from './components/ProtectedRoute.jsx'

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/find-hostels" element={<FindHostelsPage />} />
      <Route path="/hostel/:id" element={<HostelDetailPage />} />
      <Route path="/room/:roomId" element={<RoomDetailsPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />

      {/* Protected Routes - Student/Owner */}
      <Route 
        path="/bookings" 
        element={
          <ProtectedRoute requiredRole="student">
            <BookingsPage />
          </ProtectedRoute>
        } 
      />

      {/* Protected Routes - Owner */}
      <Route 
        path="/owner-dashboard" 
        element={
          <ProtectedRoute requiredRole="owner">
            <OwnerDashboard />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/create-hostel" 
        element={
          <ProtectedRoute requiredRole="owner">
            <CreateHostelPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/rooms/:hostelId" 
        element={
          <ProtectedRoute requiredRole="owner">
            <RoomManagementPage />
          </ProtectedRoute>
        } 
      />

      {/* Protected Routes - Admin */}
      <Route 
        path="/admin" 
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        } 
      />
    </Routes>
  )
}

export default App
