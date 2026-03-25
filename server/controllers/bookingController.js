// server/controllers/bookingController.js
import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';
import Hostel from '../models/Hostel.js';
import Room from '../models/Room.js';        // ✅ ADDED
import User from '../models/User.js';
import mongoose from 'mongoose';            // ✅ ADDED
import cloudinary from 'cloudinary';
import { Readable } from 'stream';

// Configure Cloudinary
cloudinary.v2.config({
  cloud_name: 'dtd9y5or2',
  api_key: '862417879494859',
  api_secret: 'hiPud6igN3iBPiXcEPbT41YBobE'
});

// POST /api/bookings → Student creates booking request (FIXED - Production Ready)
export const createBooking = async (req, res) => {
  try {
    const { hostelId, roomId, checkInDate, durationMonths, notes } = req.body;

    // ✅ VALIDATION: All required fields
    if (!hostelId || !roomId || !checkInDate || !durationMonths) {
      return res.status(400).json({ 
        success: false, 
        message: 'Hostel, room, check-in date and duration are required' 
      });
    }

    // ✅ VALIDATION: Duration check
    const duration = Number(durationMonths);
    if (isNaN(duration) || duration < 1 || duration > 12) {
      return res.status(400).json({ 
        success: false, 
        message: 'Duration must be between 1-12 months' 
      });
    }

    // ✅ ROOM AVAILABILITY CHECK (CRITICAL!)
    const room = await Room.findById(roomId).populate('hostel');
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    const hostel = room.hostel;
    if (!hostel || hostel.status !== 'approved' || !hostel.isActive) {
      return res.status(400).json({ 
        success: false, 
        message: 'Hostel not approved or inactive' 
      });
    }

    if (room.hostel._id.toString() !== hostelId) {
      return res.status(400).json({ success: false, message: 'Room not in specified hostel' });
    }

    if (room.status !== 'available' || room.availableSeats <= 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Room not available' 
      });
    }

    // ✅ ATOMIC TRANSACTION (Prevent race condition/double booking)
    const session = await mongoose.startSession();
    session.startTransaction();
    
    try {
      // Update room occupancy FIRST
      await Room.findByIdAndUpdate(
        roomId, 
        { $inc: { currentOccupancy: 1 } }, 
        { session }
      );

      // Calculate checkOutDate
      const checkOutDate = new Date(checkInDate);
      checkOutDate.setMonth(checkOutDate.getMonth() + duration);

      // Create booking
      const booking = await Booking.create([{
        student: req.user._id,
        owner: hostel.owner,
        hostel: hostelId,
        room: roomId,
        checkInDate: new Date(checkInDate),
        checkOutDate,
        durationMonths: duration,
        roomType: room.roomType,
        notes
      }], { session });

      await session.commitTransaction();
      session.endSession();

      res.status(201).json({ 
        success: true, 
        booking: booking[0],
        message: 'Booking created successfully'
      });

    } catch (transactionErr) {
      await session.abortTransaction();
      session.endSession();
      
      // Rollback occupancy if booking failed
      await Room.findByIdAndUpdate(roomId, { $inc: { currentOccupancy: -1 } });
      console.error('Transaction failed:', transactionErr);
      throw transactionErr;
    }

  } catch (err) {
    console.error('Create booking error:', err);
    res.status(500).json({ success: false, message: 'Server error while creating booking' });
  }
};

// GET /api/bookings/me → Student sees own bookings
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ student: req.user._id })
      .populate('hostel', 'name address minRent maxRent city')
      .populate('room', 'roomNumber roomType monthlyRent')
      .populate('owner', 'name email phone')
      .populate('payment')
      .sort({ createdAt: -1 });

    res.json({ 
      success: true, 
      count: bookings.length, 
      bookings 
    });
  } catch (err) {
    console.error('Get my bookings error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/bookings/owner → Owner sees all bookings
export const getOwnerBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ owner: req.user._id })
      .populate('student', 'name email phone university')
      .populate('hostel', 'name city')
      .populate('room', 'roomNumber roomType')
      .populate({
        path: 'payment',
        match: { paymentProofUrl: { $exists: true, $ne: '' } },
      })
      .sort({ createdAt: -1 });

    // Only show bookings where the student already uploaded proof.
    const proofBookings = bookings.filter((b) => b.payment && b.payment.paymentProofUrl);

    res.json({ 
      success: true, 
      count: proofBookings.length, 
      bookings: proofBookings
    });
  } catch (err) {
    console.error('Get owner bookings error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT /api/bookings/:bookingId/status → Owner approves/rejects
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Status must be approved or rejected' 
      });
    }

    const booking = await Booking.findOne({
      _id: req.params.bookingId,
      owner: req.user._id
    }).populate('room');

    if (!booking) {
      return res.status(404).json({ 
        success: false, 
        message: 'Booking not found or unauthorized' 
      });
    }

    // Approval must be payment-confirmed first.
    if (status === 'approved') {
      const payment = await Payment.findOne({ booking: booking._id });
      if (!payment) {
        return res.status(400).json({ 
          success: false, 
          message: 'Payment proof must be submitted before approving the booking' 
        });
      }
      if (payment.status !== 'confirmed') {
        return res.status(400).json({ 
          success: false, 
          message: 'Payment must be confirmed by the hostel owner before approving the booking' 
        });
      }

      // Keep booking summary consistent.
      booking.paymentStatus = 'paid';
      await booking.save();
    }

    // ✅ If rejected, free up room occupancy
    if (status === 'rejected' && booking.room) {
      await Room.findByIdAndUpdate(booking.room._id, {
        $inc: { currentOccupancy: -1 }
      });
    }

    booking.status = status;
    await booking.save();

    res.json({ 
      success: true, 
      booking,
      message: `Booking ${status} successfully`
    });
  } catch (err) {
    console.error('Update booking status error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/bookings/:bookingId/payment → Student uploads payment proof
export const submitPayment = async (req, res) => {
  try {
    console.log('📥 submitPayment called');
    console.log('req.body:', req.body);
    console.log('req.headers:', req.headers['content-type']);
    console.log('req.params:', req.params);
    
    const { paymentMethod, paymentProofUrl } = req.body || {};
    const { bookingId } = req.params;

    // Validation
    const allowedMethods = ['jazzcash', 'easypaisa', 'bank'];
    if (!allowedMethods.includes(paymentMethod)) {
      return res.status(400).json({ success: false, message: 'Invalid payment method' });
    }

    if (!paymentProofUrl) {
      return res.status(400).json({ success: false, message: 'Payment proof screenshot is required' });
    }

    const booking = await Booking.findById(bookingId)
      .populate('owner')
      .populate('room');
    if (!booking || booking.student.toString() !== req.user._id.toString()) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Student uploads proof before owner approval (pending) or after (approved).
    if (!['pending', 'approved'].includes(booking.status)) {
      return res.status(400).json({ success: false, message: 'Cannot submit payment proof for this booking state' });
    }

    // Prevent duplicate payment
    const existingPayment = await Payment.findOne({ booking: booking._id });
    if (existingPayment) {
      if (existingPayment.status === 'confirmed') {
        return res.status(400).json({ success: false, message: 'Payment already confirmed' });
      }

      // If already pending, disallow another submission.
      if (existingPayment.status === 'pending') {
        return res.status(400).json({ success: false, message: 'Payment already submitted' });
      }

      // If rejected, allow re-upload: overwrite proof/method and set back to pending.
      if (existingPayment.status === 'rejected') {
        const ownerAccount = {
          jazzcash: booking.owner?.paymentDetails?.jazzcash || '',
          easypaisa: booking.owner?.paymentDetails?.easypaisa || '',
          bank: booking.owner?.paymentDetails?.bankName || ''
        };

        const computedAmount = booking.room?.monthlyRent;
        if (!computedAmount || computedAmount <= 0) {
          return res.status(400).json({ success: false, message: 'Unable to calculate payment amount' });
        }

        existingPayment.paymentMethod = paymentMethod;
        existingPayment.paymentProofUrl = paymentProofUrl;
        existingPayment.amount = computedAmount;
        existingPayment.ownerAccount = ownerAccount;
        existingPayment.status = 'pending';
        existingPayment.rejectionReason = undefined;
        await existingPayment.save();

        booking.paymentStatus = 'pending';
        await booking.save();

        return res.status(201).json({
          success: true,
          payment: existingPayment,
          message: 'Payment proof re-submitted successfully for owner verification',
        });
      }
    }

    const computedAmount = booking.room?.monthlyRent;
    if (!computedAmount || computedAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Unable to calculate payment amount' });
    }

    const ownerAccount = {
      jazzcash: booking.owner?.paymentDetails?.jazzcash || '',
      easypaisa: booking.owner?.paymentDetails?.easypaisa || '',
      bank: booking.owner?.paymentDetails?.bankName || ''
    };

    const payment = await Payment.create({
      booking: booking._id,
      ownerAccount,
      paymentMethod,
      amount: computedAmount,
      paymentProofUrl
    });

    // Update booking payment status
    booking.paymentStatus = 'pending';
    await booking.save();

    res.status(201).json({ 
      success: true, 
      payment,
      message: 'Payment submitted successfully for owner verification'
    });
  } catch (err) {
    console.error('Submit payment error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT /api/bookings/:bookingId/payment/status → Owner confirms/rejects payment
export const updatePaymentStatus = async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    const { bookingId } = req.params;

    if (!['confirmed', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be confirmed or rejected' });
    }

    const payment = await Payment.findOne({ booking: bookingId });
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }

    const booking = await Booking.findById(payment.booking).populate('owner');
    if (booking.owner._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    payment.status = status;
    if (status === 'rejected') {
      payment.rejectionReason = rejectionReason || 'Payment proof invalid';
    }
    await payment.save();

    // SYNC: Update booking's paymentStatus
    booking.paymentStatus = status === 'confirmed' ? 'paid' : 'rejected';
    await booking.save();

    res.json({ 
      success: true, 
      payment,
      message: `Payment ${status} successfully`
    });
  } catch (err) {
    console.error('Update payment status error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// DELETE /api/bookings/:bookingId → Student cancels booking
export const cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { reason } = req.body;

    const booking = await Booking.findOne({
      _id: bookingId,
      student: req.user._id
    }).populate('room');

    if (!booking) {
      return res.status(404).json({ 
        success: false, 
        message: 'Booking not found or unauthorized' 
      });
    }

    // Cannot cancel if already cancelled or payment is confirmed
    if (booking.status === 'cancelled') {
      return res.status(400).json({ 
        success: false, 
        message: 'Booking is already cancelled' 
      });
    }

    if (booking.paymentStatus === 'paid') {
      return res.status(400).json({ 
        success: false, 
        message: 'Cannot cancel booking with confirmed payment. Contact owner for refund.' 
      });
    }

    // ✅ Check cancellation deadline: Cannot cancel within 7 days of check-in date
    const checkInDate = new Date(booking.checkInDate);
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

    if (checkInDate <= sevenDaysFromNow) {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel booking within 7 days of check-in date. Contact the hostel owner for further assistance.'
      });
    }

    // Use transaction for safety
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // Free up room occupancy
      if (booking.room) {
        await Room.findByIdAndUpdate(
          booking.room._id, 
          { $inc: { currentOccupancy: -1 } },
          { session }
        );
      }

      // Update booking status to cancelled
      booking.status = 'cancelled';
      booking.cancellationReason = reason || 'User requested cancellation';
      await booking.save({ session });

      await session.commitTransaction();
      session.endSession();

      res.json({ 
        success: true, 
        booking,
        message: 'Booking cancelled successfully'
      });
    } catch (transactionErr) {
      await session.abortTransaction();
      session.endSession();
      throw transactionErr;
    }
  } catch (err) {
    console.error('Cancel booking error:', err);
    res.status(500).json({ success: false, message: 'Server error while cancelling booking' });
  }
};

// GET /api/bookings/:bookingId → Get booking details
export const getBookingDetails = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId)
      .populate('hostel')
      .populate('room')
      .populate('owner', 'name email phone')
      .populate('student', 'name email phone university')
      .populate('payment');

    if (!booking) {
      return res.status(404).json({ 
        success: false, 
        message: 'Booking not found' 
      });
    }

    // Check authorization - student can see his own, owner can see his
    if (
      booking.student._id.toString() !== req.user._id.toString() && 
      booking.owner._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ 
        success: false, 
        message: 'Unauthorized to view this booking' 
      });
    }

    res.json({ 
      success: true, 
      booking 
    });
  } catch (err) {
    console.error('Get booking details error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
