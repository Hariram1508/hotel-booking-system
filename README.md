# 🏨 StayEasy - Hotel Booking System

A full-stack hotel booking application.

**Tech Stack:** React (Vite) · Tailwind CSS · Node.js · Express.js · MongoDB (Mongoose)

## Features
- Search rooms by check-in / check-out dates and number of guests
- Real-time availability check (no double booking)
- Automatic price calculation (nights × price per night)
- View and cancel bookings by email
- Admin panel to add and delete rooms

## Project Structure
```
hotel-booking-system/
├── backend/            # Express + MongoDB API
│   ├── config/         # Database connection
│   ├── controllers/    # Business logic
│   ├── middleware/     # Error handler
│   ├── models/         # Mongoose schemas
│   ├── routes/         # API routes
│   ├── utils/          # Seed script
│   └── server.js       # Entry point
└── frontend/           # React + Tailwind (Vite)
    └── src/
        ├── components/
        ├── pages/
        └── services/   # Axios API calls
```

## Local Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env      # then put your MONGO_URI
npm run seed              # adds sample rooms (optional)
npm run dev               # runs on http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev               # runs on http://localhost:5173
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/rooms | List all rooms (optional `?type=`) |
| GET | /api/rooms/available?checkIn&checkOut&guests | Rooms free for given dates |
| GET | /api/rooms/:id | Room details |
| POST | /api/rooms | Create room (admin) |
| DELETE | /api/rooms/:id | Delete room (admin) |
| POST | /api/bookings | Create booking |
| GET | /api/bookings?email= | Bookings of a guest |
| PATCH | /api/bookings/:id/cancel | Cancel booking |

## Notes
- The admin panel has no login in this version. For production, add JWT authentication to the admin routes.
