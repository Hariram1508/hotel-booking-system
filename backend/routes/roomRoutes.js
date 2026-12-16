const express = require('express');
const router = express.Router();
const {
  getRooms,
  getAvailableRooms,
  getRoomById,
  createRoom,
  deleteRoom,
} = require('../controllers/roomController');

router.route('/').get(getRooms).post(createRoom);
// Must be defined before "/:id" so "available" is not treated as an id
router.get('/available', getAvailableRooms);
router.route('/:id').get(getRoomById).delete(deleteRoom);

module.exports = router;
