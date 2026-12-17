import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  createRoomReview,
  getRoom,
  getRoomBookedDates,
  getRoomReviews,
} from '../services/api';
import BookingForm from '../components/BookingForm';

const formatShortDate = (dateStr) =>
  new Date(`${dateStr}T12:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export default function RoomDetails() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [room, setRoom] = useState(null);
  const [bookedDates, setBookedDates] = useState([]);
  const [reviewsData, setReviewsData] = useState({
    averageRating: 0,
    reviewCount: 0,
    reviews: [],
  });
  const [activeImage, setActiveImage] = useState('');
  const [error, setError] = useState('');

  const [reviewForm, setReviewForm] = useState({
    guestName: '',
    guestEmail: '',
    rating: 5,
    comment: '',
  });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewStatus, setReviewStatus] = useState({ type: '', text: '' });

  const loadRoomContext = useCallback(async () => {
    try {
      const [roomRes, datesRes, reviewsRes] = await Promise.all([
        getRoom(id),
        getRoomBookedDates(id).catch(() => []),
        getRoomReviews(id).catch(() => ({ averageRating: 0, reviewCount: 0, reviews: [] })),
      ]);
      setRoom(roomRes);
      setBookedDates(datesRes);
      setReviewsData(reviewsRes);
      setActiveImage(
        roomRes.image ||
          roomRes.images?.[0] ||
          `https://picsum.photos/seed/${roomRes._id}/1200/600`
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Room not found');
    }
  }, [id]);

  useEffect(() => {
    loadRoomContext();
  }, [loadRoomContext]);

  const gallery = useMemo(() => {
    if (!room) return [];
    const list = [
      ...(room.image ? [room.image] : []),
      ...(Array.isArray(room.images) ? room.images : []),
    ];
    const unique = [...new Set(list.filter(Boolean))];
    return unique.length > 0
      ? unique
      : [`https://picsum.photos/seed/${room._id}/1200/600`];
  }, [room]);

  const handleReviewSubmit = async (event) => {
    event.preventDefault();
    setReviewStatus({ type: '', text: '' });
    setReviewSubmitting(true);
    try {
      const res = await createRoomReview(id, reviewForm);
      setReviewsData((curr) => ({
        averageRating: res.averageRating,
        reviewCount: res.reviewCount,
        reviews: [res.review, ...curr.reviews],
      }));
      setRoom((curr) =>
        curr
          ? { ...curr, averageRating: res.averageRating, reviewCount: res.reviewCount }
          : curr
      );
      setReviewForm({ guestName: '', guestEmail: '', rating: 5, comment: '' });
      setReviewStatus({ type: 'success', text: 'Thank you for sharing your review!' });
    } catch (err) {
      setReviewStatus({
        type: 'error',
        text: err.response?.data?.message || 'Could not post review',
      });
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (error) {
    return (
      <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-800">
        <h1 className="text-xl font-bold">We couldn&apos;t load this room</h1>
        <p className="mt-2 text-sm">{error}</p>
        <Link
          to="/rooms"
          className="mt-4 inline-flex rounded-xl bg-white px-4 py-2 text-sm font-semibold text-rose-800 shadow-sm ring-1 ring-rose-200 transition hover:bg-rose-100"
        >
          Back to rooms
        </Link>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6">
        <div className="h-80 rounded-xl bg-slate-200" />
        <div className="mt-6 h-6 w-1/3 rounded bg-slate-200" />
        <div className="mt-3 h-4 w-2/3 rounded bg-slate-100" />
      </div>
    );
  }

  return (
    <section className="space-y-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-slate-500">
        <Link to="/" className="hover:text-indigo-600">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link to="/rooms" className="hover:text-indigo-600">
          Rooms
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate font-semibold text-slate-900">{room.name}</span>
      </nav>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.9fr)]">
        <div className="space-y-6">
          <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="relative h-64 bg-slate-100 sm:h-96">
              <img
                src={activeImage}
                alt={room.name}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-5 top-5 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700 shadow-sm">
                {room.type}
              </span>
            </div>

            {gallery.length > 1 && (
              <div className="flex gap-2 border-b border-slate-100 bg-slate-50 p-3">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={imgUrl}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    className={`h-16 w-24 overflow-hidden rounded-lg border-2 transition ${
                      activeImage === imgUrl
                        ? 'border-indigo-600 ring-2 ring-indigo-500/20'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${room.name} view ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="p-5 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">
                    Make yourself at home
                  </p>
                  <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-slate-900">
                    {room.name}
                  </h1>
                </div>
                {reviewsData.reviewCount > 0 && (
                  <div className="rounded-xl bg-amber-50 px-3.5 py-2 text-sm font-bold text-amber-900">
                    <span className="text-amber-500">★</span>{' '}
                    {Number(reviewsData.averageRating).toFixed(1)}{' '}
                    <span className="font-medium text-amber-700">
                      ({reviewsData.reviewCount}{' '}
                      {reviewsData.reviewCount === 1 ? 'review' : 'reviews'})
                    </span>
                  </div>
                )}
              </div>

              <p className="mt-3 leading-7 text-slate-600">
                {room.description || 'Settle in and enjoy a comfortable stay.'}
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Sleeps
                  </p>
                  <p className="mt-1 font-semibold text-slate-900">
                    Up to {room.capacity} {room.capacity === 1 ? 'guest' : 'guests'}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Bedding
                  </p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {room.bedType || 'Standard Luxury Bed'}
                  </p>
                </div>
                <div className="rounded-xl bg-indigo-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                    Nightly rate
                  </p>
                  <p className="mt-1 text-lg font-bold text-indigo-950">
                    ₹{Number(room.pricePerNight).toLocaleString('en-IN')}
                    <span className="ml-1 text-xs font-medium text-indigo-700">/ night</span>
                  </p>
                </div>
              </div>

              {room.amenities?.length > 0 && (
                <div className="mt-7 border-t border-slate-100 pt-6">
                  <h2 className="text-lg font-bold text-slate-900">Room amenities</h2>
                  <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {room.amenities.map((amenity) => (
                      <div
                        key={amenity}
                        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700"
                      >
                        <svg
                          className="h-4 w-4 shrink-0 text-emerald-600"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                        >
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                        <span>{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Live Booked Dates Indicator */}
              <div className="mt-7 border-t border-slate-100 pt-6">
                <h2 className="text-lg font-bold text-slate-900">Availability calendar</h2>
                {bookedDates.length === 0 ? (
                  <p className="mt-2 inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2 text-sm font-medium text-emerald-800">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Wide open — all upcoming dates are currently available.
                  </p>
                ) : (
                  <div className="mt-3">
                    <p className="text-sm text-slate-600">
                      Reserved date ranges (unavailable for booking):
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {bookedDates.map((range, idx) => (
                        <span
                          key={`${range.checkIn}-${idx}`}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800"
                        >
                          {formatShortDate(range.checkIn)} &rarr; {formatShortDate(range.checkOut)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </article>

          {/* Guest Reviews */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-bold text-slate-900">Guest reviews</h2>
              <span className="text-sm font-semibold text-slate-500">
                {reviewsData.reviewCount}{' '}
                {reviewsData.reviewCount === 1 ? 'verified review' : 'verified reviews'}
              </span>
            </div>

            {reviewsData.reviews.length === 0 ? (
              <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                No reviews yet for this room. Stayed here recently? Share your thoughts below.
              </p>
            ) : (
              <ul className="mt-5 divide-y divide-slate-100">
                {reviewsData.reviews.map((review) => (
                  <li key={review._id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-slate-900">{review.guestName}</p>
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                        ★ {review.rating}/5
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-6 text-slate-600">{review.comment}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {new Date(review.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            <form
              onSubmit={handleReviewSubmit}
              className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5"
            >
              <h3 className="text-base font-bold text-slate-900">Leave a review</h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  placeholder="Your name"
                  value={reviewForm.guestName}
                  onChange={(e) => setReviewForm({ ...reviewForm, guestName: e.target.value })}
                  className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-indigo-500"
                />
                <input
                  type="email"
                  required
                  placeholder="Your email"
                  value={reviewForm.guestEmail}
                  onChange={(e) => setReviewForm({ ...reviewForm, guestEmail: e.target.value })}
                  className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-indigo-500"
                />
                <select
                  aria-label="Rating"
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                  className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold outline-none focus:border-indigo-500"
                >
                  <option value={5}>5 ★ — Exceptional</option>
                  <option value={4}>4 ★ — Very Good</option>
                  <option value={3}>3 ★ — Good</option>
                  <option value={2}>2 ★ — Fair</option>
                  <option value={1}>1 ★ — Poor</option>
                </select>
              </div>
              <textarea
                required
                rows="2"
                maxLength={600}
                placeholder="Tell future guests what you loved about this room..."
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
              {reviewStatus.text && (
                <p
                  className={`mt-2 text-xs font-semibold ${
                    reviewStatus.type === 'success' ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {reviewStatus.text}
                </p>
              )}
              <button
                type="submit"
                disabled={reviewSubmitting}
                className="mt-3 inline-flex rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
              >
                {reviewSubmitting ? 'Submitting...' : 'Post review'}
              </button>
            </form>
          </section>
        </div>

        <BookingForm
          room={room}
          bookedDates={bookedDates}
          initialCheckIn={searchParams.get('checkIn') || ''}
          initialCheckOut={searchParams.get('checkOut') || ''}
          initialGuests={searchParams.get('guests') || 1}
          onBooked={loadRoomContext}
        />
      </div>
    </section>
  );
}
