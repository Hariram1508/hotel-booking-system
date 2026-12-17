import axios from 'axios';

export const ADMIN_TOKEN_KEY = 'stayeasy_admin_token';

const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim();
const baseURL = rawApiUrl
  ? `${rawApiUrl.replace(/\/+$/, '').replace(/\/api$/, '')}/api`
  : '/api';

const api = axios.create({
  baseURL,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const loginAdmin = (credentials) =>
  api.post('/auth/login', credentials).then((r) => r.data);
export const getCurrentUser = () => api.get('/auth/me').then((r) => r.data);

// Rooms (public)
export const getRooms = (params) => api.get('/rooms', { params }).then((r) => r.data);
export const getRoom = (id) => api.get(`/rooms/${id}`).then((r) => r.data);
export const searchAvailable = (params) =>
  api.get('/rooms/available', { params }).then((r) => r.data);
export const getRoomBookedDates = (id) =>
  api.get(`/rooms/${id}/booked-dates`).then((r) => r.data);
export const getRoomReviews = (id) =>
  api.get(`/rooms/${id}/reviews`).then((r) => r.data);
export const createRoomReview = (id, data) =>
  api.post(`/rooms/${id}/reviews`, data).then((r) => r.data);

// Rooms (admin)
export const getAdminRooms = () => api.get('/rooms/admin/all').then((r) => r.data);
export const createRoom = (data) => api.post('/rooms', data).then((r) => r.data);
export const updateRoom = (id, data) => api.patch(`/rooms/${id}`, data).then((r) => r.data);
export const deleteRoom = (id) => api.delete(`/rooms/${id}`).then((r) => r.data);

// Bookings (public)
export const createBooking = (data) => api.post('/bookings', data).then((r) => r.data);
export const validatePromo = (code, subtotal) =>
  api.get('/bookings/validate-promo', { params: { code, subtotal } }).then((r) => r.data);
export const getBookings = (email, ref) =>
  api.get('/bookings', { params: { email, ...(ref ? { ref } : {}) } }).then((r) => r.data);
export const cancelBooking = (id) =>
  api.patch(`/bookings/${id}/cancel`).then((r) => r.data);

// Bookings (admin)
export const getAdminBookings = (params) =>
  api.get('/bookings/admin/all', { params }).then((r) => r.data);
export const updateBookingStatus = (id, status) =>
  api.patch(`/bookings/admin/${id}/status`, { status }).then((r) => r.data);
