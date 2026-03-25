import React from 'react'
import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/Home.jsx'
import FindHostelsPage from './pages/FindHostelsPage.jsx'
import HostelDetailPage from './pages/HostelDetailPage.jsx'
import OwnerDashboard from './pages/OwnerDashboard.jsx'
import ManageRoomsPage from './pages/ManageRoomsPage.jsx'
import LoginPage from './pages/LoginPage.jsx'

import RegisterPage from './pages/RegisterPage.jsx'
import VerifyEmailPage from './pages/VerifyEmailPage.jsx'
import CreateHostelPage from './pages/CreateHostelPage.jsx'
import EditHostelPage from './pages/EditHostelPage.jsx'
import OwnerPaymentSettingsPage from './pages/OwnerPaymentSettingsPage.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import BookingsPage from './pages/BookingsPage.jsx'
import BookingDetailPage from './pages/BookingDetailPage.jsx'
import PaymentPage from './pages/PaymentPage.jsx'
import OwnerBookingsPage from './pages/OwnerBookingsPage.jsx'
import { ProtectedRoute } from './components/ProtectedRoute.jsx'

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/find-hostels" element={<FindHostelsPage />} />
      <Route path="/hostel/:id" element={<HostelDetailPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />

      {/* Protected Routes - Student */}
      <Route 
        path="/bookings" 
        element={
          <ProtectedRoute requiredRole="student">
            <BookingsPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/booking/:bookingId" 
        element={
          <ProtectedRoute requiredRole="student">
            <BookingDetailPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/payment" 
        element={
          <ProtectedRoute requiredRole="student">
            <PaymentPage />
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
        path="/manage-rooms/:hostelId" 
        element={
          <ProtectedRoute requiredRole="owner">
            <ManageRoomsPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/owner-bookings" 
        element={
          <ProtectedRoute requiredRole="owner">
            <OwnerBookingsPage />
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
        path="/edit-hostel/:id" 
        element={
          <ProtectedRoute requiredRole="owner">
            <EditHostelPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/payment-settings" 
        element={
          <ProtectedRoute requiredRole="owner">
            <OwnerPaymentSettingsPage />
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


