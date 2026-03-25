// server/controllers/paymentController.js
import Payment from '../models/Payment.js';
import Booking from '../models/Booking.js';

// POST /api/payments → Student submits payment proof (owner updated in routes)
export const submitPayment = async (req, res) => {
  try {
    const { bookingId, paymentMethod, paymentProofUrl } = req.body;

    if (!bookingId || !paymentMethod || !paymentProofUrl) {
      return res.status(400).json({
        success: false,
        message: 'Booking ID, payment method, and proof URL are required',
      });
    }

    if (!['jazzcash', 'easypaisa', 'bank'].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment method',
      });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Check if student is the one making payment
    if (booking.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to submit payment for this booking',
      });
    }

    // Check if payment already exists
    const existingPayment = await Payment.findOne({ booking: bookingId });
    if (existingPayment && existingPayment.status === 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Payment already submitted for this booking',
      });
    }

    const payment = await Payment.create({
      booking: bookingId,
      paymentMethod,
      paymentProofUrl,
      amount: booking.durationMonths * 5000, // Example: 5000 per month
    });

    // Update booking payment status
    booking.paymentStatus = 'pending';
    await booking.save();

    res.status(201).json({
      success: true,
      payment,
      message: 'Payment submitted successfully',
    });
  } catch (err) {
    console.error('Submit payment error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/payments/:bookingId → Get payment for booking
export const getPaymentByBooking = async (req, res) => {
  try {
    const payment = await Payment.findOne({ booking: req.params.bookingId }).populate('booking');

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }

    // Block admin from viewing payment proofs/details.
    if (req.user?.role === 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    const booking = payment.booking;
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Enforce ownership: only the student (booking.student) or owner (booking.owner) can view.
    if (req.user?.role === 'student') {
      if (booking.student.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Forbidden' });
      }
    } else if (req.user?.role === 'owner') {
      if (booking.owner.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Forbidden' });
      }
    } else {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    res.json({ success: true, payment });
  } catch (err) {
    console.error('Get payment error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT /api/payments/:paymentId/status → Owner confirms/rejects payment
export const updatePaymentStatus = async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;

    if (!['confirmed', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be "confirmed" or "rejected"',
      });
    }

    const payment = await Payment.findById(req.params.paymentId).populate('booking');

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }

    // Verify owner is updating their booking's payment
    const booking = await Booking.findById(payment.booking._id);
    if (booking.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this payment',
      });
    }

    payment.status = status;
    if (status === 'rejected' && rejectionReason) {
      payment.rejectionReason = rejectionReason;
    }

    await payment.save();

    // Update booking payment status
    if (status === 'confirmed') {
      booking.paymentStatus = 'paid';
    } else {
      booking.paymentStatus = 'rejected';
    }
    await booking.save();

    res.json({
      success: true,
      payment,
      message: `Payment ${status} successfully`,
    });
  } catch (err) {
    console.error('Update payment status error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/payments/owner → Owner sees all payments
export const getOwnerPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate({
        path: 'booking',
        match: { owner: req.user._id },
      })
      .sort({ createdAt: -1 });

    const filteredPayments = payments.filter((p) => p.booking !== null);

    res.json({ success: true, payments: filteredPayments });
  } catch (err) {
    console.error('Get owner payments error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
