const express = require('express');
const router = express.Router();
const {
  createBooking,
  getBookingsByEmail,
  cancelBooking,
} = require('../controllers/bookingController');

router.route('/').get(getBookingsByEmail).post(createBooking);
router.patch('/:id/cancel', cancelBooking);

module.exports = router;
