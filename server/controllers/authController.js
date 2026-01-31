// server/controllers/authController.js
import User from '../models/User.js';
import { generateToken } from '../utils/jwtHelper.js';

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

    if (role && !['student', 'owner'].includes(role)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid role. Use "student" or "owner"' 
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

    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: role || 'student',
      gender: role === 'student' ? gender : undefined,
      university: role === 'student' ? university : undefined,
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
      },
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

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid email or password' 
      });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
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