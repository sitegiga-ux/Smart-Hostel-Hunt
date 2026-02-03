// server/controllers/verificationController.js
import User from '../models/User.js';
import Hostel from '../models/Hostel.js';

// POST /api/verify/resend → Resend verification email (placeholder)
export const resendVerification = async (req, res) => {
  try {
    // TODO: Implement email service
    res.json({ 
      success: true, 
      message: 'Verification email resent successfully' 
    });
  } catch (err) {
    console.error('Resend verification error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT /api/verify/owner/:id → Verify owner documents (admin only)
export const verifyOwnerDocuments = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    if (user.role !== 'owner') {
      return res.status(400).json({ 
        success: false, 
        message: 'User is not an owner' 
      });
    }
    
    user.isVerified = true;
    await user.save();
    
    // Approve all pending hostels of this owner
    await Hostel.updateMany(
      { owner: user._id, status: 'pending' },
      { status: 'approved' }
    );
    
    res.json({ 
      success: true, 
      user,
      message: 'Owner and their hostels verified successfully'
    });
  } catch (err) {
    console.error('Verify owner documents error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/verify/pending-owners → Get all pending owners (admin only)
export const getPendingOwners = async (req, res) => {
  try {
    const pendingOwners = await User.find({ 
      role: 'owner', 
      isVerified: false 
    }).select('-password').sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: pendingOwners.length,
      pendingOwners
    });
  } catch (err) {
    console.error('Get pending owners error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT /api/verify/reject-owner/:id → Reject owner (admin only)
export const rejectOwner = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    if (user.role !== 'owner') {
      return res.status(400).json({ 
        success: false, 
        message: 'User is not an owner' 
      });
    }
    
    // Delete all hostels of this owner
    await Hostel.deleteMany({ owner: user._id });
    
    // Delete user account
    await User.findByIdAndDelete(req.params.id);
    
    res.json({ 
      success: true, 
      message: 'Owner rejected and removed successfully'
    });
  } catch (err) {
    console.error('Reject owner error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};