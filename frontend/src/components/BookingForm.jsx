import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { createBooking, validatePromo } from '../services/api';

const TAX_RATE = 0.12;

const inputClass =
  'mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none transition hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10';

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

const formatDateShort = (dateStr) =>
  new Date(`${dateStr}T12:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export default function BookingForm({
  room,
  bookedDates = [],
  initialCheckIn = '',
  initialCheckOut = '',
  initialGuests = 1,
  onBooked,
}) {
  const [form, setForm] = useState({
    checkIn: initialCheckIn,
    checkOut: initialCheckOut,
    guests: initialGuests,
    guestName: '',
    guestEmail: '',
    guestPhone: '',
    specialRequests: '',
    paymentMethod: 'pay_at_hotel',
  });

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoStatus, setPromoStatus] = useState({ type: '', text: '' });
  const [promoLoading, setPromoLoading] = useState(false);

  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [loading, setLoading] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const nights =
    form.checkIn && form.checkOut
      ? Math.round((new Date(form.checkOut) - new Date(form.checkIn)) / 86400000)
      : 0;

  const hasDateConflict = useMemo(() => {
    if (!form.checkIn || !form.checkOut || nights <= 0) return false;
    return bookedDates.some(
      (range) => range.checkIn < form.checkOut && range.checkOut > form.checkIn
    );
  }, [bookedDates, form.checkIn, form.checkOut, nights]);

  const subtotal = nights > 0 ? nights * room.pricePerNight : 0;

  const discountAmount = useMemo(() => {
    if (!appliedPromo || subtotal <= 0) return 0;
    if (subtotal < (appliedPromo.minSubtotal || 0)) return 0;
    return appliedPromo.type === 'percent'
      ? Math.round((subtotal * appliedPromo.value) / 100)
      : Math.min(subtotal, appliedPromo.value);
  }, [appliedPromo, subtotal]);

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const taxAmount = Math.round(discountedSubtotal * TAX_RATE);
  const total = discountedSubtotal + taxAmount;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setError('');
    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === 'checkIn' && current.checkOut && current.checkOut <= value
        ? { checkOut: '' }
        : {}),
    }));
  };

  const handleApplyPromo = async () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    setPromoStatus({ type: '', text: '' });
    setPromoLoading(true);
    try {
      const promo = await validatePromo(code, subtotal);
      setAppliedPromo(promo);
      setPromoStatus({ type: 'success', text: `Applied ${promo.code}: ${promo.description}` });
    } catch (err) {
      setAppliedPromo(null);
      setPromoStatus({
        type: 'error',
        text: err.response?.data?.message || 'Could not apply promo code',
      });
    } finally {
      setPromoLoading(false);
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoInput('');
    setPromoStatus({ type: '', text: '' });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (nights <= 0) {
      setError('Check-out date must be after check-in date');
      return;
    }
    if (hasDateConflict) {
      setError('Selected dates overlap an existing booking. Please choose different dates.');
      return;
    }

    setLoading(true);
    try {
      const booking = await createBooking({
        roomId: room._id,
        ...form,
        guests: Number(form.guests),
        promoCode: appliedPromo?.code || '',
      });
      setConfirmedBooking(booking);
      if (onBooked) onBooked();
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  if (confirmedBooking) {
    return (
      <div className="self-start rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
        <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
          Reservation confirmed
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold text-slate-900">
          You&apos;re booked!
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Save your reference code below to look up or manage your stay anytime.
        </p>

        <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <span className="text-slate-500">Booking ref</span>
            <span className="font-mono text-base font-bold text-indigo-700">
              {confirmedBooking.bookingRef || confirmedBooking._id}
            </span>
          </div>
          <div className="mt-3 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Guest</span>
              <span className="font-semibold text-slate-900">{confirmedBooking.guestName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Dates</span>
              <span className="font-semibold text-slate-900">
                {formatDateShort(confirmedBooking.checkIn.slice(0, 10))} –{' '}
                {formatDateShort(confirmedBooking.checkOut.slice(0, 10))}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Payment</span>
              <span className="font-semibold capitalize text-slate-900">
                {confirmedBooking.paymentStatus === 'paid' ? 'Paid online' : 'Pay at hotel'}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base">
              <span className="font-semibold text-slate-900">Total</span>
              <span className="font-bold text-slate-900">
                {formatPrice(confirmedBooking.totalPrice)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <Link
            to={`/my-bookings?email=${encodeURIComponent(confirmedBooking.guestEmail)}`}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            View in My Bookings &rarr;
          </Link>
          <button
            type="button"
            onClick={() => {
              setConfirmedBooking(null);
              setForm((curr) => ({
                ...curr,
                checkIn: '',
                checkOut: '',
                specialRequests: '',
              }));
            }}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Book another stay
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="self-start rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-24"
    >
      <div className="mb-5 flex items-baseline justify-between border-b border-slate-100 pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">
            Reserve your stay
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">
            {formatPrice(room.pricePerNight)}
            <span className="ml-1 font-sans text-sm font-medium text-slate-500">/ night</span>
          </h2>
        </div>
        {room.reviewCount > 0 && (
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-700">
            <span className="text-amber-500">★</span> {Number(room.averageRating).toFixed(1)}
          </span>
        )}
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

      {hasDateConflict && (
        <p role="alert" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-800">
          These dates overlap an existing reservation for this room. Please pick other dates.
        </p>
      )}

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
          placeholder="e.g. Aarav Kumar"
          value={form.guestName}
          onChange={handleChange}
          className={inputClass}
          required
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="booking-email" className="block text-xs font-semibold text-slate-700">
            Email
          </label>
          <input
            id="booking-email"
            type="email"
            name="guestEmail"
            autoComplete="email"
            placeholder="you@example.com"
            value={form.guestEmail}
            onChange={handleChange}
            className={inputClass}
            required
          />
        </div>
        <div>
          <label htmlFor="booking-phone" className="block text-xs font-semibold text-slate-700">
            Phone <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <input
            id="booking-phone"
            type="tel"
            name="guestPhone"
            autoComplete="tel"
            placeholder="+91 98765 43210"
            value={form.guestPhone}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="booking-requests" className="block text-xs font-semibold text-slate-700">
          Special requests <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <textarea
          id="booking-requests"
          name="specialRequests"
          rows="2"
          maxLength={500}
          placeholder="Early check-in, high floor, extra pillows..."
          value={form.specialRequests}
          onChange={handleChange}
          className={`${inputClass} py-2.5 resize-y`}
        />
      </div>

      {/* Promo code */}
      <div className="mt-4">
        <label htmlFor="booking-promo" className="block text-xs font-semibold text-slate-700">
          Promo code <span className="font-normal text-slate-400">(WELCOME10 / STAY500)</span>
        </label>
        <div className="mt-1.5 flex gap-2">
          <input
            id="booking-promo"
            type="text"
            value={promoInput}
            disabled={Boolean(appliedPromo)}
            onChange={(event) => setPromoInput(event.target.value.toUpperCase())}
            placeholder="Enter code"
            className="min-h-10 flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm uppercase text-slate-800 outline-none focus:border-indigo-500 disabled:bg-slate-100"
          />
          {appliedPromo ? (
            <button
              type="button"
              onClick={handleRemovePromo}
              className="rounded-xl border border-slate-300 px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Remove
            </button>
          ) : (
            <button
              type="button"
              disabled={promoLoading || !promoInput.trim() || nights <= 0}
              onClick={handleApplyPromo}
              className="rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {promoLoading ? '...' : 'Apply'}
            </button>
          )}
        </div>
        {promoStatus.text && (
          <p
            className={`mt-1.5 text-xs font-medium ${
              promoStatus.type === 'success' ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            {promoStatus.text}
          </p>
        )}
      </div>

      {/* Payment method */}
      <fieldset className="mt-4">
        <legend className="block text-xs font-semibold text-slate-700">Payment option</legend>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          {[
            { id: 'pay_at_hotel', label: 'Pay at hotel' },
            { id: 'online_demo', label: 'Pay now (Instant)' },
          ].map((option) => (
            <label
              key={option.id}
              className={`flex cursor-pointer items-center justify-center rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                form.paymentMethod === option.id
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value={option.id}
                checked={form.paymentMethod === option.id}
                onChange={handleChange}
                className="sr-only"
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

      {/* Price Breakdown */}
      <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm">
        {nights > 0 ? (
          <div className="space-y-2">
            <div className="flex justify-between text-slate-600">
              <span>
                {formatPrice(room.pricePerNight)} × {nights} {nights === 1 ? 'night' : 'nights'}
              </span>
              <span className="font-medium text-slate-900">{formatPrice(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Promo ({appliedPromo.code})</span>
                <span className="font-semibold">−{formatPrice(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>GST &amp; hospitality tax (12%)</span>
              <span className="font-medium text-slate-900">{formatPrice(taxAmount)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-bold text-slate-900">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>
        ) : (
          <p className="text-center text-xs font-medium text-slate-500">
            Select check-in &amp; check-out dates to see full price breakdown
          </p>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-800"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading || hasDateConflict}
        className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading
          ? 'Confirming booking...'
          : form.paymentMethod === 'online_demo'
            ? 'Pay & confirm booking'
            : 'Confirm reservation'}
      </button>
      <p className="mt-2.5 text-center text-xs text-slate-500">
        Free cancellation on confirmed stays before check-in.
      </p>
    </form>
  );
}
