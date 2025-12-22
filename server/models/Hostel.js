import mongoose from 'mongoose';

const hostelSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,             // jis owner ne hostel add kia
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
    },
    minRent: {
      type: Number,
      required: true,
    },
    maxRent: {
      type: Number,
      required: true,
    },
    genderPolicy: {
      type: String,
      enum: ['male', 'female', 'both'],
      default: 'both',
    },
    facilities: [
      {
        type: String, // e.g. "wifi", "laundry", "mess", "parking"
      },
    ],
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',         // owner create karega to pehle pending
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Hostel = mongoose.model('Hostel', hostelSchema);
export default Hostel;
