// server/controllers/bookingController.js
import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';
import Hostel from '../models/Hostel.js';
import User from '../models/User.js';

// POST /api/bookings → Student creates booking request
export const createBooking = async (req, res) => {
  try {
    const { hostelId, checkInDate, durationMonths, roomType, notes } = req.body;

    if (!hostelId || !checkInDate || !durationMonths) {
      return res.status(400).json({ success: false, message: 'Hostel, check-in date and duration are required' });
    }

    // Cast and validate duration
    const duration = Number(durationMonths);
    if (isNaN(duration) || duration < 1 || duration > 12) {
      return res.status(400).json({ success: false, message: 'Duration must be between 1-12 months' });
    }

    const hostel = await Hostel.findById(hostelId);
    if (!hostel || hostel.status !== 'approved') {
      return res.status(404).json({ success: false, message: 'Approved hostel not found' });
    }

    const booking = await Booking.create({
      student: req.user._id,
      owner: hostel.owner,
      hostel: hostelId,
      checkInDate: new Date(checkInDate),
      durationMonths: duration,
      roomType,
      notes
    });

    res.status(201).json({ success: true, booking });
  } catch (err) {
    console.error('Create booking error:', err);
    res.status(500).json({ success: false, message: 'Server error while creating booking' });
  }
};

// GET /api/bookings/me → Student sees own bookings
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ student: req.user._id })
      .populate('hostel', 'name address minRent maxRent')
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    console.error('Get my bookings error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/bookings/owner → Owner sees all bookings
export const getOwnerBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ owner: req.user._id })
      .populate('student', 'name email phone')
      .populate('hostel', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    console.error('Get owner bookings error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT /api/bookings/:id/status → Owner approves/rejects
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be approved or rejected' });
    }

    const booking = await Booking.findOne({
      _id: req.params.id,
      owner: req.user._id
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found or unauthorized' });
    }

    booking.status = status;
    await booking.save();

    res.json({ success: true, booking });
  } catch (err) {
    console.error('Update booking status error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/bookings/:bookingId/payment → Student uploads payment proof
export const submitPayment = async (req, res) => {
  try {
    const { paymentMethod, amount, paymentProofUrl } = req.body;
    const { bookingId } = req.params;

    // Validation
    const allowedMethods = ['jazzcash', 'easypaisa', 'bank'];
    if (!allowedMethods.includes(paymentMethod)) {
      return res.status(400).json({ success: false, message: 'Invalid payment method' });
    }

    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be greater than 0' });
    }

    if (!paymentProofUrl) {
      return res.status(400).json({ success: false, message: 'Payment proof screenshot is required' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking || booking.student.toString() !== req.user._id.toString()) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.status !== 'approved') {
      return res.status(400).json({ success: false, message: 'Booking must be approved first' });
    }

    // Prevent duplicate payment
    const existingPayment = await Payment.findOne({ booking: booking._id });
    if (existingPayment) {
      return res.status(400).json({ success: false, message: 'Payment already submitted' });
    }

    const owner = await User.findById(booking.owner).select('phone');
    const ownerAccount = {
      jazzcash: owner?.phone || '',
      easypaisa: owner?.phone || ''
    };

    const payment = await Payment.create({
      booking: booking._id,
      ownerAccount,
      paymentMethod,
      amount,
      paymentProofUrl
    });

    res.status(201).json({ success: true, payment });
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

    // 🔁 SYNC: Update booking's paymentStatus
    booking.paymentStatus = status === 'confirmed' ? 'paid' : 'rejected';
    await booking.save();

    res.json({ success: true, payment });
  } catch (err) {
    console.error('Update payment status error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};