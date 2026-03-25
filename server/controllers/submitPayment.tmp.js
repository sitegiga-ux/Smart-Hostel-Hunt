// POST /api/bookings/:bookingId/payment → Student uploads payment proof
export const submitPayment = async (req, res) => {
  try {
    const { paymentMethod, amount } = req.body;
    const { bookingId } = req.params;

    // Validation
    const allowedMethods = ['jazzcash', 'easypaisa', 'bank'];
    if (!allowedMethods.includes(paymentMethod)) {
      return res.status(400).json({ success: false, message: 'Invalid payment method' });
    }

    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be greater than 0' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Payment proof screenshot is required' });
    }

    const booking = await Booking.findById(bookingId).populate('owner');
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

    // Upload payment proof to Cloudinary
    let paymentProofUrl = '';
    try {
      console.log('📤 Uploading payment proof to Cloudinary...');
      const uploadResult = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.v2.uploader.upload_stream(
          { folder: 'hostel_booking/payments' },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        
        // Convert buffer to stream and upload
        const readableStream = new Readable();
        readableStream.push(req.file.buffer);
        readableStream.push(null);
        readableStream.pipe(uploadStream);
      });
      
      paymentProofUrl = uploadResult.secure_url;
      console.log('✅ Payment proof uploaded:', paymentProofUrl);
    } catch (uploadErr) {
      console.error('❌ Cloudinary upload error:', uploadErr);
      return res.status(500).json({ 
        success: false, 
        message: 'Failed to upload payment proof. Please try again.'
      });
    }

    const ownerAccount = {
      jazzcash: booking.owner?.phone || '',
      easypaisa: booking.owner?.phone || ''
    };

    const payment = await Payment.create({
      booking: booking._id,
      ownerAccount,
      paymentMethod,
      amount: Number(amount),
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
