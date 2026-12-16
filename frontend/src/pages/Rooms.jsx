import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getRooms, searchAvailable } from '../services/api';
import RoomCard from '../components/RoomCard';

const ROOM_TYPES = ['Single', 'Double', 'Suite', 'Deluxe'];

const formatDate = (date) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export default function Rooms() {
  const [searchParams] = useSearchParams();
  const checkIn = searchParams.get('checkIn');
  const checkOut = searchParams.get('checkOut');
  const guests = searchParams.get('guests') || '1';

  const [rooms, setRooms] = useState([]);
  const [type, setType] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data =
          checkIn && checkOut
            ? await searchAvailable({ checkIn, checkOut, guests })
            : await getRooms();
        setRooms(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load rooms');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [checkIn, checkOut, guests]);

  const visibleRooms = type ? rooms.filter((room) => room.type === type) : rooms;
  const query =
    checkIn && checkOut
      ? `?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`
      : '';

  return (
    <section>
      <header className="mb-8 flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600">
            Find your stay
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Explore our rooms
          </h1>
          <p className="mt-2 max-w-xl text-slate-600">
            A comfortable place to land, whatever brings you here.
          </p>
          {checkIn && checkOut && (
            <p className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-800">
              <span>{formatDate(checkIn)}</span>
              <span aria-hidden="true">→</span>
              <span>{formatDate(checkOut)}</span>
              <span className="text-indigo-400">·</span>
              <span>{guests} {guests === '1' ? 'guest' : 'guests'}</span>
            </p>
          )}
        </div>

        <label className="block w-full sm:max-w-56">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
            Room type
          </span>
          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
            className="min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-800 outline-none transition hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
          >
            <option value="">All room types</option>
            {ROOM_TYPES.map((roomType) => (
              <option key={roomType} value={roomType}>
                {roomType}
              </option>
            ))}
          </select>
        </label>
      </header>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          {error}
        </p>
      )}

      {loading && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading rooms">
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
            >
              <div className="h-52 animate-pulse bg-slate-200" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-20 animate-pulse rounded bg-slate-200" />
                <div className="h-5 w-2/3 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
                <div className="h-10 w-full animate-pulse rounded-lg bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && !error && visibleRooms.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-700">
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
          <h2 className="mt-4 text-lg font-bold text-slate-900">No rooms found</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            Try a different room type or search again with other dates.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {type && (
              <button
                type="button"
                onClick={() => setType('')}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Clear filter
              </button>
            )}
            {(checkIn || checkOut) && (
              <Link
                to="/rooms"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Browse all rooms
              </Link>
            )}
          </div>
        </div>
      )}

      {!loading && !error && visibleRooms.length > 0 && (
        <>
          <p className="mb-4 text-sm text-slate-500">
            Showing {visibleRooms.length} {visibleRooms.length === 1 ? 'room' : 'rooms'}
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleRooms.map((room) => (
              <RoomCard key={room._id} room={room} query={query} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
