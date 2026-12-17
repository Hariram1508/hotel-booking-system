require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const connectDB = require('../config/db');
const Room = require('../models/Room');
const User = require('../models/User');
const { hashPassword } = require('../utils/auth');

const rooms = [
  {
    name: 'Cozy Single Room',
    type: 'Single',
    description:
      'A serene, thoughtfully lit solo retreat with a workspace, rain shower, and skyline views.',
    pricePerNight: 1500,
    capacity: 1,
    bedType: '1 Twin XL Bed',
    sizeSqFt: 240,
    amenities: ['Wi-Fi', 'AC', 'Smart TV', 'Work Desk', 'Coffee Maker'],
    image:
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    name: 'Classic Double Room',
    type: 'Double',
    description:
      'Spacious room featuring a plush queen bed, curated lighting, and a stocked mini bar — ideal for couples.',
    pricePerNight: 2500,
    capacity: 2,
    bedType: '1 Queen Bed',
    sizeSqFt: 340,
    amenities: ['Wi-Fi', 'AC', 'Smart TV', 'Mini Bar', 'Room Service'],
    image:
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    name: 'Deluxe Family Room',
    type: 'Deluxe',
    description:
      'Two plush beds, a lounging sofa, and a sunlit private balcony designed for effortless family stays.',
    pricePerNight: 4000,
    capacity: 4,
    bedType: '2 Queen Beds',
    sizeSqFt: 480,
    amenities: ['Wi-Fi', 'AC', 'Smart TV', 'Breakfast', 'Balcony'],
    image:
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    name: 'Royal Suite',
    type: 'Suite',
    description:
      'Luxury sanctuary with a separate living salon, soaking jacuzzi, complimentary breakfast, and panoramic sea views.',
    pricePerNight: 8000,
    capacity: 3,
    bedType: '1 King Bed + Lounge',
    sizeSqFt: 720,
    amenities: ['Wi-Fi', 'AC', 'Jacuzzi', 'Sea View', 'Breakfast'],
    image:
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    name: 'Garden View Twin Room',
    type: 'Double',
    description:
      'A bright, airy twin room overlooking lush landscaped gardens with morning sun and quiet courtyard access.',
    pricePerNight: 2800,
    capacity: 2,
    bedType: '2 Twin Beds',
    sizeSqFt: 360,
    amenities: ['Wi-Fi', 'AC', 'Smart TV', 'Garden View', 'Breakfast'],
    image:
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Family Comfort Room',
    type: 'Deluxe',
    description:
      'A roomy family stay with extra lounge space, sofa bed, and warm timber accents to relax together.',
    pricePerNight: 4500,
    capacity: 5,
    bedType: '2 Double Beds + Sofa Bed',
    sizeSqFt: 540,
    amenities: ['Wi-Fi', 'AC', 'Smart TV', 'Breakfast', 'Sofa Bed'],
    image:
      'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Executive City Suite',
    type: 'Suite',
    description:
      'An architectural corner suite with floor-to-ceiling city views, dining nook, and evening turndown service.',
    pricePerNight: 9500,
    capacity: 3,
    bedType: '1 King Bed',
    sizeSqFt: 780,
    amenities: ['Wi-Fi', 'AC', 'Smart TV', 'City View', 'Breakfast', 'Mini Bar'],
    image:
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Budget Comfort Single',
    type: 'Single',
    description:
      'A practical, crisp option for solo city breaks with high-speed Wi-Fi and blackout curtains.',
    pricePerNight: 1800,
    capacity: 1,
    bedType: '1 Single Bed',
    sizeSqFt: 220,
    amenities: ['Wi-Fi', 'AC', 'Smart TV'],
    image:
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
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

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@stayeasy.com').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';
  const adminName = (process.env.ADMIN_NAME || 'StayEasy Admin').trim();

  await User.findOneAndUpdate(
    { email: adminEmail },
    {
      $setOnInsert: {
        name: adminName,
        email: adminEmail,
        passwordHash: hashPassword(adminPassword),
        role: 'admin',
      },
    },
    { upsert: true }
  );

  console.log(
    `Added ${result.upsertedCount} rooms; ${result.matchedCount} already existed. Admin ready: ${adminEmail}`
  );
  process.exit(0);
})();
