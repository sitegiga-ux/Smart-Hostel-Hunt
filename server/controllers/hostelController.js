import Hostel from '../models/Hostel.js';

// POST /api/hostels  (owner only)
export const createHostel = async (req, res) => {
  try {
    const { name, city, address, minRent, maxRent, genderPolicy, facilities } =
      req.body;

    // Field-wise validation
    if (!name) {
      return res.status(400).json({ message: 'Name is required' });
    }
    if (!city) {
      return res.status(400).json({ message: 'City is required' });
    }
    if (!address) {
      return res.status(400).json({ message: 'Address is required' });
    }
    if (minRent == null) {
      return res.status(400).json({ message: 'minRent is required' });
    }
    if (maxRent == null) {
      return res.status(400).json({ message: 'maxRent is required' });
    }

    const hostel = await Hostel.create({
      owner: req.user._id,
      name,
      city,
      address,
      minRent,
      maxRent,
      genderPolicy,
      facilities,
    });

    res.status(201).json({
      success: true,
      hostel,
    });
  } catch (err) {
    console.error('Create hostel error:', err);
    res.status(500).json({ message: 'Server error while creating hostel' });
  }
};

// GET /api/hostels  (public - list with filters)
export const getHostels = async (req, res) => {
  try {
    const { city, minRent, maxRent, genderPolicy, status } = req.query;

    const filter = {};

    if (city) filter.city = city;
    if (genderPolicy) filter.genderPolicy = genderPolicy;
    if (status) filter.status = status; // students ke liye usually "approved"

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
    res.status(500).json({ message: 'Server error while fetching hostels' });
  }
};

// PUT /api/hostels/:id/approve  (admin only)
export const approveHostel = async (req, res) => {
  try {
    const { status } = req.body; // "approved" or "rejected"

    if (!['approved', 'rejected'].includes(status)) {
      return res
        .status(400)
        .json({ message: 'Status must be approved or rejected' });
    }

    const hostel = await Hostel.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!hostel) {
      return res.status(404).json({ message: 'Hostel not found' });
    }

    res.json({
      success: true,
      hostel,
    });
  } catch (err) {
    console.error('Approve hostel error:', err);
    res.status(500).json({ message: 'Server error while updating hostel' });
  }
};
