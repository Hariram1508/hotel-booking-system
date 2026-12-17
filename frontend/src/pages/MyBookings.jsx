import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ConfirmModal from '../components/ConfirmModal';
import { cancelBooking, getBookings } from '../services/api';

const LAST_EMAIL_KEY = 'stayeasy_last_guest_email';

const statusStyles = {
  confirmed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  checked_in: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  completed: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  cancelled: 'bg-rose-50 text-rose-700 ring-rose-600/20',
};

const paymentBadgeStyles = {
  paid: 'bg-emerald-50 text-emerald-700',
  pending: 'bg-amber-50 text-amber-800',
  refunded: 'bg-slate-100 text-slate-600',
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
  }).format(price || 0);

const formatStatusLabel = (status) =>
  (status || 'unknown').replace('_', ' ');

export default function MyBookings() {
  const [searchParams] = useSearchParams();
  const initialEmail =
    searchParams.get('email') || sessionStorage.getItem(LAST_EMAIL_KEY) || '';

  const [email, setEmail] = useState(initialEmail);
  const [bookingRef, setBookingRef] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [bookings, setBookings] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [receiptBooking, setReceiptBooking] = useState(null);

  const runLookup = useCallback(async (targetEmail, targetRef = '') => {
    const cleanEmail = targetEmail.trim();
    if (!cleanEmail) return;
    setError('');
    setLoading(true);
    setSearched(false);

    try {
      const data = await getBookings(cleanEmail, targetRef.trim());
      sessionStorage.setItem(LAST_EMAIL_KEY, cleanEmail);
      setBookings(data);
      setSearched(true);
    } catch (err) {
      setBookings([]);
      setError(err.response?.data?.message || 'Could not fetch bookings. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialEmail) {
      runLookup(initialEmail);
    }
  }, [initialEmail, runLookup]);

  const handleSubmit = (event) => {
    event.preventDefault();
    runLookup(email, bookingRef);
  };

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setError('');
    setCancelling(true);
    try {
      const updated = await cancelBooking(cancelTarget._id);
      setBookings((list) =>
        list.map((booking) =>
          booking._id === cancelTarget._id
            ? {
                ...booking,
                status: updated.status,
                paymentStatus: updated.paymentStatus,
              }
            : booking
        )
      );
      setCancelTarget(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not cancel this booking. Please try again.');
      setCancelTarget(null);
    } finally {
      setCancelling(false);
    }
  };

  const visibleBookings =
    statusFilter === 'all'
      ? bookings
      : bookings.filter((booking) => booking.status === statusFilter);

  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;
  const cancelledCount = bookings.filter((b) => b.status === 'cancelled').length;

  return (
    <section className="mx-auto max-w-4xl">
      <header className="no-print mb-8">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
          Guest portal
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Your bookings
            </h1>
            <p className="mt-2 max-w-xl text-slate-600">
              Look up your reservations, view receipts, and manage upcoming stays.
            </p>
          </div>
          <Link
            to="/rooms"
            className="inline-flex w-fit items-center gap-2 rounded-lg px-1 py-2 text-sm font-semibold text-indigo-700 transition hover:text-indigo-900"
          >
            Explore rooms <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </header>

      <form
        onSubmit={handleSubmit}
        className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <label htmlFor="booking-email" className="block text-sm font-semibold text-slate-900">
          Find your reservation
        </label>
        <p className="mt-1 text-sm text-slate-500">
          Enter the email address used during checkout (optionally narrow by booking reference).
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1.4fr_0.8fr_auto]">
          <div className="relative">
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
              className="min-h-12 w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>
          <input
            type="text"
            aria-label="Booking reference code (optional)"
            placeholder="Ref: SE-XXXXXX (optional)"
            value={bookingRef}
            onChange={(event) => setBookingRef(event.target.value.toUpperCase())}
            className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm uppercase text-slate-900 outline-none transition placeholder:normal-case placeholder:text-slate-400 hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? 'Searching...' : 'Find bookings'}
          </button>
        </div>
      </form>

      {error && (
        <p
          role="alert"
          className="no-print mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          {error}
        </p>
      )}

      {searched && bookings.length > 0 && (
        <div className="no-print mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-slate-900">
              {bookings.length} {bookings.length === 1 ? 'reservation' : 'reservations'}
            </p>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              {confirmedCount} confirmed
            </span>
            {cancelledCount > 0 && (
              <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                {cancelledCount} cancelled
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['all', 'confirmed', 'checked_in', 'completed', 'cancelled'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition ${
                  statusFilter === status
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {formatStatusLabel(status)}
              </button>
            ))}
          </div>
        </div>
      )}

      {searched && bookings.length === 0 && (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <h2 className="text-lg font-semibold text-slate-900">No bookings found</h2>
          <p className="mt-1 text-sm text-slate-500">
            Double check the email address or browse our available rooms to plan a stay.
          </p>
          <Link
            to="/rooms"
            className="mt-5 inline-flex rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Browse rooms
          </Link>
        </div>
      )}

      {visibleBookings.length > 0 && (
        <div className="no-print mt-4 space-y-4">
          {visibleBookings.map((booking) => {
            const status = booking.status || 'unknown';
            const statusClass =
              statusStyles[status] || 'bg-slate-100 text-slate-700 ring-slate-500/20';
            const paymentClass =
              paymentBadgeStyles[booking.paymentStatus] || 'bg-slate-100 text-slate-700';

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
                    className="h-44 w-full shrink-0 rounded-xl bg-slate-100 object-cover sm:h-44 sm:w-48"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                            {booking.room?.type || 'Stay'}
                          </span>
                          {booking.bookingRef && (
                            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700">
                              {booking.bookingRef}
                            </span>
                          )}
                        </div>
                        <h2 className="mt-1 text-lg font-bold text-slate-900">
                          {booking.room?._id ? (
                            <Link
                              to={`/rooms/${booking.room._id}`}
                              className="hover:text-indigo-600"
                            >
                              {booking.room.name}
                            </Link>
                          ) : (
                            booking.room?.name || 'Room'
                          )}
                        </h2>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ring-inset ${statusClass}`}
                        >
                          {formatStatusLabel(status)}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${paymentClass}`}
                        >
                          {booking.paymentStatus === 'paid'
                            ? 'Paid'
                            : booking.paymentStatus === 'refunded'
                              ? 'Refunded'
                              : 'Pay at hotel'}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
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

                    {booking.specialRequests && (
                      <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                        <span className="font-semibold text-slate-700">Note:</span>{' '}
                        {booking.specialRequests}
                      </p>
                    )}

                    <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                          Total stay price
                        </p>
                        <p className="mt-0.5 text-xl font-bold text-slate-900">
                          {formatPrice(booking.totalPrice)}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setReceiptBooking(booking)}
                          className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          View receipt
                        </button>
                        {booking.status === 'confirmed' && (
                          <button
                            type="button"
                            onClick={() => setCancelTarget(booking)}
                            className="inline-flex items-center justify-center rounded-xl border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:border-rose-300 hover:bg-rose-50"
                          >
                            Cancel booking
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Cancel confirmation dialog */}
      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Cancel this reservation?"
        message={
          cancelTarget
            ? `Are you sure you want to cancel your booking for ${
                cancelTarget.room?.name || 'this room'
              } (${formatDate(cancelTarget.checkIn)} – ${formatDate(cancelTarget.checkOut)})?`
            : ''
        }
        confirmLabel="Yes, cancel booking"
        cancelLabel="Keep reservation"
        loading={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => setCancelTarget(null)}
      />

      {/* Printable Receipt Modal */}
      {receiptBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Booking Receipt"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="font-display text-xl font-bold text-slate-900">
                  Stay<span className="text-indigo-600">Easy</span> Receipt
                </p>
                <p className="mt-0.5 font-mono text-xs font-semibold text-slate-500">
                  Ref: {receiptBooking.bookingRef || receiptBooking._id}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ring-inset ${
                  statusStyles[receiptBooking.status] || 'bg-slate-100 text-slate-700'
                }`}
              >
                {formatStatusLabel(receiptBooking.status)}
              </span>
            </div>

            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Guest name</span>
                <span className="font-semibold text-slate-900">{receiptBooking.guestName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Email</span>
                <span className="font-medium text-slate-800">{receiptBooking.guestEmail}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Room</span>
                <span className="font-semibold text-slate-900">
                  {receiptBooking.room?.name || 'Hotel Room'} ({receiptBooking.room?.type || 'Stay'})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Check-in</span>
                <span className="font-semibold text-slate-900">
                  {formatDate(receiptBooking.checkIn)} (2:00 PM)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Check-out</span>
                <span className="font-semibold text-slate-900">
                  {formatDate(receiptBooking.checkOut)} (11:00 AM)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Guests</span>
                <span className="font-semibold text-slate-900">{receiptBooking.guests}</span>
              </div>
            </div>

            <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
              {typeof receiptBooking.subtotal === 'number' && (
                <div className="flex justify-between text-slate-600">
                  <span>Room subtotal ({receiptBooking.nights || 1} nights)</span>
                  <span>{formatPrice(receiptBooking.subtotal)}</span>
                </div>
              )}
              {receiptBooking.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promo discount ({receiptBooking.promoCode})</span>
                  <span>−{formatPrice(receiptBooking.discountAmount)}</span>
                </div>
              )}
              {typeof receiptBooking.taxAmount === 'number' && receiptBooking.taxAmount > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>GST &amp; taxes (12%)</span>
                  <span>{formatPrice(receiptBooking.taxAmount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>Total amount</span>
                <span>{formatPrice(receiptBooking.totalPrice)}</span>
              </div>
            </div>

            <div className="no-print mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setReceiptBooking(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
