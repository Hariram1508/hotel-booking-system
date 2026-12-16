require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const connectDB = require('../config/db');
const Room = require('../models/Room');

const rooms = [
  {
    name: 'Cozy Single Room',
    type: 'Single',
    description: 'A comfortable room for solo travellers with a city view.',
    pricePerNight: 1500,
    capacity: 1,
    amenities: ['Wi-Fi', 'AC', 'TV'],
    image: 'https://picsum.photos/seed/single/800/500',
  },
  {
    name: 'Classic Double Room',
    type: 'Double',
    description: 'Spacious room with a queen bed, perfect for couples.',
    pricePerNight: 2500,
    capacity: 2,
    amenities: ['Wi-Fi', 'AC', 'TV', 'Mini Bar'],
    image: 'https://picsum.photos/seed/double/800/500',
  },
  {
    name: 'Deluxe Family Room',
    type: 'Deluxe',
    description: 'Two beds and a sofa, great for families with kids.',
    pricePerNight: 4000,
    capacity: 4,
    amenities: ['Wi-Fi', 'AC', 'TV', 'Breakfast', 'Balcony'],
    image: 'https://picsum.photos/seed/deluxe/800/500',
  },
  {
    name: 'Royal Suite',
    type: 'Suite',
    description: 'Luxury suite with living area, jacuzzi and sea view.',
    pricePerNight: 8000,
    capacity: 3,
    amenities: ['Wi-Fi', 'AC', 'Jacuzzi', 'Sea View', 'Breakfast'],
    image: 'https://picsum.photos/seed/suite/800/500',
  },
  {
    name: 'Garden View Twin Room',
    type: 'Double',
    description: 'A bright twin room overlooking the hotel garden.',
    pricePerNight: 2800,
    capacity: 2,
    amenities: ['Wi-Fi', 'AC', 'TV', 'Garden View'],
    image: 'https://picsum.photos/seed/garden-twin/800/500',
  },
  {
    name: 'Family Comfort Room',
    type: 'Deluxe',
    description: 'A roomy family stay with extra space to relax together.',
    pricePerNight: 4500,
    capacity: 5,
    amenities: ['Wi-Fi', 'AC', 'TV', 'Breakfast', 'Sofa Bed'],
    image: 'https://picsum.photos/seed/family-comfort/800/500',
  },
  {
    name: 'Executive City Suite',
    type: 'Suite',
    description: 'An elegant suite with a separate lounge and city views.',
    pricePerNight: 9500,
    capacity: 3,
    amenities: ['Wi-Fi', 'AC', 'TV', 'City View', 'Breakfast', 'Mini Bar'],
    image: 'https://picsum.photos/seed/executive-city/800/500',
  },
  {
    name: 'Budget Comfort Single',
    type: 'Single',
    description: 'A practical, comfortable option for solo city breaks.',
    pricePerNight: 1800,
    capacity: 1,
    amenities: ['Wi-Fi', 'AC', 'TV'],
    image: 'https://picsum.photos/seed/budget-single/800/500',
  },
];

(async () => {
  await connectDB();
  const result = await Room.bulkWrite(
    rooms.map((room) => ({
      updateOne: {
        filter: { name: room.name },
        update: { $setOnInsert: room },
        upsert: true,
      },
    }))
  );
  console.log(`Added ${result.upsertedCount} rooms; ${result.matchedCount} already existed`);
  process.exit(0);
})();
