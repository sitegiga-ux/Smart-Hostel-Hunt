import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Building2, Mail, ArrowRight } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

function VerifyEmailPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { verifyEmail, resendVerification, isLoading } = useAuth()
  
  const [email, setEmail] = useState(location.state?.email || '');
  const { user } = useAuth()
  const [verificationCode, setVerificationCode] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [resendLoading, setResendLoading] = useState(false)
  const [canResend, setCanResend] = useState(false)
  const [countdown, setCountdown] = useState(0)

  // if the user is already verified according to context, skip this page
  useEffect(() => {
    if (user?.isVerified) {
      setSuccess('Email already verified. Redirecting to login...')
      setTimeout(() => navigate('/login'), 2000)
    }
  }, [user, navigate]);

  // Countdown timer for resend
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    } else if (countdown === 0 && !canResend && success) {
      setCanResend(true)
    }
  }, [countdown, canResend, success])

  const handleVerify = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!email) {
      setError('Email is required to verify your account')
      return
    }

    if (!verificationCode) {
      setError('Please enter the verification code')
      return
    }

    // pass both values so backend can double‑check or log
    const result = await verifyEmail({ code: verificationCode, email })
    
    if (result.success) {
      setSuccess(result.message)
      setTimeout(() => {
        navigate('/login')
      }, 2000)
    } else if (result.error === 'Email already verified') {
      // if somehow server thinks we're already verified (maybe from old record)
      setSuccess('Your email is already verified. Redirecting to login...')
      setTimeout(() => {
        navigate('/login')
      }, 2000)
    } else {
      setError(result.error)
    }
  }

  const handleResend = async () => {
    if (!email) {
      setError('Email is required')
      return
    }

    setResendLoading(true)
    setError('')
    const result = await resendVerification(email)
    setResendLoading(false)

    if (result.success) {
      setSuccess('Verification email sent! Check your inbox.')
      setCanResend(false)
      setCountdown(60)
    } else if (result.error === 'Email already verified') {
      // if the backend says the account is already verified, let user know
      setSuccess('Your email is already verified. Please log in.')
      setTimeout(() => navigate('/login'), 2000)
    } else {
      setError(result.error)
    }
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
            One More Step
          </h2>
          <p className="text-teal-200 text-lg leading-relaxed max-w-md">
            We've sent a verification code to your email. Please check your inbox and enter the code to verify your account.
          </p>
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-teal-500 rounded-full flex items-center justify-center">
              <Mail className="w-6 h-6 text-white" />
            </div>
            <p className="text-sm text-teal-200">
              Verification code sent to<br/>
              <span className="text-white font-semibold break-all">{email || 'your email'}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Right Panel - Verification Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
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
            <h1 className="text-2xl font-bold text-teal-900 mb-2">Verify your email</h1>
            <p className="text-sm text-teal-500">
              We sent a verification code to your email address
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-600 text-sm px-4 py-3 rounded-lg mb-6">
              {success}
            </div>
          )}

          <form onSubmit={handleVerify} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-teal-700 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-teal-400" />
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 border border-teal-200 rounded-xl text-sm text-teal-800 placeholder-teal-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-teal-700 mb-1.5">Verification Code</label>
              <input
                type="text"
                placeholder="Enter the code from your email"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                className="w-full px-4 py-3 border border-teal-200 rounded-xl text-sm text-teal-800 placeholder-teal-300 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white transition-all tracking-widest text-center"
              />
              <p className="text-xs text-teal-500 mt-2">
                Check your email inbox (and spam folder) for the verification code
              </p>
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
                  Verify Email
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 p-4 bg-teal-50 rounded-lg border border-teal-100">
            <p className="text-sm text-teal-600 mb-3">Didn't receive the code?</p>
            <button
              onClick={handleResend}
              disabled={!canResend && countdown > 0 || resendLoading}
              className="w-full py-2.5 bg-white border border-teal-200 text-teal-600 text-sm font-semibold rounded-lg hover:bg-teal-50 disabled:bg-teal-50 disabled:text-teal-400 transition-colors"
            >
              {resendLoading ? (
                <span>Sending...</span>
              ) : countdown > 0 ? (
                <span>Resend in {countdown}s</span>
              ) : (
                <span>Resend Verification Code</span>
              )}
            </button>
          </div>

          <p className="text-xs text-teal-500 mt-6 text-center">
            Already verified?{' '}
            <Link to="/login" className="text-teal-600 font-semibold hover:text-teal-700 transition-colors">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default VerifyEmailPage
