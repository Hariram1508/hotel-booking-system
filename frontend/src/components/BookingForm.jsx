import { useState } from 'react';
import { createBooking } from '../services/api';

const inputClass =
  'mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-800 outline-none transition hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10';

const getNextDate = (date) => {
  const nextDate = new Date(`${date}T00:00:00.000Z`);
  nextDate.setUTCDate(nextDate.getUTCDate() + 1);
  return nextDate.toISOString().slice(0, 10);
};

const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);

export default function BookingForm({
  room,
  initialCheckIn = '',
  initialCheckOut = '',
  initialGuests = 1,
}) {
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

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === 'checkIn' && current.checkOut && current.checkOut <= value
        ? { checkOut: '' }
        : {}),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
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
      setForm((current) => ({
        ...current,
        guestName: '',
        guestEmail: '',
        guestPhone: '',
      }));
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Booking failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="self-start rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-6"
    >
      <div className="mb-5">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">
          Reserve your stay
        </p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          Book this room
        </h2>
        <p className="mt-1 text-sm text-slate-600">A few details and you&apos;re all set.</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="booking-check-in" className="block text-xs font-semibold text-slate-700">
            Check-in
          </label>
          <input
            id="booking-check-in"
            type="date"
            name="checkIn"
            min={today}
            value={form.checkIn}
            onChange={handleChange}
            className={inputClass}
            required
          />
        </div>
        <div>
          <label htmlFor="booking-check-out" className="block text-xs font-semibold text-slate-700">
            Check-out
          </label>
          <input
            id="booking-check-out"
            type="date"
            name="checkOut"
            min={form.checkIn ? getNextDate(form.checkIn) : today}
            value={form.checkOut}
            onChange={handleChange}
            className={inputClass}
            required
          />
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="booking-guests" className="block text-xs font-semibold text-slate-700">
          Guests (max {room.capacity})
        </label>
        <input
          id="booking-guests"
          type="number"
          name="guests"
          min="1"
          max={room.capacity}
          value={form.guests}
          onChange={handleChange}
          className={inputClass}
          required
        />
      </div>

      <div className="mt-4">
        <label htmlFor="booking-name" className="block text-xs font-semibold text-slate-700">
          Full name
        </label>
        <input
          id="booking-name"
          type="text"
          name="guestName"
          autoComplete="name"
          value={form.guestName}
          onChange={handleChange}
          className={inputClass}
          required
        />
      </div>

      <div className="mt-4">
        <label htmlFor="booking-email" className="block text-xs font-semibold text-slate-700">
          Email
        </label>
        <input
          id="booking-email"
          type="email"
          name="guestEmail"
          autoComplete="email"
          value={form.guestEmail}
          onChange={handleChange}
          className={inputClass}
          required
        />
      </div>

      <div className="mt-4">
        <label htmlFor="booking-phone" className="block text-xs font-semibold text-slate-700">
          Phone <span className="font-normal text-slate-500">(optional)</span>
        </label>
        <input
          id="booking-phone"
          type="tel"
          name="guestPhone"
          autoComplete="tel"
          value={form.guestPhone}
          onChange={handleChange}
          className={inputClass}
        />
      </div>

      <div className="mt-5 rounded-xl bg-indigo-50 p-4">
        <div className="flex items-center justify-between gap-3 text-sm text-indigo-900">
          <span>{nights > 0 ? `${nights} ${nights === 1 ? 'night' : 'nights'}` : 'Select dates'}</span>
          <span className="font-bold">{formatPrice(total)}</span>
        </div>
        <p className="mt-1 text-xs text-indigo-700">Total price for your stay</p>
      </div>

      {message.text && (
        <p
          role={message.type === 'error' ? 'alert' : 'status'}
          className={`mt-4 rounded-lg border p-3 text-sm font-medium ${
            message.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          {message.text}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Confirming booking...' : 'Confirm booking'}
      </button>
      <p className="mt-3 text-center text-xs text-slate-500">No payment is collected on this page.</p>
    </form>
  );
}
