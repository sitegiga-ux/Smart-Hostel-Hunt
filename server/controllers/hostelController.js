// server/controllers/hostelController.js
import Hostel from '../models/Hostel.js';

// POST /api/hostels (owner only)
export const createHostel = async (req, res) => {
  try {
    const { 
      name, city, address, minRent, maxRent, genderPolicy, facilities,
      imageUrls // 👈 Cloudinary URLs from middleware
    } = req.body;
    // Validation
    if (!name) return res.status(400).json({ success: false, message: 'Name is required' });
    if (!city) return res.status(400).json({ success: false, message: 'City is required' });
    if (!address) return res.status(400).json({ success: false, message: 'Address is required' });
    if (minRent == null) return res.status(400).json({ success: false, message: 'minRent is required' });
    if (maxRent == null) return res.status(400).json({ success: false, message: 'maxRent is required' });
    if (!genderPolicy || !['male', 'female', 'both'].includes(genderPolicy.toLowerCase())) {
      return res.status(400).json({ success: false, message: 'Valid genderPolicy required: male/female/both' });
    }
    const parsedfacilities = Array.isArray(facilities) ? facilities : JSON.parse(facilities || '[]');
   
    if(parsedfacilities.some(fac => typeof fac !== 'string')) {
      return res.status(400).json({ success: false, message: 'Facilities must be an array of strings' });
    }

    const hostel = await Hostel.create({
      owner: req.user._id,
      name,
      city,
      address,
      minRent,
      maxRent,
      genderPolicy: genderPolicy.toLowerCase(),
      facilities: parsedfacilities,
      images: imageUrls || [] // 👈 Add images from Cloudinary
    });

    res.status(201).json({
      success: true,
      hostel,
    });
  } catch (err) {
    console.error('Create hostel error:', err);
    res.status(500).json({ success: false, message: 'Server error while creating hostel' });
  }
};

// GET /api/hostels (public - approved & active only by default)
export const getHostels = async (req, res) => {
  try {
    const { city, minRent, maxRent, genderPolicy, status } = req.query;

    const filter = {
      status: 'approved',
      isActive: true,
    };

    if (city) filter.city = city;
    if (genderPolicy) filter.genderPolicy = genderPolicy;
    
    // Admin override (for dashboard)
    if (status === 'all' || status === 'pending' || status === 'rejected') {
      delete filter.status;
      if (status !== 'all') filter.status = status;
    }

    if (minRent || maxRent) {
      filter.minRent = {};
      if (minRent) filter.minRent.$gte = Number(minRent);
      if (maxRent) filter.minRent.$lte = Number(maxRent);
    }

    const hostels = await Hostel.find(filter)
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: hostels.length,
      hostels,
    });
  } catch (err) {
    console.error('Get hostels error:', err);
    res.status(500).json({ success: false, message: 'Server error while fetching hostels' });
  }
};

// GET /api/hostels/my (owner ke apne hostels – including inactive/pending)
export const getMyHostels = async (req, res) => {
  try {
    const hostels = await Hostel.find({ owner: req.user._id })
      .populate('owner', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: hostels.length,
      hostels,
    });
  } catch (err) {
    console.error('Get my hostels error:', err);
    res.status(500).json({ success: false, message: 'Server error while fetching your hostels' });
  }
};

// GET /api/hostels/:id
export const getHostel = async (req, res) => {
  try {
    const hostel = await Hostel.findOne({ 
      _id: req.params.id, 
      isActive: true
    }).populate('owner', 'name email phone');
    
    if (!hostel) {
      return res.status(404).json({ success: false, message: 'Hostel not found' });
    }

    res.json({
      success: true,
      hostel,
    });
  } catch (err) {
    console.error('Get hostel error:', err);
    res.status(500).json({ success: false, message: 'Server error while fetching hostel' });
  }
};

// PUT /api/hostels/:id (owner update - sirf apna hostel)
export const updateHostel = async (req, res) => {
  try {
    const hostel = await Hostel.findOne({ 
      _id: req.params.id, 
      owner: req.user._id 
    });

    if (!hostel) {
      return res.status(404).json({ success: false, message: 'Hostel not found or unauthorized' });
    }

    const updates = req.body;
    
    // Handle image updates
    if (updates.imageUrls) {
      updates.images = updates.imageUrls;
      delete updates.imageUrls;
    }

    // Normalize genderPolicy to lowercase
    if (updates.genderPolicy) {
      updates.genderPolicy = updates.genderPolicy.toLowerCase();
    }
    
    Object.assign(hostel, updates);
    
    // Optional: If already approved, mark as pending for re-verification
    // if (hostel.status === 'approved') {
    //   hostel.status = 'pending';
    // }

    await hostel.save();

    res.json({
      success: true,
      hostel,
    });
  } catch (err) {
    console.error('Update hostel error:', err);
    res.status(500).json({ success: false, message: 'Server error while updating hostel' });
  }
};

// DELETE /api/hostels/:id (soft delete)
export const deleteHostel = async (req, res) => {
  try {
    const hostel = await Hostel.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { isActive: false },
      { new: true }
    );

    if (!hostel) {
      return res.status(404).json({ success: false, message: 'Hostel not found or unauthorized' });
    }

    res.json({
      success: true,
      message: 'Hostel deleted successfully',
    });
  } catch (err) {
    console.error('Delete hostel error:', err);
    res.status(500).json({ success: false, message: 'Server error while deleting hostel' });
  }
};

// PUT /api/hostels/:id/approve (admin only)
export const approveHostel = async (req, res) => {
  try {
    const { status } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be approved or rejected' });
    }

    const hostel = await Hostel.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('owner', 'name email');

    if (!hostel) {
      return res.status(404).json({ success: false, message: 'Hostel not found' });
    }

    res.json({
      success: true,
      hostel,
    });
  } catch (err) {
    console.error('Approve hostel error:', err);
    res.status(500).json({ success: false, message: 'Server error while updating hostel' });
  }
};