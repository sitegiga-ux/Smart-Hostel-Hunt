// server/models/StudentRecord.js
import mongoose from 'mongoose';

const studentRecordSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
    },
    booking: {
      type: mongoose.Schema.ObjectId,
      ref: 'Booking',
      required: true,
    },
    hostel: {
      type: mongoose.Schema.ObjectId,
      ref: 'Hostel',
      required: true,
    },
    room: {
      type: mongoose.Schema.ObjectId,
      ref: 'Room',
    },
    checkInDate: {
      type: Date,
      required: true,
    },
    checkOutDate: {
      type: Date,
    },
    rentAmount: {
      type: Number,
      required: true,
    },
    rentStatus: {
      type: String,
      enum: ['pending', 'paid', 'partial', 'overdue'],
      default: 'pending',
    },
    lastPaymentDate: {
      type: Date,
    },
    daysRemaining: {
      type: Number,
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'cancelled'],
      default: 'active',
    },
    notes: String,
  },
  { timestamps: true }
);

const StudentRecord = mongoose.model('StudentRecord', studentRecordSchema);
export default StudentRecord;
