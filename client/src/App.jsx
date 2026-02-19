import React from 'react'
import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/Home.jsx'
import FindHostelsPage from './pages/FindHostelsPage.jsx'
import HostelDetailPage from './pages/HostelDetailPage.jsx'
import OwnerDashboard from './pages/OwnerDashboard.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'

function App() {
  return (
    <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/find-hostels" element={<FindHostelsPage />} />
        <Route path="/hostel/:id" element={<HostelDetailPage />} />
        <Route path="/owner-dashboard" element={<OwnerDashboard />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Routes>
  )
}

export default App
