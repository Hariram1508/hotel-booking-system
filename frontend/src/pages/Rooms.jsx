import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getRooms, searchAvailable } from '../services/api';
import RoomCard from '../components/RoomCard';

const ROOM_TYPES = ['Single', 'Double', 'Deluxe', 'Suite'];

const getNextDate = (date) => {
  const nextDate = new Date(`${date}T00:00:00.000Z`);
  nextDate.setUTCDate(nextDate.getUTCDate() + 1);
  return nextDate.toISOString().slice(0, 10);
};

const formatDate = (date) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export default function Rooms() {
  const [searchParams, setSearchParams] = useSearchParams();
  const checkIn = searchParams.get('checkIn') || '';
  const checkOut = searchParams.get('checkOut') || '';
  const guests = searchParams.get('guests') || '1';
  const typeParam = searchParams.get('type') || '';

  const [dateForm, setDateForm] = useState({ checkIn, checkOut, guests });
  const [type, setType] = useState(typeParam);
  const [searchText, setSearchText] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState('price_asc');

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    setDateForm({ checkIn, checkOut, guests });
    setType(typeParam);
  }, [checkIn, checkOut, guests, typeParam]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const params = {
          ...(type ? { type } : {}),
          ...(maxPrice ? { maxPrice } : {}),
          ...(searchText.trim() ? { search: searchText.trim() } : {}),
          sort: sortBy,
        };

        const data =
          checkIn && checkOut
            ? await searchAvailable({ checkIn, checkOut, guests, ...params })
            : await getRooms(params);
        if (!Array.isArray(data)) {
          throw new Error('Unexpected response from API server');
        }
        setRooms(data);
      } catch (err) {
        const message = !err.response
          ? 'Cannot reach the backend server. Make sure the backend is running on port 5001 (npm run dev in backend/).'
          : err.response?.data?.message || 'Failed to load rooms';
        setError(message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [checkIn, checkOut, guests, type, maxPrice, searchText, sortBy]);

  const handleDateSearch = (event) => {
    event.preventDefault();
    const next = new URLSearchParams();
    if (dateForm.checkIn && dateForm.checkOut) {
      next.set('checkIn', dateForm.checkIn);
      next.set('checkOut', dateForm.checkOut);
      next.set('guests', String(dateForm.guests || 1));
    }
    if (type) next.set('type', type);
    setSearchParams(next);
  };

  const handleTypeSelect = (selectedType) => {
    setType(selectedType);
    const next = new URLSearchParams(searchParams);
    if (selectedType) next.set('type', selectedType);
    else next.delete('type');
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setType('');
    setSearchText('');
    setMaxPrice('');
    setSortBy('price_asc');
    setDateForm({ checkIn: '', checkOut: '', guests: '1' });
    setSearchParams(new URLSearchParams());
  };

  const query =
    checkIn && checkOut
      ? `?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`
      : '';

  const hasActiveFilters = Boolean(type || searchText || maxPrice || (checkIn && checkOut));

  return (
    <section className="space-y-7">
      <header className="border-b border-slate-200 pb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
          Find your stay
        </p>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Explore our rooms &amp; suites
            </h1>
            <p className="mt-2 max-w-xl text-slate-600">
              Filter by dates, guest capacity, price, or room style to find your ideal stay.
            </p>
          </div>
          {checkIn && checkOut && (
            <div className="inline-flex w-fit flex-wrap items-center gap-2 rounded-full bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-800">
              <span>{formatDate(checkIn)}</span>
              <span aria-hidden="true">&rarr;</span>
              <span>{formatDate(checkOut)}</span>
              <span className="text-indigo-400">·</span>
              <span>
                {guests} {guests === '1' ? 'guest' : 'guests'}
              </span>
            </div>
          )}
        </div>

        {/* Inline availability search bar */}
        <form
          onSubmit={handleDateSearch}
          className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-[1fr_1fr_0.6fr_auto]"
        >
          <div>
            <label htmlFor="rooms-checkin" className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Check-in
            </label>
            <input
              id="rooms-checkin"
              type="date"
              min={today}
              value={dateForm.checkIn}
              onChange={(event) => {
                const nextIn = event.target.value;
                setDateForm((curr) => ({
                  ...curr,
                  checkIn: nextIn,
                  checkOut: curr.checkOut && curr.checkOut <= nextIn ? '' : curr.checkOut,
                }));
              }}
              className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
              required
            />
          </div>
          <div>
            <label htmlFor="rooms-checkout" className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Check-out
            </label>
            <input
              id="rooms-checkout"
              type="date"
              min={dateForm.checkIn ? getNextDate(dateForm.checkIn) : today}
              value={dateForm.checkOut}
              onChange={(event) => setDateForm((curr) => ({ ...curr, checkOut: event.target.value }))}
              className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
              required
            />
          </div>
          <div>
            <label htmlFor="rooms-guests" className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Guests
            </label>
            <input
              id="rooms-guests"
              type="number"
              min="1"
              max="10"
              value={dateForm.guests}
              onChange={(event) => setDateForm((curr) => ({ ...curr, guests: event.target.value }))}
              className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>
          <div className="flex items-end gap-2">
            <button
              type="submit"
              className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Check availability
            </button>
          </div>
        </form>
      </header>

      {/* Filter & sort controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by room type">
          <button
            type="button"
            onClick={() => handleTypeSelect('')}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              type === ''
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            All types
          </button>
          {ROOM_TYPES.map((roomType) => (
            <button
              key={roomType}
              type="button"
              onClick={() => handleTypeSelect(roomType)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                type === roomType
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {roomType}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <input
            type="search"
            aria-label="Search rooms"
            placeholder="Search room or amenity..."
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            className="min-h-10 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
          />

          <select
            aria-label="Maximum price per night"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
          >
            <option value="">Any price</option>
            <option value="2500">Up to ₹2,500 / night</option>
            <option value="5000">Up to ₹5,000 / night</option>
            <option value="8000">Up to ₹8,000 / night</option>
          </select>

          <select
            aria-label="Sort rooms"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
          >
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="capacity_desc">Most Guests</option>
            <option value="rating_desc">Top Rated</option>
          </select>
        </div>
      </div>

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
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
            >
              <div className="h-52 animate-pulse bg-slate-200" />
              <div className="space-y-3 p-5">
                <div className="h-4 w-20 animate-pulse rounded bg-slate-200" />
                <div className="h-5 w-2/3 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
                <div className="h-10 w-full animate-pulse rounded-lg bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && !error && rooms.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <h2 className="text-lg font-bold text-slate-900">No matching rooms found</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            Try clearing some filters or selecting different check-in and check-out dates.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Reset all filters
            </button>
          )}
        </div>
      )}

      {!loading && !error && rooms.length > 0 && (
        <>
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-600">
              Showing <span className="font-bold text-slate-900">{rooms.length}</span>{' '}
              {rooms.length === 1 ? 'room' : 'rooms'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-sm font-semibold text-indigo-600 transition hover:text-indigo-800"
              >
                Clear filters
              </button>
            )}
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.map((room) => (
              <RoomCard key={room._id} room={room} query={query} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
