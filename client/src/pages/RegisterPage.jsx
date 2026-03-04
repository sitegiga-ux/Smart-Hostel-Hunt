import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Building2, Mail, Lock, Eye, EyeOff, ArrowRight, User, Phone, GraduationCap } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

function RegisterPage() {
  const navigate = useNavigate()
  const { register, isLoading } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [role, setRole] = useState('student')
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    university: '',
    gender: 'male',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!formData.name || !formData.email || !formData.phone || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all required fields.')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

<<<<<<< HEAD
    setLoading(true)
    setTimeout(() => {
      // Simulate successful registration - store mock user data
      const mockUser = {
        name: formData.fullName,
        email: formData.email,
        role: role === 'owner' ? 'hostelOwner' : 'student',
      }
      localStorage.setItem('user', JSON.stringify(mockUser))
      setLoading(false)
      navigate(role === 'owner' ? '/owner-dashboard' : '/')
    }, 1200)
=======
    if (role === 'student' && !formData.university) {
      setError('Please select your university.')
      return
    }

    // Prepare payload for API
    const payload = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      role,
    }

    if (role === 'student') {
      payload.university = formData.university
      payload.gender = formData.gender
    }

    const result = await register(payload)

    if (result.success) {
      // Show success and redirect to verify email page
      navigate('/verify-email', { state: { email: formData.email } })
    } else {
      setError(result.error)
    }
>>>>>>> naeem-work
  }

  return (
    <div className="min-h-screen bg-teal-50/30 flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-teal-700 relative overflow-hidden flex-col justify-between p-12">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 20% 30%, rgba(255,255,255,0.2) 0%, transparent 50%),
                              radial-gradient(circle at 80% 70%, rgba(255,255,255,0.15) 0%, transparent 50%)`
          }} />
        </div>

        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-2.5 mb-16">
            <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">Smart Hostel Hunt</span>
          </Link>

          <h2 className="text-4xl font-extrabold text-white leading-tight mb-4">
            Join Smart Hostel Hunt
          </h2>
          <p className="text-teal-200 text-lg leading-relaxed max-w-md">
            Create your account to find the perfect hostel near your university or list your hostel for students.
          </p>
        </div>

        <div className="relative z-10 space-y-4">
          <div className="flex items-start gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4">
            <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">For Students</h4>
              <p className="text-xs text-teal-200 mt-0.5">Browse verified hostels, read AI-powered reviews, and book with confidence.</p>
            </div>
          </div>
          <div className="flex items-start gap-3 bg-white/10 backdrop-blur-sm rounded-xl p-4">
            <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
              <Building2 className="w-4 h-4 text-white" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">For Hostel Owners</h4>
              <p className="text-xs text-teal-200 mt-0.5">List your hostel, manage bookings, and track rent payments all in one place.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Register Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 overflow-y-auto">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-10">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 bg-teal-600 rounded-lg flex items-center justify-center">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-teal-800">Smart Hostel Hunt</span>
            </Link>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-teal-900 mb-2">Create your account</h1>
            <p className="text-sm text-teal-500">
              Already have an account?{' '}
              <Link to="/login" className="text-teal-600 font-semibold hover:text-teal-700 transition-colors">
                Sign in
              </Link>
            </p>
          </div>

          {/* Role Selector */}
          <div className="bg-teal-50 rounded-xl p-1 flex mb-6">
            <button
              type="button"
              onClick={() => setRole('student')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${
                role === 'student'
                  ? 'bg-white text-teal-700 shadow-sm'
                  : 'text-teal-500 hover:text-teal-700'
              }`}
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => setRole('owner')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${
                role === 'owner'
                  ? 'bg-white text-teal-700 shadow-sm'
                  : 'text-teal-500 hover:text-teal-700'
              }`}
            >
              Hostel Owner
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-teal-700 mb-1.5">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-teal-400" />
                <input
                  type="text"
                  placeholder="Muhammad Ahmed"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full pl-11 pr-4 py-3 border border-teal-200 rounded-xl text-sm text-teal-800 placeholder-teal-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-teal-700 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-teal-400" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-11 pr-4 py-3 border border-teal-200 rounded-xl text-sm text-teal-800 placeholder-teal-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-teal-700 mb-1.5">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-teal-400" />
                <input
                  type="tel"
                  placeholder="0300-1234567"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full pl-11 pr-4 py-3 border border-teal-200 rounded-xl text-sm text-teal-800 placeholder-teal-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white transition-all"
                />
              </div>
            </div>

            {role === 'student' && (
              <div>
                <label className="block text-sm font-medium text-teal-700 mb-1.5">University</label>
                <div className="relative">
                  <GraduationCap className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-teal-400" />
                  <select
                    value={formData.university}
                    onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                    className="w-full pl-11 pr-4 py-3 border border-teal-200 rounded-xl text-sm text-teal-800 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                  >
                    <option value="">Select your university</option>
                    <option value="University of Education, Township">University of Education, Township</option>
                    <option value="UET Lahore">UET Lahore</option>
                    <option value="University of Punjab">University of Punjab</option>
                    <option value="FAST-NUCES">FAST-NUCES</option>
                    <option value="Kinnaird College">Kinnaird College</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-teal-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-teal-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Min. 6 characters"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-11 pr-12 py-3 border border-teal-200 rounded-xl text-sm text-teal-800 placeholder-teal-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-0.5 text-teal-400 hover:text-teal-600 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-teal-700 mb-1.5">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-teal-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="w-full pl-11 pr-4 py-3 border border-teal-200 rounded-xl text-sm text-teal-800 placeholder-teal-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white transition-all"
                />
              </div>
            </div>

            <div className="flex items-start gap-2 pt-1">
              <input type="checkbox" id="terms" className="w-4 h-4 rounded border-teal-300 text-teal-600 focus:ring-teal-500 mt-0.5" />
              <label htmlFor="terms" className="text-xs text-teal-500 leading-relaxed">
                I agree to the{' '}
                <button type="button" className="text-teal-600 font-medium hover:text-teal-700">Terms of Service</button>
                {' '}and{' '}
                <button type="button" className="text-teal-600 font-medium hover:text-teal-700">Privacy Policy</button>
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Create Account
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-teal-100" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-teal-50/30 px-4 text-xs text-teal-400">or sign up with</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button className="flex items-center justify-center gap-2 px-4 py-2.5 border border-teal-200 rounded-xl text-sm font-medium text-teal-700 hover:bg-teal-50 transition-colors">
                <svg className="w-4 h-4" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                Google
              </button>
              <button className="flex items-center justify-center gap-2 px-4 py-2.5 border border-teal-200 rounded-xl text-sm font-medium text-teal-700 hover:bg-teal-50 transition-colors">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                Facebook
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage
