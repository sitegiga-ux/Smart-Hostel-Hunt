import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import { connectDB } from './config/db.js';

// Routes
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import hostelRoutes from './routes/hostelRoutes.js';
import roomRoutes from './routes/roomRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import studentRecordRoutes from './routes/studentRecordRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
// 👇 NEW: Added admin and verification routes
import adminUserRoutes from './routes/adminUserRoutes.js';
import verificationRoutes from './routes/verificationRoutes.js';

dotenv.config();
await connectDB();

const app = express();

// Security headers
app.use(cors({
  origin: process.env.FRONTEND_URL || '*', // Restrict in production
  credentials: true
}));

// Middlewares
app.use(express.json({ limit: '10mb' })); // Handle larger payloads (images)
app.use(morgan('dev'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/hostels', hostelRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/student-records', studentRecordRoutes);
app.use('/api/ai', aiRoutes);
// 👇 NEW: Added admin and verification routes
app.use('/api/admin/users', adminUserRoutes);
app.use('/api/verify', verificationRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Smart Hostel Hunt API running',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      hostels: '/api/hostels',
      rooms: '/api/rooms',
      bookings: '/api/bookings',
      payments: '/api/payments',
      reviews: '/api/reviews',
      studentRecords: '/api/student-records',
      ai: '/api/ai',
      // 👇 NEW: Added admin endpoints
      adminUsers: '/api/admin/users',
      verification: '/api/verify'
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    message: 'Route not found',
    path: req.originalUrl
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  
  // Handle validation errors (Mongoose)
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(val => val.message);
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: messages
    });
  }

  // Handle duplicate key errors (MongoDB)
  if (err.code === 11000) {
    return res.status(400).json({
      success: false,
      message: 'Duplicate field value entered'
    });
  }

  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => 
  console.log(`✅ Server running on port ${PORT} | Environment: ${process.env.NODE_ENV || 'development'}`)
);