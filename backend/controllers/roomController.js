const Room = require('../models/Room');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const { parseDateOnly, parseGuestCount, isValidEmail } = require('../utils/bookingValidation');

const buildRoomQueryFilter = (query, baseFilter = {}) => {
  const filter = { ...baseFilter };

  if (query.type) filter.type = query.type;

  const minPrice = Number(query.minPrice);
  const maxPrice = Number(query.maxPrice);
  if (!Number.isNaN(minPrice) && minPrice >= 0 && query.minPrice !== '') {
    filter.pricePerNight = { ...(filter.pricePerNight || {}), $gte: minPrice };
  }
  if (!Number.isNaN(maxPrice) && maxPrice >= 0 && query.maxPrice !== '') {
    filter.pricePerNight = { ...(filter.pricePerNight || {}), $lte: maxPrice };
  }

  if (typeof query.amenity === 'string' && query.amenity.trim()) {
    filter.amenities = { $in: [new RegExp(`^${escapeRegex(query.amenity.trim())}$`, 'i')] };
  }

  if (typeof query.search === 'string' && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { type: regex }, { amenities: regex }];
  }

  return filter;
};

const getRoomSortOption = (sortKey) => {
  switch (sortKey) {
    case 'price_desc':
      return { pricePerNight: -1 };
    case 'capacity_desc':
      return { capacity: -1, pricePerNight: 1 };
    case 'rating_desc':
      return { averageRating: -1, reviewCount: -1, pricePerNight: 1 };
    case 'price_asc':
    default:
      return { pricePerNight: 1 };
  }
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/rooms?type=Suite&minPrice=1000&maxPrice=5000&search=...&sort=price_asc
exports.getRooms = async (req, res, next) => {
  try {
    const filter = buildRoomQueryFilter(req.query, { isAvailable: true });
    const sort = getRoomSortOption(req.query.sort);
    const rooms = await Room.find(filter).sort(sort);
    res.json(rooms);
  } catch (err) {
    next(err);
  }
};

// GET /api/rooms/admin/all (admin)
exports.getAdminRooms = async (req, res, next) => {
  try {
    const rooms = await Room.find({}).sort({ createdAt: -1 });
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

    // Rooms that already have an active booking overlapping the requested dates
    const bookedRoomIds = await Booking.distinct('room', {
      status: { $in: ['confirmed', 'checked_in'] },
      checkIn: { $lt: outDate },
      checkOut: { $gt: inDate },
    });

    const filter = buildRoomQueryFilter(req.query, {
      _id: { $nin: bookedRoomIds },
      isAvailable: true,
      capacity: { $gte: guestCount },
    });

    const rooms = await Room.find(filter).sort(getRoomSortOption(req.query.sort));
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

// GET /api/rooms/:id/booked-dates
exports.getRoomBookedDates = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id).select('_id');
    if (!room) return res.status(404).json({ message: 'Room not found' });

    const todayStart = new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`);
    const bookings = await Booking.find({
      room: room._id,
      status: { $in: ['confirmed', 'checked_in'] },
      checkOut: { $gt: todayStart },
    })
      .select('checkIn checkOut')
      .sort({ checkIn: 1 });

    res.json(
      bookings.map((b) => ({
        checkIn: b.checkIn.toISOString().slice(0, 10),
        checkOut: b.checkOut.toISOString().slice(0, 10),
      }))
    );
  } catch (err) {
    next(err);
  }
};

// GET /api/rooms/:id/reviews
exports.getRoomReviews = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id).select('_id averageRating reviewCount');
    if (!room) return res.status(404).json({ message: 'Room not found' });

    const reviews = await Review.find({ room: room._id }).sort({ createdAt: -1 }).limit(30);
    res.json({
      averageRating: room.averageRating || 0,
      reviewCount: room.reviewCount || 0,
      reviews,
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/rooms/:id/reviews
exports.createRoomReview = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });

    const guestName = typeof req.body?.guestName === 'string' ? req.body.guestName.trim() : '';
    const guestEmail =
      typeof req.body?.guestEmail === 'string' ? req.body.guestEmail.trim().toLowerCase() : '';
    const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim() : '';
    const rating = Number(req.body?.rating);

    if (!guestName || !guestEmail || !comment) {
      return res.status(400).json({ message: 'Name, email, and review comment are required' });
    }
    if (!isValidEmail(guestEmail)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be a whole number from 1 to 5' });
    }

    const review = await Review.create({
      room: room._id,
      guestName,
      guestEmail,
      rating,
      comment,
    });

    const stats = await Review.aggregate([
      { $match: { room: room._id } },
      {
        $group: {
          _id: '$room',
          averageRating: { $avg: '$rating' },
          reviewCount: { $sum: 1 },
        },
      },
    ]);

    const averageRating = stats[0] ? Math.round(stats[0].averageRating * 10) / 10 : rating;
    const reviewCount = stats[0] ? stats[0].reviewCount : 1;

    room.averageRating = averageRating;
    room.reviewCount = reviewCount;
    await room.save();

    res.status(201).json({ review, averageRating, reviewCount });
  } catch (err) {
    next(err);
  }
};

// POST /api/rooms (admin)
exports.createRoom = async (req, res, next) => {
  try {
    const room = await Room.create(req.body);
    res.status(201).json(room);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/rooms/:id (admin)
exports.updateRoom = async (req, res, next) => {
  try {
    const allowedFields = [
      'name',
      'type',
      'description',
      'pricePerNight',
      'capacity',
      'amenities',
      'image',
      'images',
      'bedType',
      'sizeSqFt',
      'isAvailable',
    ];
    const updates = {};
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body || {}, field)) {
        updates[field] = req.body[field];
      }
    }

    const room = await Room.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!room) return res.status(404).json({ message: 'Room not found' });
    res.json(room);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/rooms/:id (admin)
exports.deleteRoom = async (req, res, next) => {
  try {
    const todayStart = new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`);
    const activeBooking = await Booking.findOne({
      room: req.params.id,
      status: { $in: ['confirmed', 'checked_in'] },
      checkOut: { $gt: todayStart },
    });

    if (activeBooking) {
      return res.status(409).json({
        message: 'Cannot delete a room with active upcoming bookings. Mark it unavailable instead.',
      });
    }

    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    res.json({ message: 'Room deleted' });
  } catch (err) {
    next(err);
  }
};
