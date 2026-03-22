import mongoose from 'mongoose';

const hostelSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    availableSeats: {
      type: Number,
      required: true,
      default: 0,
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
      default: 'pending',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    
    images: [{
      type: String, 
      default: []
    }],
    verified: {
      type: Boolean,
      default: false
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    reviews: {
      type: Number,
      default: 0
    },
    aiSummary: {
      type: String,
      default: ''
    },
    roomTypes: [{
      type: String,
      enum: ['private', 'shared', 'deluxe'],
      default: 'shared'
    }],
    rules: [{
      type: String
    }],
    university: {
      type: String,
      trim: true
    },
    distance: {
      type: String,
      trim: true
    },
    occupancy: {
      type: Number,
      default: 0
    },
    ownerPhone: {
      type: String,
      trim: true
    }
  },
  { timestamps: true }
);

// Ensure status is always lowercase
hostelSchema.pre('save', function(next) {
  if (this.status) {
    this.status = this.status.toLowerCase();
  }
  next();
});

const Hostel = mongoose.model('Hostel', hostelSchema);
export default Hostel;
