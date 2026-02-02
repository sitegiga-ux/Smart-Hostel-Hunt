// server/controllers/reviewController.js
import Review from '../models/Review.js';
import Booking from '../models/Booking.js';

// POST /api/reviews → Student creates review
export const createReview = async (req, res) => {
  try {
    const { bookingId, rating, title, comment, cleanliness, safety, management } = req.body;

    if (!bookingId || !rating || !title || !comment) {
      return res.status(400).json({
        success: false,
        message: 'Booking, rating, title, and comment are required',
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5',
      });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Verify student is the one reviewing
    if (booking.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to review this booking',
      });
    }

    // Check if review already exists
    const existingReview = await Review.findOne({ booking: bookingId });
    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'Review already exists for this booking',
      });
    }

    const review = await Review.create({
      hostel: booking.hostel,
      student: req.user._id,
      booking: bookingId,
      rating,
      title,
      comment,
      cleanliness: cleanliness || rating,
      safety: safety || rating,
      management: management || rating,
    });

    res.status(201).json({ success: true, review });
  } catch (err) {
    console.error('Create review error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/reviews/:hostelId → Get all reviews for a hostel
export const getReviewsByHostel = async (req, res) => {
  try {
    const reviews = await Review.find({ hostel: req.params.hostelId })
      .populate('student', 'name university')
      .sort({ createdAt: -1 });

    const avgRating = reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : 0;

    res.json({
      success: true,
      reviews,
      avgRating,
      totalReviews: reviews.length,
    });
  } catch (err) {
    console.error('Get reviews error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/reviews/my → Student sees their own reviews
export const getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ student: req.user._id })
      .populate('hostel', 'name city')
      .sort({ createdAt: -1 });

    res.json({ success: true, reviews });
  } catch (err) {
    console.error('Get my reviews error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT /api/reviews/:reviewId → Update review (owner/admin)
export const updateReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId);

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    // Verify student is updating their own review
    if (review.student.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this review',
      });
    }

    const { rating, title, comment, cleanliness, safety, management } = req.body;

    if (rating && (rating < 1 || rating > 5)) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5',
      });
    }

    if (rating) review.rating = rating;
    if (title) review.title = title;
    if (comment) review.comment = comment;
    if (cleanliness) review.cleanliness = cleanliness;
    if (safety) review.safety = safety;
    if (management) review.management = management;

    await review.save();

    res.json({ success: true, review, message: 'Review updated successfully' });
  } catch (err) {
    console.error('Update review error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// DELETE /api/reviews/:reviewId → Delete review (admin only)
export const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId);

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    await Review.findByIdAndDelete(req.params.reviewId);

    res.json({ success: true, message: 'Review deleted successfully' });
  } catch (err) {
    console.error('Delete review error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
