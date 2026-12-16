import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { getRoom } from '../services/api';
import BookingForm from '../components/BookingForm';

export default function RoomDetails() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [room, setRoom] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getRoom(id)
      .then(setRoom)
      .catch((err) => setError(err.response?.data?.message || 'Room not found'));
  }, [id]);

  if (error) {
    return (
      <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-800">
        <h1 className="text-xl font-bold">We couldn&apos;t load this room</h1>
        <p className="mt-2 text-sm">{error}</p>
        <Link
          to="/rooms"
          className="mt-4 inline-flex rounded-lg bg-white px-4 py-2 text-sm font-semibold text-rose-800 shadow-sm ring-1 ring-rose-200 transition hover:bg-rose-100"
        >
          Back to rooms
        </Link>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6">
        <div className="h-72 rounded-xl bg-slate-200" />
        <div className="mt-6 h-6 w-1/3 rounded bg-slate-200" />
        <div className="mt-3 h-4 w-2/3 rounded bg-slate-100" />
      </div>
    );
  }

  return (
    <section>
      <Link
        to="/rooms"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <span aria-hidden="true">&larr;</span> All rooms
      </Link>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.8fr)]">
        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="relative h-64 bg-slate-100 sm:h-80">
            <img
              src={room.image || `https://picsum.photos/seed/${room._id}/1200/600`}
              alt={room.name}
              className="h-full w-full object-cover"
            />
            <span className="absolute left-5 top-5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700 shadow-sm">
              {room.type}
            </span>
          </div>

          <div className="p-5 sm:p-7">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600">
              Make yourself at home
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              {room.name}
            </h1>
            <p className="mt-3 leading-7 text-slate-600">
              {room.description || 'Settle in and enjoy a comfortable stay.'}
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Sleeps
                </p>
                <p className="mt-1 font-semibold text-slate-900">
                  Up to {room.capacity} {room.capacity === 1 ? 'guest' : 'guests'}
                </p>
              </div>
              <div className="rounded-xl bg-indigo-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                  Nightly rate
                </p>
                <p className="mt-1 text-lg font-bold text-indigo-950">
                  ₹{Number(room.pricePerNight).toLocaleString('en-IN')}
                  <span className="ml-1 text-sm font-medium text-indigo-700">/ night</span>
                </p>
              </div>
            </div>

            {room.amenities?.length > 0 && (
              <div className="mt-7 border-t border-slate-100 pt-6">
                <h2 className="text-lg font-bold text-slate-900">Room amenities</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {room.amenities.map((amenity) => (
                    <span
                      key={amenity}
                      className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700"
                    >
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </article>

        <BookingForm
          room={room}
          initialCheckIn={searchParams.get('checkIn') || ''}
          initialCheckOut={searchParams.get('checkOut') || ''}
          initialGuests={searchParams.get('guests') || 1}
        />
      </div>
    </section>
  );
}
