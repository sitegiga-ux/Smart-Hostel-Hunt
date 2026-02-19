import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, Building2, Search } from 'lucide-react'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  const isActive = (path) => location.pathname === path

  return (
    <header className="bg-white border-b border-teal-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 bg-teal-600 rounded-lg flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-teal-800">
              Smart Hostel Hunt
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link
              to="/"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive('/') ? 'bg-teal-50 text-teal-700' : 'text-teal-600 hover:bg-teal-50'
              }`}
            >
              Home
            </Link>
            <Link
              to="/find-hostels"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                isActive('/find-hostels') ? 'bg-teal-50 text-teal-700' : 'text-teal-600 hover:bg-teal-50'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              Find Hostels
            </Link>
            <Link
              to="/owner-dashboard"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive('/owner-dashboard') ? 'bg-teal-50 text-teal-700' : 'text-teal-600 hover:bg-teal-50'
              }`}
            >
              Owner Dashboard
            </Link>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/login"
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                isActive('/login') ? 'bg-teal-50 text-teal-700' : 'text-teal-700 hover:bg-teal-50'
              }`}
            >
              Login
            </Link>
            <Link
              to="/register"
              className="px-5 py-2 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors"
            >
              Register
            </Link>
          </div>

          <button
            className="md:hidden p-2 text-teal-700"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-white border-t border-teal-100 px-4 py-4">
          <nav className="flex flex-col gap-2">
            <Link
              to="/"
              className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive('/') ? 'bg-teal-50 text-teal-700' : 'text-teal-700 hover:bg-teal-50'
              }`}
              onClick={() => setMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              to="/find-hostels"
              className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive('/find-hostels') ? 'bg-teal-50 text-teal-700' : 'text-teal-700 hover:bg-teal-50'
              }`}
              onClick={() => setMenuOpen(false)}
            >
              Find Hostels
            </Link>
            <Link
              to="/owner-dashboard"
              className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive('/owner-dashboard') ? 'bg-teal-50 text-teal-700' : 'text-teal-700 hover:bg-teal-50'
              }`}
              onClick={() => setMenuOpen(false)}
            >
              Owner Dashboard
            </Link>
            <hr className="border-teal-100 my-2" />
            <Link
              to="/login"
              className="px-4 py-2.5 text-sm font-medium text-teal-700 hover:bg-teal-50 rounded-lg"
              onClick={() => setMenuOpen(false)}
            >
              Login
            </Link>
            <Link
              to="/register"
              className="px-4 py-2.5 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg text-center"
              onClick={() => setMenuOpen(false)}
            >
              Register
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}

export default Navbar
