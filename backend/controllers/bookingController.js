const Booking = require('../models/Booking');
const Room = require('../models/Room');
const {
  parseDateOnly,
  parseGuestCount,
  isValidEmail,
} = require('../utils/bookingValidation');

const ONE_DAY = 1000 * 60 * 60 * 24;

// POST /api/bookings
exports.createBooking = async (req, res, next) => {
  try {
    const { roomId, guestName, guestEmail, guestPhone, checkIn, checkOut, guests = 1 } =
      req.body || {};
    const name = typeof guestName === 'string' ? guestName.trim() : '';
    const email = typeof guestEmail === 'string' ? guestEmail.trim().toLowerCase() : '';

    if (!roomId || !name || !email || !checkIn || !checkOut) {
      return res.status(400).json({ message: 'Please fill all required fields' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    const inDate = parseDateOnly(checkIn);
    const outDate = parseDateOnly(checkOut);
    if (!inDate || !outDate) {
      return res.status(400).json({ message: 'Invalid dates' });
    }

    const guestCount = parseGuestCount(guests);
    if (guestCount === null) {
      return res.status(400).json({ message: 'Guests must be a whole number between 1 and 10' });
    }

    const today = new Date().toISOString().slice(0, 10);
    if (checkIn < today) {
      return res.status(400).json({ message: 'Check-in cannot be in the past' });
    }
    if (outDate <= inDate) {
      return res.status(400).json({ message: 'Check-out must be after check-in' });
    }

    const room = await Room.findById(roomId);
    if (!room || !room.isAvailable) {
      return res.status(404).json({ message: 'Room not found or unavailable' });
    }

    if (guestCount > room.capacity) {
      return res.status(400).json({ message: `This room allows maximum ${room.capacity} guests` });
    }

    // Double-booking check
    const conflict = await Booking.findOne({
      room: room._id,
      status: 'confirmed',
      checkIn: { $lt: outDate },
      checkOut: { $gt: inDate },
    });
    if (conflict) {
      return res.status(409).json({ message: 'Room is already booked for the selected dates' });
    }

    const nights = Math.round((outDate - inDate) / ONE_DAY);
    const booking = await Booking.create({
      room: room._id,
      guestName: name,
      guestEmail: email,
      guestPhone: typeof guestPhone === 'string' ? guestPhone.trim() : '',
      checkIn: inDate,
      checkOut: outDate,
      guests: guestCount,
      totalPrice: nights * room.pricePerNight,
    });

    res.status(201).json(booking);
  } catch (err) {
    next(err);
  }
};

// GET /api/bookings?email=guest@mail.com
exports.getBookingsByEmail = async (req, res, next) => {
  try {
    const email =
      typeof req.query.email === 'string' ? req.query.email.trim().toLowerCase() : '';
    if (!email) return res.status(400).json({ message: 'Email is required' });
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    const bookings = await Booking.find({ guestEmail: email })
      .populate('room', 'name type image')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/bookings/:id/cancel
exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking is already cancelled' });
    }

    booking.status = 'cancelled';
    await booking.save();
    res.json(booking);
  } catch (err) {
    next(err);
  }
};
