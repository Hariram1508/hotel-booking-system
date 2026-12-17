const express = require('express');
const router = express.Router();
const {
  createBooking,
  validatePromo,
  getBookingsByEmail,
  cancelBooking,
  getAllBookingsAdmin,
  updateBookingStatusAdmin,
} = require('../controllers/bookingController');
const { requireAdmin } = require('../middleware/authMiddleware');

router.route('/').get(getBookingsByEmail).post(createBooking);
router.get('/validate-promo', validatePromo);
router.get('/admin/all', requireAdmin, getAllBookingsAdmin);
router.patch('/admin/:id/status', requireAdmin, updateBookingStatusAdmin);
router.patch('/:id/cancel', cancelBooking);

module.exports = router;
