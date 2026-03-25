// server/controllers/userController.js
import User from '../models/User.js';

// GET /api/users/profile → Get user profile
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({
      success: true,
      user,
    });
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT /api/users/profile → Update user profile
export const updateProfile = async (req, res) => {
  try {
    const { name, phone, gender, university } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        ...(name && { name }),
        ...(phone && { phone }),
        ...(gender && { gender }),
        ...(university && req.user.role === 'student' && { university }),
      },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      success: true,
      user,
      message: 'Profile updated successfully',
    });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT /api/users/password → Change password
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ 
        success: false, 
        message: 'Current and new password are required' 
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ 
        success: false, 
        message: 'New password must be at least 6 characters' 
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({ 
        success: false, 
        message: 'Current password is incorrect' 
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/users/payment-details → Get owner's payment details (protected)
export const getPaymentDetails = async (req, res) => {
  try {
    // Only owners can access their payment details
    if (req.user.role !== 'owner') {
      return res.status(403).json({ 
        success: false, 
        message: 'Only hostel owners can access payment details' 
      });
    }

    const user = await User.findById(req.user._id).select('paymentDetails');
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({
      success: true,
      paymentDetails: user.paymentDetails || {},
    });
  } catch (err) {
    console.error('Get payment details error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/users/:userId/payment-details-public → Get owner's payment details (public - for students during payment)
export const getOwnerPaymentDetailsPublic = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).select('paymentDetails name email phone role');
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'Owner not found' });
    }

    // Only show payment details if user is an owner
    if (user.role !== 'owner') {
      return res.status(400).json({ success: false, message: 'This user is not a hostel owner' });
    }

    res.json({
      success: true,
      paymentDetails: user.paymentDetails || {},
      owner: {
        name: user.name,
        email: user.email,
        phone: user.phone,
      }
    });
  } catch (err) {
    console.error('Get owner payment details error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT /api/users/payment-details → Update owner's payment details
export const updatePaymentDetails = async (req, res) => {
  try {
    // Only owners can update their payment details
    if (req.user.role !== 'owner') {
      return res.status(403).json({ 
        success: false, 
        message: 'Only hostel owners can update payment details' 
      });
    }

    const { bankName, accountHolder, accountNumber, accountIban, jazzcash, easypaisa, preferredMethod } = req.body;

    // Validate at least one payment method is provided
    if (!bankName && !jazzcash && !easypaisa) {
      return res.status(400).json({ 
        success: false, 
        message: 'At least one payment method (Bank, JazzCash, or EasyPaisa) is required' 
      });
    }

    // Validate preferred method if provided
    if (preferredMethod && !['bank', 'jazzcash', 'easypaisa'].includes(preferredMethod)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Preferred method must be one of: bank, jazzcash, easypaisa' 
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        paymentDetails: {
          bankName: bankName || undefined,
          accountHolder: accountHolder || undefined,
          accountNumber: accountNumber || undefined,
          accountIban: accountIban || undefined,
          jazzcash: jazzcash || undefined,
          easypaisa: easypaisa || undefined,
          preferredMethod: preferredMethod || undefined,
        }
      },
      { new: true, runValidators: true }
    ).select('paymentDetails');

    res.json({
      success: true,
      paymentDetails: user.paymentDetails,
      message: 'Payment details updated successfully',
    });
  } catch (err) {
    console.error('Update payment details error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
