import { useState } from 'react';
import { createBooking } from '../services/api';

const inputClass =
  'w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500';

export default function BookingForm({ room, initialCheckIn = '', initialCheckOut = '', initialGuests = 1 }) {
  const [form, setForm] = useState({
    checkIn: initialCheckIn,
    checkOut: initialCheckOut,
    guests: initialGuests,
    guestName: '',
    guestEmail: '',
    guestPhone: '',
  });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const nights =
    form.checkIn && form.checkOut
      ? Math.round((new Date(form.checkOut) - new Date(form.checkIn)) / 86400000)
      : 0;
  const total = nights > 0 ? nights * room.pricePerNight : 0;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (nights <= 0) {
      setMessage({ type: 'error', text: 'Check-out date must be after check-in date' });
      return;
    }

    setLoading(true);
    try {
      const booking = await createBooking({
        roomId: room._id,
        ...form,
        guests: Number(form.guests),
      });
      setMessage({ type: 'success', text: `Booking confirmed! Booking ID: ${booking._id}` });
      setForm((f) => ({ ...f, guestName: '', guestEmail: '', guestPhone: '' }));
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Booking failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-6 space-y-4">
      <h3 className="text-lg font-semibold">Book this room</h3>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1">Check-in</label>
          <input type="date" name="checkIn" min={today} value={form.checkIn}
            onChange={handleChange} className={inputClass} required />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Check-out</label>
          <input type="date" name="checkOut" min={form.checkIn || today} value={form.checkOut}
            onChange={handleChange} className={inputClass} required />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Guests (max {room.capacity})</label>
        <input type="number" name="guests" min="1" max={room.capacity} value={form.guests}
          onChange={handleChange} className={inputClass} required />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Full name</label>
        <input type="text" name="guestName" value={form.guestName}
          onChange={handleChange} className={inputClass} required />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Email</label>
        <input type="email" name="guestEmail" value={form.guestEmail}
          onChange={handleChange} className={inputClass} required />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Phone</label>
        <input type="tel" name="guestPhone" value={form.guestPhone}
          onChange={handleChange} className={inputClass} />
      </div>

      <div className="bg-indigo-50 rounded-lg p-3 text-sm flex justify-between">
        <span>{nights > 0 ? `${nights} night(s)` : 'Select dates'}</span>
        <span className="font-semibold">Total: ₹{total}</span>
      </div>

      {message.text && (
        <p className={`text-sm p-3 rounded-lg ${
          message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          {message.text}
        </p>
      )}

      <button type="submit" disabled={loading}
        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg">
        {loading ? 'Booking...' : 'Confirm Booking'}
      </button>
    </form>
  );
}
