import jwt from 'jsonwebtoken';
import User  from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;

  // Check Authorization header first (for API testing tools like Postman)
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
    console.log('✅ Token from Authorization header:', token.substring(0, 20) + '...');
  }
  
  // Otherwise check cookies (primary for browsers)
  if (!token && req.cookies.token) {
    token = req.cookies.token;
    console.log('✅ Token from cookie:', token.substring(0, 20) + '...');
  }

  if (!token) {
    console.warn('⚠️ No token found in Authorization header or cookies');
    console.warn('Headers:', Object.keys(req.headers));
    console.warn('Cookies:', Object.keys(req.cookies));
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    req.user = user;
    next();
  } catch (err) {
    console.error('Auth middleware error:', err);
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

// Role-based access (Admin/Owner/Student) [file:102]
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ message: `Role '${req.user.role}' is not allowed` });
    }
    next();
  };
};
