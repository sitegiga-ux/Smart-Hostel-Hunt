// server/models/Payment.js
import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  booking: {
    type: mongoose.Schema.ObjectId,
    ref: 'Booking',
    required: true
  },
  ownerAccount: {
    jazzcash: String,
    easypaisa: String,
    bank: String
  },
  paymentMethod: {
    type: String,
    enum: ['jazzcash', 'easypaisa', 'bank'], // 👈 "cash" removed
    required: true
  },
  paymentProofUrl: {
    type: String,
    required: true // 👈 Proof mandatory for all methods
  },
  amount: {
    type: Number,
    required: true,
    min: 1
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'rejected'],
    default: 'pending'
  },
  rejectionReason: String
}, {
  timestamps: true // 👈 Auto createdAt & updatedAt
});

export default mongoose.model('Payment', paymentSchema);