import { useState } from 'react';
import { Link } from 'react-router-dom';
import { cancelBooking, getBookings } from '../services/api';

const statusStyles = {
  confirmed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  cancelled: 'bg-rose-50 text-rose-700 ring-rose-600/20',
};

const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);

export default function MyBookings() {
  const [email, setEmail] = useState('');
  const [bookings, setBookings] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cancellingId, setCancellingId] = useState('');
  const [error, setError] = useState('');

  const fetchBookings = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    setSearched(false);
    setBookings([]);

    try {
      setBookings(await getBookings(email.trim()));
      setSearched(true);
    } catch (err) {
      setBookings([]);
      setError(err.response?.data?.message || 'Could not fetch bookings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;

    setError('');
    setCancellingId(id);
    try {
      const updated = await cancelBooking(id);
      setBookings((list) =>
        list.map((booking) =>
          booking._id === id ? { ...booking, status: updated.status } : booking
        )
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Could not cancel this booking. Please try again.');
    } finally {
      setCancellingId('');
    }
  };

  const confirmedCount = bookings.filter((booking) => booking.status === 'confirmed').length;
  const cancelledCount = bookings.filter((booking) => booking.status === 'cancelled').length;

  return (
    <section className="mx-auto max-w-4xl">
      <header className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600">
          Guest portal
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Your bookings
            </h1>
            <p className="mt-2 max-w-xl text-slate-600">
              Find your reservations, check your stay details, and manage upcoming trips.
            </p>
          </div>
          <Link
            to="/rooms"
            className="inline-flex w-fit items-center gap-2 rounded-lg px-1 py-2 text-sm font-semibold text-indigo-700 transition hover:text-indigo-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            Explore rooms <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </header>

      <form
        onSubmit={fetchBookings}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <label htmlFor="booking-email" className="block text-sm font-semibold text-slate-900">
          Look up your reservation
        </label>
        <p className="mt-1 text-sm text-slate-500">
          Enter the email address you used when booking.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            >
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m4 7 8 6 8-6" />
            </svg>
            <input
              id="booking-email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-4 text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? (
              <>
                <span
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                />
                Searching
              </>
            ) : (
              'Find bookings'
            )}
          </button>
        </div>
      </form>

      {error && (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          {error}
        </p>
      )}

      {searched && bookings.length > 0 && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <p className="font-semibold text-slate-900">
            {bookings.length} {bookings.length === 1 ? 'reservation' : 'reservations'} found
          </p>
          <div className="flex gap-2 text-xs font-semibold">
            <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-emerald-700">
              {confirmedCount} confirmed
            </span>
            {cancelledCount > 0 && (
              <span className="rounded-full bg-rose-50 px-3 py-1.5 text-rose-700">
                {cancelledCount} cancelled
              </span>
            )}
          </div>
        </div>
      )}

      {searched && bookings.length === 0 && (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm">
            <svg
              aria-hidden="true"
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            >
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 4.5 4.5" />
            </svg>
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">No bookings found</h2>
          <p className="mt-1 text-sm text-slate-500">
            Check the email address and try again, or browse our available rooms.
          </p>
          <Link
            to="/rooms"
            className="mt-5 inline-flex rounded-lg bg-white px-4 py-2 text-sm font-semibold text-indigo-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Browse rooms
          </Link>
        </div>
      )}

      {bookings.length > 0 && (
        <div className="mt-4 space-y-4">
          {bookings.map((booking) => {
            const status = booking.status || 'unknown';
            const statusClass =
              statusStyles[status] || 'bg-slate-100 text-slate-700 ring-slate-500/20';

            return (
              <article
                key={booking._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md sm:p-6"
              >
                <div className="flex flex-col gap-5 sm:flex-row">
                  <img
                    src={
                      booking.room?.image ||
                      `https://picsum.photos/seed/${booking.room?._id || booking._id}/800/500`
                    }
                    alt={booking.room?.name || 'Hotel room'}
                    loading="lazy"
                    className="h-44 w-full shrink-0 rounded-xl bg-slate-100 object-cover sm:h-40 sm:w-48"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          {booking.room?.type || 'Stay reservation'}
                        </p>
                        <h2 className="mt-1 text-lg font-bold text-slate-900">
                          {booking.room?.name || 'Room'}
                        </h2>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ring-inset ${statusClass}`}
                      >
                        {status}
                      </span>
                    </div>

                    <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                          Check-in
                        </p>
                        <p className="mt-1 font-semibold text-slate-800">
                          {formatDate(booking.checkIn)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                          Check-out
                        </p>
                        <p className="mt-1 font-semibold text-slate-800">
                          {formatDate(booking.checkOut)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                          Guests
                        </p>
                        <p className="mt-1 font-semibold text-slate-800">
                          {booking.guests} {booking.guests === 1 ? 'guest' : 'guests'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                          Total stay price
                        </p>
                        <p className="mt-0.5 text-xl font-bold text-slate-900">
                          {formatPrice(booking.totalPrice)}
                        </p>
                      </div>
                      {booking.status === 'confirmed' && (
                        <button
                          type="button"
                          disabled={cancellingId === booking._id}
                          onClick={() => handleCancel(booking._id)}
                          className="inline-flex items-center justify-center rounded-lg border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:border-rose-300 hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {cancellingId === booking._id ? 'Cancelling...' : 'Cancel booking'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
