// server/models/Booking.js
import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  owner: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  hostel: {
    type: mongoose.Schema.ObjectId,
    ref: 'Hostel',
    required: true
  },
  // ✅ Added: Link to specific room
  room: {
    type: mongoose.Schema.ObjectId,
    ref: 'Room',
    required: true
  },
  // ❌ Removed: roomType (data duplication se bachne ke liye)
  
  checkInDate: {
    type: Date,
    required: true
  },
  // ✅ Added: Actual check-out date
  checkOutDate: {
    type: Date,
    required: true
  },
  durationMonths: {
    type: Number,
    required: true,
    min: 1,
    max: 12
  },
  notes: String,
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'cancelled'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'rejected'],
    default: 'pending'
  },
  cancellationReason: String
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  timestamps: true
});

// Performance indexes
bookingSchema.index({ student: 1, status: 1 });
bookingSchema.index({ owner: 1, status: 1 });
bookingSchema.index({ hostel: 1, room: 1 });

// Virtual populate payment
bookingSchema.virtual('payment', {
  ref: 'Payment',
  localField: '_id',
  foreignField: 'booking',
  justOne: true
});

export default mongoose.model('Booking', bookingSchema);