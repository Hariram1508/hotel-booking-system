const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['Single', 'Double', 'Suite', 'Deluxe'],
      required: true,
    },
    description: { type: String, default: '' },
    pricePerNight: { type: Number, required: true, min: 0 },
    capacity: { type: Number, required: true, min: 1, max: 10 },
    amenities: [String],
    image: { type: String, default: '' },
    images: { type: [String], default: [] },
    bedType: { type: String, default: '' },
    sizeSqFt: { type: Number, min: 0 },
    isAvailable: { type: Boolean, default: true },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Room', roomSchema);
