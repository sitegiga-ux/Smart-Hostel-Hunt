// server/controllers/authController.js
import User from '../models/User.js';
import { generateToken, setTokenCookie, clearTokenCookie } from '../utils/jwtHelper.js';
import crypto from 'crypto';
import { sendVerificationEmail } from '../utils/email.js';

// POST /api/auth/register
export const register = async (req, res) => {
  try {
    const { name, email, password, phone, role, gender, university } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({ 
        success: false, 
        message: 'Name, email, password, and phone are required' 
      });
    }

    if (role && !['student', 'owner', 'admin'].includes(role)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid role. Use "student", "owner", or "admin"' 
      });
    }

    if (role === 'student' && !university) {
      return res.status(400).json({ 
        success: false, 
        message: 'University is required for students' 
      });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ 
        success: false, 
        message: 'User already exists with this email' 
      });
    }

    // create user but do **not** mark verified yet
    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: role || 'student',
      gender: role === 'student' ? gender : undefined,
      university: role === 'student' ? university : undefined,

      isVerified: false, // 👈 Explicitly set

      // isVerified defaults to false in schema
      isVerified: false

    });

    // generate a verification code & save on user
    const verificationCode = user.generateVerificationCode();
    await user.save({ validateBeforeSave: false });

    // try sending the actual email; failure shouldn't block registration
    try {
      await sendVerificationEmail(user.email, verificationCode);
    } catch (mailErr) {
      console.error('Failed to send verification email:', mailErr);
    }

    // still issue auth token so front‑end can redirect to verification page
    const token = generateToken(user._id);
    setTokenCookie(res, token);

    res.status(201).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
      },
      message: 'Registration successful! Please check your email to verify your account.'
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during registration' 
    });
  }
};

// POST /api/auth/login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email and password required' 
      });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid email or password' 
      });
    }

    // 👇 NEW: Check if email is verified
    if (!user.isVerified) {
      return res.status(401).json({ 
        success: false, 
        message: 'Please verify your email address before logging in' 
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid email or password' 
      });
    }

    const token = generateToken(user._id);
    setTokenCookie(res, token);

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during login' 
    });
  }
};

// GET /api/auth/me
export const getMe = async (req, res) => {
  const { _id, name, email, role, isVerified, university, gender } = req.user;

  res.json({
    success: true,
    user: {
      id: _id,
      name,
      email,
      role,
      isVerified,
      ...(role === 'student' && { university, gender })
    },
  });
};

// 👇 NEW: Verify email endpoint
export const verifyEmail = async (req, res) => {
  try {
    // debug log to inspect incoming payload
    console.log('verifyEmail payload:', req.body);

    const { code, email } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: 'Verification code is required'
      });
    }

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    // Find user with matching email and valid code
    const user = await User.findOne({
      email,
      verificationCode: code,
      verificationCodeExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification code'
      });
    }

    user.isVerified = true;
    user.verificationCode = undefined;
    user.verificationCodeExpires = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Email verified successfully! Your account is now active.'
    });
  } catch (err) {
    console.error('Email verification error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during email verification' 
    });
  }
};

// 👇 NEW: Resend verification email endpoint
export const resendVerificationEmail = async (req, res) => {
  try {
    // log body to help debug incorrect payloads
    console.log('resendVerification payload:', req.body);

    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email already verified'
      });
    }

    const verificationCode = user.generateVerificationCode();
    await user.save({ validateBeforeSave: false });

    // Send the verification email
    try {
      await sendVerificationEmail(user.email, verificationCode);
    } catch (mailErr) {
      console.error('Failed to send verification email:', mailErr);
      return res.status(500).json({
        success: false,
        message: 'Failed to send verification email'
      });
    }

    res.json({
      success: true,
      message: 'Verification email resent successfully! Please check your inbox.'
    });
  } catch (err) {
    console.error('Resend verification email error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while resending verification email' 
    });
  }
};

// 👇 NEW: Logout endpoint
export const logout = async (req, res) => {
  try {
    clearTokenCookie(res);
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (err) {
    console.error('Logout error:', err);
    res.status(500).json({
      success: false,
      message: 'Server error during logout'
    });
  }
};