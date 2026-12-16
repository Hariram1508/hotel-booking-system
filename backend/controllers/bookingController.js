const Booking = require('../models/Booking');
const Room = require('../models/Room');

const ONE_DAY = 1000 * 60 * 60 * 24;

// POST /api/bookings
exports.createBooking = async (req, res, next) => {
  try {
    const { roomId, guestName, guestEmail, guestPhone, checkIn, checkOut, guests = 1 } = req.body;

    if (!roomId || !guestName || !guestEmail || !checkIn || !checkOut) {
      return res.status(400).json({ message: 'Please fill all required fields' });
    }

    const inDate = new Date(checkIn);
    const outDate = new Date(checkOut);
    if (isNaN(inDate) || isNaN(outDate)) {
      return res.status(400).json({ message: 'Invalid dates' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (inDate < today) {
      return res.status(400).json({ message: 'Check-in cannot be in the past' });
    }
    if (outDate <= inDate) {
      return res.status(400).json({ message: 'Check-out must be after check-in' });
    }

    const room = await Room.findById(roomId);
    if (!room || !room.isAvailable) {
      return res.status(404).json({ message: 'Room not found or unavailable' });
    }

    if (Number(guests) > room.capacity) {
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
      guestName,
      guestEmail,
      guestPhone,
      checkIn: inDate,
      checkOut: outDate,
      guests: Number(guests),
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
    const { email } = req.query;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const bookings = await Booking.find({ guestEmail: email.toLowerCase() })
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
