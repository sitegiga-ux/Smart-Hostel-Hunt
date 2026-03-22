// server/controllers/roomController.js
import Room from '../models/Room.js';
import Hostel from '../models/Hostel.js';

// POST /api/rooms → Owner creates room (owner only)
export const createRoom = async (req, res) => {
  try {
    const { 
      hostelId, 
      roomNumber, 
      roomType, 
      capacity, 
      monthlyRent, 
      facilities,
      imageUrls // 👈 Cloudinary URLs from middleware
    } = req.body;

    if (!hostelId || !roomNumber || !capacity || !monthlyRent) {
      return res.status(400).json({
        success: false,
        message: 'Hostel, room number, capacity, and rent are required',
      });
    }

    // Verify hostel belongs to owner
    const hostel = await Hostel.findById(hostelId);
    if (!hostel || hostel.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to add rooms to this hostel',
      });
    }

    const room = await Room.create({
      hostel: hostelId,
      roomNumber,
      roomType: roomType || 'shared',
      capacity,
      monthlyRent,
      facilities: facilities || [],
      images: imageUrls || [], // 👈 Add images from Cloudinary
    });

    res.status(201).json({ success: true, room });
  } catch (err) {
    console.error('Create room error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/rooms/hostel/:hostelId → Get all rooms for a hostel
export const getRoomsByHostel = async (req, res) => {
  try {
    const { hostelId } = req.params;
    const { available } = req.query;

    console.log(`\n🔍 === GET ROOMS FOR HOSTEL ===`);
    console.log(`  Hostel ID: ${hostelId}`);
    console.log(`  Filter available: ${available}`);

    const filter = { hostel: hostelId };
    if (available === 'true') {
      filter.status = 'available';
    }

    const rooms = await Room.find(filter)
      .populate('reviews', 'rating comment title createdAt')
      .populate('owner', 'name email phone')
      .sort({ roomNumber: 1 });

    console.log(`  Found ${rooms.length} rooms`);
    console.log(`✅ Returning rooms\n`);

    res.json({ success: true, rooms });
  } catch (err) {
    console.error('Get rooms error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/rooms/:roomId → Get single room details
export const getRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.roomId)
      .populate('hostel', 'name city address')
      .populate('reviews', 'rating comment title student createdAt')
      .populate('owner', 'name email phone');

    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    res.json({ success: true, room });
  } catch (err) {
    console.error('Get room error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT /api/rooms/:roomId → Update room (owner only)
export const updateRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.roomId);

    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    const hostel = await Hostel.findById(room.hostel);
    if (hostel.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this room',
      });
    }

    const { 
      roomNumber, 
      capacity, 
      monthlyRent, 
      facilities, 
      currentOccupancy, 
      status,
      imageUrls // 👈 Handle image updates
    } = req.body;

    if (roomNumber) room.roomNumber = roomNumber;
    if (capacity) room.capacity = capacity;
    if (monthlyRent) room.monthlyRent = monthlyRent;
    if (facilities) room.facilities = facilities;
    if (currentOccupancy !== undefined) room.currentOccupancy = currentOccupancy;
    if (status) room.status = status;
    if (imageUrls) room.images = imageUrls; // 👈 Update images

    await room.save();

    res.json({ success: true, room, message: 'Room updated successfully' });
  } catch (err) {
    console.error('Update room error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// DELETE /api/rooms/:roomId → Delete room (owner only)
export const deleteRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.roomId);

    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    const hostel = await Hostel.findById(room.hostel);
    if (hostel.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this room',
      });
    }

    await Room.findByIdAndDelete(req.params.roomId);

    res.json({ success: true, message: 'Room deleted successfully' });
  } catch (err) {
    console.error('Delete room error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};