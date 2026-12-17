const Booking = require('../models/Booking');
const Room = require('../models/Room');
const {
  parseDateOnly,
  parseGuestCount,
  isValidEmail,
  calculateBookingPricing,
  generateBookingRef,
  PROMO_CODES,
} = require('../utils/bookingValidation');

const ONE_DAY = 1000 * 60 * 60 * 24;

// POST /api/bookings
exports.createBooking = async (req, res, next) => {
  try {
    const {
      roomId,
      guestName,
      guestEmail,
      guestPhone,
      checkIn,
      checkOut,
      guests = 1,
      promoCode = '',
      specialRequests = '',
      paymentMethod = 'pay_at_hotel',
    } = req.body || {};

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
      status: { $in: ['confirmed', 'checked_in'] },
      checkIn: { $lt: outDate },
      checkOut: { $gt: inDate },
    });
    if (conflict) {
      return res.status(409).json({ message: 'Room is already booked for the selected dates' });
    }

    const nights = Math.round((outDate - inDate) / ONE_DAY);
    const pricing = calculateBookingPricing({
      pricePerNight: room.pricePerNight,
      nights,
      promoCode,
    });
    if (pricing.promoError) {
      return res.status(400).json({ message: pricing.promoError });
    }

    const validPaymentMethod =
      paymentMethod === 'online_demo' ? 'online_demo' : 'pay_at_hotel';

    const booking = await Booking.create({
      bookingRef: generateBookingRef(),
      room: room._id,
      guestName: name,
      guestEmail: email,
      guestPhone: typeof guestPhone === 'string' ? guestPhone.trim() : '',
      checkIn: inDate,
      checkOut: outDate,
      nights: pricing.nights,
      guests: guestCount,
      subtotal: pricing.subtotal,
      discountAmount: pricing.discountAmount,
      taxAmount: pricing.taxAmount,
      promoCode: pricing.appliedPromoCode,
      totalPrice: pricing.totalPrice,
      specialRequests: typeof specialRequests === 'string' ? specialRequests.trim().slice(0, 500) : '',
      paymentMethod: validPaymentMethod,
      paymentStatus: validPaymentMethod === 'online_demo' ? 'paid' : 'pending',
    });

    await booking.populate('room', 'name type image pricePerNight');
    res.status(201).json(booking);
  } catch (err) {
    next(err);
  }
};

// GET /api/bookings/validate-promo?code=WELCOME10&subtotal=5000
exports.validatePromo = (req, res) => {
  const code = typeof req.query.code === 'string' ? req.query.code.trim().toUpperCase() : '';
  const subtotal = Number(req.query.subtotal || 0);

  if (!code) {
    return res.status(400).json({ message: 'Promo code is required' });
  }
  const promo = PROMO_CODES[code];
  if (!promo) {
    return res.status(404).json({ message: 'Invalid promo code. Try WELCOME10 or STAY500.' });
  }
  if (!Number.isNaN(subtotal) && subtotal > 0 && subtotal < promo.minSubtotal) {
    return res.status(400).json({
      message: `${promo.code} requires a minimum stay subtotal of ₹${promo.minSubtotal.toLocaleString('en-IN')}`,
    });
  }

  res.json({
    code: promo.code,
    type: promo.type,
    value: promo.value,
    minSubtotal: promo.minSubtotal,
    description: promo.description,
  });
};

// GET /api/bookings?email=guest@mail.com&ref=SE-XXXXXX
exports.getBookingsByEmail = async (req, res, next) => {
  try {
    const email =
      typeof req.query.email === 'string' ? req.query.email.trim().toLowerCase() : '';
    const ref = typeof req.query.ref === 'string' ? req.query.ref.trim().toUpperCase() : '';

    if (!email) return res.status(400).json({ message: 'Email is required' });
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    const filter = { guestEmail: email };
    if (ref) filter.bookingRef = ref;

    const bookings = await Booking.find(filter)
      .populate('room', 'name type image pricePerNight')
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
    if (booking.status === 'completed') {
      return res.status(400).json({ message: 'Completed bookings cannot be cancelled' });
    }

    booking.status = 'cancelled';
    if (booking.paymentStatus === 'paid') {
      booking.paymentStatus = 'refunded';
    }
    await booking.save();
    res.json(booking);
  } catch (err) {
    next(err);
  }
};

// GET /api/bookings/admin/all (admin)
exports.getAllBookingsAdmin = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'all') {
      filter.status = req.query.status;
    }
    if (typeof req.query.search === 'string' && req.query.search.trim()) {
      const escaped = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ guestName: regex }, { guestEmail: regex }, { bookingRef: regex }];
    }

    const [bookings, allBookings] = await Promise.all([
      Booking.find(filter)
        .populate('room', 'name type image pricePerNight')
        .sort({ createdAt: -1 }),
      Booking.find({}).select('status totalPrice'),
    ]);

    const stats = allBookings.reduce(
      (acc, item) => {
        acc.totalBookings += 1;
        if (item.status === 'confirmed') acc.confirmedCount += 1;
        else if (item.status === 'checked_in') acc.checkedInCount += 1;
        else if (item.status === 'completed') acc.completedCount += 1;
        else if (item.status === 'cancelled') acc.cancelledCount += 1;

        if (item.status !== 'cancelled') {
          acc.totalRevenue += Number(item.totalPrice) || 0;
        }
        return acc;
      },
      {
        totalBookings: 0,
        confirmedCount: 0,
        checkedInCount: 0,
        completedCount: 0,
        cancelledCount: 0,
        totalRevenue: 0,
      }
    );

    res.json({ bookings, stats });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/bookings/admin/:id/status (admin)
exports.updateBookingStatusAdmin = async (req, res, next) => {
  try {
    const { status } = req.body || {};
    const validStatuses = ['confirmed', 'checked_in', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid booking status' });
    }

    const booking = await Booking.findById(req.params.id).populate(
      'room',
      'name type image pricePerNight'
    );
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    booking.status = status;
    if (status === 'cancelled' && booking.paymentStatus === 'paid') {
      booking.paymentStatus = 'refunded';
    } else if (status === 'completed' && booking.paymentStatus === 'pending') {
      booking.paymentStatus = 'paid';
    }

    await booking.save();
    res.json(booking);
  } catch (err) {
    next(err);
  }
};
