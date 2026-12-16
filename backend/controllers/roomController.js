const Room = require('../models/Room');
const Booking = require('../models/Booking');
const { parseDateOnly, parseGuestCount } = require('../utils/bookingValidation');

// GET /api/rooms?type=Suite
exports.getRooms = async (req, res, next) => {
  try {
    const filter = { isAvailable: true };
    if (req.query.type) filter.type = req.query.type;
    const rooms = await Room.find(filter).sort({ pricePerNight: 1 });
    res.json(rooms);
  } catch (err) {
    next(err);
  }
};

// GET /api/rooms/available?checkIn=2026-01-10&checkOut=2026-01-12&guests=2
exports.getAvailableRooms = async (req, res, next) => {
  try {
    const { checkIn, checkOut, guests = 1 } = req.query;
    if (!checkIn || !checkOut) {
      return res.status(400).json({ message: 'checkIn and checkOut are required' });
    }

    const inDate = parseDateOnly(checkIn);
    const outDate = parseDateOnly(checkOut);
    if (!inDate || !outDate || outDate <= inDate) {
      return res.status(400).json({ message: 'Invalid date range' });
    }

    const guestCount = parseGuestCount(guests);
    if (guestCount === null) {
      return res.status(400).json({ message: 'Guests must be a whole number between 1 and 10' });
    }

    // Rooms that already have a confirmed booking overlapping the requested dates
    const bookedRoomIds = await Booking.distinct('room', {
      status: 'confirmed',
      checkIn: { $lt: outDate },
      checkOut: { $gt: inDate },
    });

    const rooms = await Room.find({
      _id: { $nin: bookedRoomIds },
      isAvailable: true,
      capacity: { $gte: guestCount },
    }).sort({ pricePerNight: 1 });

    res.json(rooms);
  } catch (err) {
    next(err);
  }
};

// GET /api/rooms/:id
exports.getRoomById = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    res.json(room);
  } catch (err) {
    next(err);
  }
};

// POST /api/rooms
exports.createRoom = async (req, res, next) => {
  try {
    const room = await Room.create(req.body);
    res.status(201).json(room);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/rooms/:id
exports.deleteRoom = async (req, res, next) => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    res.json({ message: 'Room deleted' });
  } catch (err) {
    next(err);
  }
};
