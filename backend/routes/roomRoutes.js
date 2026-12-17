const express = require('express');
const router = express.Router();
const {
  getRooms,
  getAdminRooms,
  getAvailableRooms,
  getRoomById,
  getRoomBookedDates,
  getRoomReviews,
  createRoomReview,
  createRoom,
  updateRoom,
  deleteRoom,
} = require('../controllers/roomController');
const { requireAdmin } = require('../middleware/authMiddleware');

router.route('/').get(getRooms).post(requireAdmin, createRoom);
// Must be defined before "/:id" so static segments are not treated as an id
router.get('/available', getAvailableRooms);
router.get('/admin/all', requireAdmin, getAdminRooms);
router.get('/:id/booked-dates', getRoomBookedDates);
router.route('/:id/reviews').get(getRoomReviews).post(createRoomReview);
router
  .route('/:id')
  .get(getRoomById)
  .patch(requireAdmin, updateRoom)
  .delete(requireAdmin, deleteRoom);

module.exports = router;
