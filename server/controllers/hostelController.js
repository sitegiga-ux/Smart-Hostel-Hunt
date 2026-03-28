// server/controllers/hostelController.js
import Hostel from '../models/Hostel.js';

// POST /api/hostels (owner only)
export const createHostel = async (req, res) => {
  try {
    const { 
      name, city, address, minRent, maxRent, genderPolicy, facilities,
      imageUrls, // 👈 Cloudinary URLs from middleware
      verified = false,
      rating = 0,
      aiSummary = '',
      roomTypes = [],
      rules = [],
      university = '',
      distance = '',
      occupancy = 0,
      ownerPhone = ''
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
    // if (!Array.isArray(facilities) || facilities.length === 0) {
    //   return res.status(400).json({ success: false, message: 'At least one facility is required' });
    // }

    const hostel = await Hostel.create({
      owner: req.user._id,
      name,
      city,
      address,
      minRent,
      maxRent,
      genderPolicy: genderPolicy.toLowerCase(),
      facilities,
      images: imageUrls || [],
      verified,
      rating,
      aiSummary,
      roomTypes,
      rules,
      university,
      distance,
      occupancy,
      ownerPhone,
      status: 'pending' // Explicitly set status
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

// GET /api/hostels (public - approved & active only for landing page)
export const getHostels = async (req, res) => {
  try {
    const { city, minRent, maxRent, genderPolicy, status, search } = req.query;

    const filter = {
      status: 'approved',
      isActive: true,
    };

    if (city) filter.city = city;
    if (genderPolicy) filter.genderPolicy = genderPolicy;

    // Admin override (for dashboard) - only if explicitly requested
    if (status === 'all' || status === 'pending' || status === 'rejected') {
      delete filter.status;
      if (status !== 'all') filter.status = status;
    }

    // Search functionality - search in name, city, university, and address
    if (search) {
      const searchRegex = new RegExp(search, 'i'); // Case-insensitive regex
      filter.$or = [
        { name: searchRegex },
        { city: searchRegex },
        { university: searchRegex },
        { address: searchRegex }
      ];
    }

    if (minRent || maxRent) {
      const rentFilters = [];

      if (minRent) {
        rentFilters.push({ minRent: { $gte: Number(minRent) } });
        rentFilters.push({ maxRent: { $gte: Number(minRent) } });
      }
      if (maxRent) {
        rentFilters.push({ minRent: { $lte: Number(maxRent) } });
        rentFilters.push({ maxRent: { $lte: Number(maxRent) } });
      }

      if (rentFilters.length > 0) {
        filter.$or = rentFilters;
      }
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

    // Ensure all hostels have status field (default to 'pending' if missing)
    const hostelsWithStatus = hostels.map(hostel => {
      const hostelObj = hostel.toObject();
      if (!hostelObj.status) {
        hostelObj.status = 'pending';
        console.warn(`Hostel ${hostel._id} missing status field, defaulting to 'pending'`);
      }
      return hostelObj;
    });

    res.json({
      success: true,
      count: hostelsWithStatus.length,
      hostels: hostelsWithStatus,
    });
  } catch (err) {
    console.error('Get my hostels error:', err);
    res.status(500).json({ success: false, message: 'Server error while fetching your hostels' });
  }
};

// GET /api/hostels/:id
export const getHostel = async (req, res) => {
  try {
    const { id } = req.params
    console.log(`\n🔍 === GET HOSTEL REQUEST ===`)
    console.log(`  Requested ID: ${id}`)
    console.log(`  Criteria: { _id: ObjectId("${id}") }`)
    
    const hostel = await Hostel.findById(id).populate('owner', 'name email phone');
    
    console.log(`  Found: ${hostel ? 'YES' : 'NO'}`)
    
    if (!hostel) {
      console.log(`  ❌ Hostel not found with _id=${id} and isActive=true`)
      return res.status(404).json({ success: false, message: 'Hostel not found' });
    }

    // Ensure status field exists and defaults to pending if missing
    const hostelData = hostel.toObject();
    
    console.log(`  Hostel Details:`)
    console.log(`    Name: ${hostelData.name}`)
    console.log(`    Status field exists: ${'status' in hostelData}`)
    console.log(`    Status value: "${hostelData.status}"`)
    console.log(`    isActive: ${hostelData.isActive}`)
    console.log(`    Owner: ${hostelData.owner?.name || 'N/A'}`)
    
    if (!hostelData.status) {
      hostelData.status = 'pending';
      console.log(`    ⚠️  Status was missing, defaulting to 'pending'`);
    }

    console.log(`  Status being returned: "${hostelData.status}"`)
    console.log(`✅ Returning hostel successfully\n`)

    res.json({
      success: true,
      hostel: hostelData,
    });
  } catch (err) {
    console.error('❌ Get hostel error:', err);
    res.status(500).json({ success: false, message: 'Server error while fetching hostel' });
  }
};

// DEBUG: GET /api/hostels/:id/debug (diagnostic endpoint)
export const debugGetHostel = async (req, res) => {
  try {
    const { id } = req.params
    console.log(`\n🐛 === DEBUG HOSTEL ===`)
    console.log(`  ID: ${id}`)
    
    const hostel = await Hostel.findById(id);
    
    if (!hostel) {
      return res.json({
        success: false,
        message: 'Hostel not found',
        data: null
      });
    }

    const hostelObj = hostel.toObject();
    
    const diagnostics = {
      _id: hostelObj._id,
      name: hostelObj.name,
      status: hostelObj.status,
      statusType: typeof hostelObj.statusType,
      statusExists: 'status' in hostelObj,
      isActive: hostelObj.isActive,
      owner: hostelObj.owner,
      deprecated_approved: hostelObj.approved,
      deprecated_approvalStatus: hostelObj.approvalStatus,
      allFields: Object.keys(hostelObj),
      fullDocument: hostelObj
    };

    console.log('Diagnostics:', JSON.stringify(diagnostics, null, 2));

    res.json({
      success: true,
      diagnostics
    });
  } catch (err) {
    console.error('Debug error:', err);
    res.status(500).json({ success: false, message: err.message });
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
    if (updates.imageUrls && updates.imageUrls.length > 0) {
      updates.images = updates.imageUrls;
      delete updates.imageUrls;
    } else if (updates.existingImages) {
      // If no new images, keep the existing ones
      try {
        updates.images = JSON.parse(updates.existingImages);
      } catch (e) {
        // If parsing fails, keep current images
        updates.images = hostel.images;
      }
      delete updates.existingImages;
    } else {
      // If neither new nor existing images specified, preserve current images
      updates.images = hostel.images;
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

// GET /api/hostels/pending (admin only - get pending hostels for approval)
export const getPendingHostels = async (req, res) => {
  try {
    const hostels = await Hostel.find({ status: 'pending' })
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: hostels.length,
      hostels,
    });
  } catch (err) {
    console.error('Get pending hostels error:', err);
    res.status(500).json({ success: false, message: 'Server error while fetching pending hostels' });
  }
};

// ADMIN: GET /api/hostels/repair/missing-status (fix hostels without status field)
export const repairMissingStatus = async (req, res) => {
  try {
    // Find hostels without status field
    const hostelsWithoutStatus = await Hostel.find({ status: { $exists: false } });
    console.log(`Found ${hostelsWithoutStatus.length} hostels without status field`);

    if (hostelsWithoutStatus.length > 0) {
      // Update all of them to have status='pending'
      const result = await Hostel.updateMany(
        { status: { $exists: false } },
        { $set: { status: 'pending' } }
      );
      console.log(`Updated ${result.modifiedCount} hostel records`);
    }

    // Also lowercase any non-lowercase status values
    const result2 = await Hostel.updateMany(
      { status: /[A-Z]/ },  // Find any with uppercase letters
      [{ $set: { status: { $toLower: '$status' } } }]  // MongoDB aggregation to lowercase
    );

    res.json({
      success: true,
      message: `Repair complete. Fixed ${hostelsWithoutStatus.length} hostels without status field.`,
      details: {
        hostelsWithoutStatus: hostelsWithoutStatus.length,
        lowercased: result2.modifiedCount
      }
    });
  } catch (err) {
    console.error('Repair status error:', err);
    res.status(500).json({ success: false, message: 'Error during repair' });
  }
};