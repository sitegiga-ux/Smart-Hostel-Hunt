// server/controllers/studentRecordController.js
import StudentRecord from '../models/StudentRecord.js';
import Booking from '../models/Booking.js';

// POST /api/student-records → Create student record (auto-generated from booking)
export const createStudentRecord = async (req, res) => {
  try {
    const { bookingId } = req.body;

    if (!bookingId) {
      return res.status(400).json({
        success: false,
        message: 'Booking ID is required',
      });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Check if record already exists
    const existingRecord = await StudentRecord.findOne({ booking: bookingId });
    if (existingRecord) {
      return res.status(400).json({
        success: false,
        message: 'Record already exists for this booking',
      });
    }

    const checkOutDate = new Date(booking.checkInDate);
    checkOutDate.setMonth(checkOutDate.getMonth() + booking.durationMonths);

    const record = await StudentRecord.create({
      student: booking.student,
      booking: bookingId,
      hostel: booking.hostel,
      checkInDate: booking.checkInDate,
      checkOutDate,
      rentAmount: booking.durationMonths * 5000, // Example calculation
      rentStatus: 'pending',
      daysRemaining: booking.durationMonths * 30,
      status: 'active',
    });

    res.status(201).json({ success: true, record });
  } catch (err) {
    console.error('Create student record error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/student-records/my → Student sees their records
export const getMyRecords = async (req, res) => {
  try {
    const records = await StudentRecord.find({ student: req.user._id })
      .populate('hostel', 'name city')
      .populate('booking')
      .sort({ createdAt: -1 });

    res.json({ success: true, records });
  } catch (err) {
    console.error('Get my records error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/student-records/:recordId → Get single record
export const getRecord = async (req, res) => {
  try {
    const record = await StudentRecord.findById(req.params.recordId)
      .populate('student', 'name email phone')
      .populate('hostel')
      .populate('room');

    if (!record) {
      return res.status(404).json({ success: false, message: 'Record not found' });
    }

    res.json({ success: true, record });
  } catch (err) {
    console.error('Get record error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT /api/student-records/:recordId/checkout → Check out
export const checkOut = async (req, res) => {
  try {
    const record = await StudentRecord.findById(req.params.recordId);

    if (!record) {
      return res.status(404).json({ success: false, message: 'Record not found' });
    }

    if (record.student.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to checkout this record',
      });
    }

    record.checkOutDate = new Date();
    record.status = 'completed';

    await record.save();

    res.json({
      success: true,
      record,
      message: 'Checked out successfully',
    });
  } catch (err) {
    console.error('Checkout error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT /api/student-records/:recordId/rent-status → Update rent status
export const updateRentStatus = async (req, res) => {
  try {
    const { rentStatus } = req.body;

    if (!['pending', 'paid', 'partial', 'overdue'].includes(rentStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid rent status',
      });
    }

    const record = await StudentRecord.findById(req.params.recordId);

    if (!record) {
      return res.status(404).json({ success: false, message: 'Record not found' });
    }

    record.rentStatus = rentStatus;
    if (rentStatus === 'paid') {
      record.lastPaymentDate = new Date();
    }

    await record.save();

    res.json({
      success: true,
      record,
      message: 'Rent status updated successfully',
    });
  } catch (err) {
    console.error('Update rent status error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/student-records/owner/:ownerId → Owner sees all student records
export const getRecordsByOwner = async (req, res) => {
  try {
    const records = await StudentRecord.find()
      .populate({
        path: 'hostel',
        match: { owner: req.user._id },
      })
      .populate('student', 'name email phone')
      .sort({ createdAt: -1 });

    const filteredRecords = records.filter((r) => r.hostel !== null);

    res.json({ success: true, records: filteredRecords });
  } catch (err) {
    console.error('Get owner records error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
