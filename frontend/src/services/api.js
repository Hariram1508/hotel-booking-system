import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

export const getRooms = (params) => api.get('/rooms', { params }).then((r) => r.data);
export const getRoom = (id) => api.get(`/rooms/${id}`).then((r) => r.data);
export const searchAvailable = (params) =>
  api.get('/rooms/available', { params }).then((r) => r.data);
export const createRoom = (data) => api.post('/rooms', data).then((r) => r.data);
export const deleteRoom = (id) => api.delete(`/rooms/${id}`).then((r) => r.data);

export const createBooking = (data) => api.post('/bookings', data).then((r) => r.data);
export const getBookings = (email) =>
  api.get('/bookings', { params: { email } }).then((r) => r.data);
export const cancelBooking = (id) =>
  api.patch(`/bookings/${id}/cancel`).then((r) => r.data);
