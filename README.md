# StayEasy - Hotel Booking System

A full-stack boutique hotel booking web application built with **React (Vite)**, **Tailwind CSS**, **Node.js**, **Express.js**, and **MongoDB (Mongoose)**.

## Features
- **Editorial Home & Live Search**: Search rooms by check-in/check-out dates, guests, and room type, with featured rooms and category browsing.
- **Rooms Discovery**: Filter by room type, keyword/amenity, max price, and sort by price, capacity, or rating.
- **Room Details & Availability Calendar**: Image gallery, specs, amenities, upcoming reserved date ranges, guest reviews & star ratings.
- **Smart Booking Flow**: Live conflict detection, promo codes (`WELCOME10`, `STAY500`), 12% GST price breakdown, special requests, payment options (`Pay at Hotel` / `Pay Now`), and booking reference (`SE-XXXXXX`).
- **Guest Portal (`My Bookings`)**: Look up reservations by email + optional reference code, filter by status, print/save receipts, and cancel reservations via confirmation modal.
- **Protected Admin Dashboard**: JWT-authenticated admin login (`admin@stayeasy.com` / `Admin@123` seeded in dev), revenue & occupancy stats, booking status management (`Check In`, `Complete`, `Cancel`), and full room inventory CRUD (`Add`, `Edit`, `Pause/Activate`, `Delete` with active-booking protection).

 Deployments 
 Vercel Live :https://hotel-booking-system-awjetexgx-harirams-projects.vercel.app/
 
 Render Live :https://hotel-booking-system-aucd.onrender.com

## Project Structure
```
hotel-booking-system/
├── backend/            # Express + MongoDB API
│   ├── config/         # Database connection
│   ├── controllers/    # Auth, Room, Booking business logic
│   ├── middleware/     # JWT auth & Error handler
│   ├── models/         # Room, Booking, Review, User schemas
│   ├── routes/         # API routes
│   ├── test/           # Node unit tests
│   ├── utils/          # Validation, pricing, crypto JWT & seed
│   └── server.js       # Entry point
└── frontend/           # React + Tailwind (Vite)
    └── src/
        ├── components/ # Navbar, RoomCard, BookingForm, ConfirmModal
        ├── pages/      # Home, Rooms, RoomDetails, MyBookings, Admin
        └── services/   # Axios API client with JWT interceptor
```

## Local Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env      # set MONGO_URI and JWT_SECRET
npm run seed              # seeds sample rooms + default admin user
npm run dev               # runs on http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env      # set VITE_API_URL=http://localhost:5000/api
npm run dev               # runs on http://localhost:5173
```

## API Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/login` | Public | Admin/user sign in (returns JWT) |
| GET | `/api/auth/me` | Auth | Verify current session |
| GET | `/api/rooms` | Public | List active rooms (`?type=&minPrice=&maxPrice=&search=&sort=`) |
| GET | `/api/rooms/available` | Public | Available rooms (`?checkIn=&checkOut=&guests=`) |
| GET | `/api/rooms/:id` | Public | Room details |
| GET | `/api/rooms/:id/booked-dates` | Public | Upcoming reserved date ranges |
| GET/POST | `/api/rooms/:id/reviews` | Public | Read or post guest reviews |
| GET | `/api/rooms/admin/all` | Admin | All rooms including paused ones |
| POST | `/api/rooms` | Admin | Create room |
| PATCH | `/api/rooms/:id` | Admin | Update room or toggle availability |
| DELETE | `/api/rooms/:id` | Admin | Delete room (blocked if active bookings exist) |
| POST | `/api/bookings` | Public | Create booking with promo & 12% GST |
| GET | `/api/bookings/validate-promo` | Public | Validate promo code |
| GET | `/api/bookings?email=&ref=` | Public | Guest bookings lookup |
| PATCH | `/api/bookings/:id/cancel` | Public | Cancel booking |
| GET | `/api/bookings/admin/all` | Admin | All bookings + revenue stats |
| PATCH | `/api/bookings/admin/:id/status` | Admin | Update booking status |
