import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import RoomCard from '../components/RoomCard';
import { getRooms } from '../services/api';

const getNextDate = (date) => {
  const nextDate = new Date(`${date}T00:00:00.000Z`);
  nextDate.setUTCDate(nextDate.getUTCDate() + 1);
  return nextDate.toISOString().slice(0, 10);
};

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=2400&q=85';

const CATEGORIES = [
  {
    type: 'Single',
    subtitle: 'Smart solo retreats',
    image:
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=80',
  },
  {
    type: 'Double',
    subtitle: 'Couples & twin stays',
    image:
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80',
  },
  {
    type: 'Deluxe',
    subtitle: 'Spacious family comfort',
    image:
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=900&q=80',
  },
  {
    type: 'Suite',
    subtitle: 'Panoramic luxury living',
    image:
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=80',
  },
];

const HIGHLIGHTS = [
  {
    title: 'Real-time availability',
    description: 'Live room calendar checks guarantee zero double bookings.',
    icon: (
      <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2Z" />
    ),
  },
  {
    title: 'Transparent pricing',
    description: 'Clear breakdown of nightly rates, GST, and promo savings upfront.',
    icon: (
      <path d="M12 2v20m5-17H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    ),
  },
  {
    title: 'Flexible management',
    description: 'Look up reservations anytime, download receipts, or cancel in one click.',
    icon: (
      <path d="M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    ),
  },
];

export default function Home() {
  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];
  const [search, setSearch] = useState({ checkIn: '', checkOut: '', guests: 2, type: '' });
  const [featuredRooms, setFeaturedRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);

  useEffect(() => {
    getRooms({ sort: 'rating_desc' })
      .then((rooms) => setFeaturedRooms(Array.isArray(rooms) ? rooms.slice(0, 3) : []))
      .catch(() => setFeaturedRooms([]))
      .finally(() => setLoadingRooms(false));
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams({
      checkIn: search.checkIn,
      checkOut: search.checkOut,
      guests: String(search.guests),
    });
    if (search.type) params.set('type', search.type);
    navigate(`/rooms?${params.toString()}`);
  };

  return (
    <div className="space-y-16 pb-6">
      {/* Hero + Search */}
      <section>
        <div className="relative isolate min-h-[460px] overflow-hidden rounded-3xl bg-slate-950 shadow-2xl shadow-slate-900/15 sm:min-h-[520px]">
          <img
            src={HERO_IMAGE}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 -z-20 h-full w-full object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/20" />

          <div className="relative max-w-3xl px-6 pb-32 pt-14 text-white sm:px-12 sm:pt-20 lg:px-14">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-white/95 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
              Curated Boutique Hospitality
            </p>
            <h1 className="mt-6 max-w-2xl font-display text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              Your next great stay
              <span className="mt-1 block text-amber-300">starts right here.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-200 sm:text-lg">
              Thoughtfully designed rooms, calm spaces, and seamless online booking with instant
              confirmation.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/rooms"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-amber-50"
              >
                Explore all rooms <span aria-hidden="true">&rarr;</span>
              </Link>
              <Link
                to="/my-bookings"
                className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                Manage booking
              </Link>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSearch}
          className="relative z-10 mx-3 -mt-16 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xl shadow-slate-900/10 sm:mx-8 sm:grid-cols-2 sm:p-5 lg:mx-10 lg:grid-cols-[1fr_1fr_0.75fr_0.9fr_auto] lg:items-end"
        >
          <div>
            <label
              htmlFor="check-in"
              className="text-xs font-bold uppercase tracking-wider text-slate-600"
            >
              Check-in
            </label>
            <input
              id="check-in"
              type="date"
              min={today}
              value={search.checkIn}
              required
              onChange={(event) => {
                const checkIn = event.target.value;
                setSearch((current) => ({
                  ...current,
                  checkIn,
                  checkOut:
                    current.checkOut && current.checkOut <= checkIn ? '' : current.checkOut,
                }));
              }}
              className="mt-1.5 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 outline-none transition hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>

          <div>
            <label
              htmlFor="check-out"
              className="text-xs font-bold uppercase tracking-wider text-slate-600"
            >
              Check-out
            </label>
            <input
              id="check-out"
              type="date"
              min={search.checkIn ? getNextDate(search.checkIn) : today}
              value={search.checkOut}
              required
              onChange={(event) => setSearch({ ...search, checkOut: event.target.value })}
              className="mt-1.5 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 outline-none transition hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>

          <div>
            <label
              htmlFor="guests"
              className="text-xs font-bold uppercase tracking-wider text-slate-600"
            >
              Guests
            </label>
            <input
              id="guests"
              type="number"
              min="1"
              max="10"
              value={search.guests}
              onChange={(event) => setSearch({ ...search, guests: event.target.value })}
              className="mt-1.5 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 outline-none transition hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>

          <div>
            <label
              htmlFor="room-type-home"
              className="text-xs font-bold uppercase tracking-wider text-slate-600"
            >
              Room type
            </label>
            <select
              id="room-type-home"
              value={search.type}
              onChange={(event) => setSearch({ ...search, type: event.target.value })}
              className="mt-1.5 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 outline-none transition hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            >
              <option value="">Any room</option>
              <option value="Single">Single</option>
              <option value="Double">Double</option>
              <option value="Deluxe">Deluxe</option>
              <option value="Suite">Suite</option>
            </select>
          </div>

          <button
            type="submit"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30"
          >
            Search stays <span aria-hidden="true">&rarr;</span>
          </button>
        </form>
      </section>

      {/* Value Props */}
      <section className="grid gap-4 sm:grid-cols-3">
        {HIGHLIGHTS.map((item) => (
          <div
            key={item.title}
            className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <svg
                aria-hidden="true"
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {item.icon}
              </svg>
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">{item.title}</h2>
              <p className="mt-1 text-sm leading-5 text-slate-600">{item.description}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Featured Rooms */}
      <section>
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
              Handpicked collection
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-slate-900">
              Featured rooms &amp; suites
            </h2>
          </div>
          <Link
            to="/rooms"
            className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-indigo-600 transition hover:text-indigo-800"
          >
            View all rooms <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>

        {loadingRooms && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >
                <div className="h-52 animate-pulse bg-slate-200" />
                <div className="space-y-3 p-5">
                  <div className="h-5 w-2/3 animate-pulse rounded bg-slate-200" />
                  <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                  <div className="h-10 w-full animate-pulse rounded-lg bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loadingRooms && featuredRooms.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredRooms.map((room) => (
              <RoomCard key={room._id} room={room} />
            ))}
          </div>
        )}
      </section>

      {/* Browse by Category */}
      <section>
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
            Spaces for every trip
          </p>
          <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-slate-900">
            Browse by room style
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((category) => (
            <Link
              key={category.type}
              to={`/rooms?type=${category.type}`}
              className="group relative isolate h-56 overflow-hidden rounded-2xl bg-slate-900 shadow-sm"
            >
              <img
                src={category.image}
                alt={category.type}
                loading="lazy"
                className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
              <div className="flex h-full flex-col justify-end p-5 text-white">
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                  {category.subtitle}
                </span>
                <div className="mt-1 flex items-center justify-between">
                  <h3 className="text-xl font-bold">{category.type}</h3>
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-sm backdrop-blur-sm transition group-hover:bg-white group-hover:text-slate-900"
                  >
                    &rarr;
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Offer Banner */}
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 px-6 py-10 text-white shadow-lg sm:px-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-200">
              Direct booking perk
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
              Save up to 10% when you book directly on StayEasy
            </h2>
            <p className="mt-2 max-w-xl text-sm text-indigo-100 sm:text-base">
              Apply code <strong className="font-mono text-amber-300">WELCOME10</strong> at
              checkout for 10% off, or{' '}
              <strong className="font-mono text-amber-300">STAY500</strong> for ₹500 off stays
              above ₹3,000.
            </p>
          </div>
          <Link
            to="/rooms"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-amber-50"
          >
            Claim offer &amp; book <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
