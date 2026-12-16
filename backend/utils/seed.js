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
];

(async () => {
  await connectDB();
  await Room.deleteMany({});
  await Room.insertMany(rooms);
  console.log(`Seeded ${rooms.length} rooms`);
  process.exit(0);
})();
