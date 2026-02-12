// server/models/Room.js
import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
  {
    hostel: {
      type: mongoose.Schema.ObjectId,
      ref: 'Hostel',
      required: true,
    },
    roomNumber: {
      type: String,
      required: true,
    },
    roomType: {
      type: String,
      enum: ['private', 'shared'],
      default: 'shared',
    },
    capacity: {
      type: Number,
      required: true,
      min: 1,
      max: 8,
    },
    currentOccupancy: {
      type: Number,
      default: 0,
      min: 0,
    },
    monthlyRent: {
      type: Number,
      required: true,
      min: 1,
    },
    facilities: [
      {
        type: String,
        enum: ['wifi', 'ac', 'geyser', 'tv', 'fridge', 'balcony', 'laundry', 'security']
      },
    ],
    images: [
      {
        type: String, // Cloudinary URLs
      },
    ],
    status: {
      type: String,
      enum: ['available', 'occupied', 'maintenance'],
      default: 'available',
    },
    images: [{
      type: String,
      default: []
    }]
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual: Available Seats (capacity - currentOccupancy)
roomSchema.virtual('availableSeats').get(function() {
  return this.capacity - this.currentOccupancy;
});

// Virtual: Reviews for this room
roomSchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'room'
});

// Virtual: Owner (through hostel relationship)
roomSchema.virtual('owner', {
  ref: 'User',
  localField: 'hostel',
  foreignField: '_id',
  justOne: true,
  options: { select: 'name email phone' }
});

const Room = mongoose.model('Room', roomSchema);
export default Room;