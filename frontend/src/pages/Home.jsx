import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const getNextDate = (date) => {
  const nextDate = new Date(`${date}T00:00:00.000Z`);
  nextDate.setUTCDate(nextDate.getUTCDate() + 1);
  return nextDate.toISOString().slice(0, 10);
};

const imageUrl =
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=2400&q=85';

export default function Home() {
  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];
  const [search, setSearch] = useState({ checkIn: '', checkOut: '', guests: 1 });

  const handleSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams(search).toString();
    navigate(`/rooms?${params}`);
  };

  return (
    <section className="pb-8">
      <div className="relative isolate min-h-[430px] overflow-hidden rounded-3xl bg-slate-950 sm:min-h-[490px]">
        <img
          src={imageUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/85 via-slate-950/60 to-slate-950/20" />

        <div className="relative max-w-3xl px-6 pb-28 pt-12 text-white sm:px-10 sm:pt-16 lg:px-14">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-white/90 backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
            Make room for a getaway
          </p>
          <h1 className="mt-6 max-w-2xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Your next great stay
            <span className="block text-amber-300">starts right here.</span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-white/80 sm:text-lg">
            Find a place to unwind, recharge, and make the most of every moment away.
          </p>
          <Link
            to="/rooms"
            className="mt-7 inline-flex items-center gap-2 rounded-lg border border-white/40 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
          >
            Explore all rooms <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </div>

      <form
        onSubmit={handleSearch}
        className="relative z-10 mx-3 -mt-14 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/10 sm:mx-8 sm:grid-cols-2 sm:p-5 lg:mx-12 lg:grid-cols-[1fr_1fr_0.7fr_auto] lg:items-end"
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
            className="mt-1.5 min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-800 outline-none transition hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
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
            className="mt-1.5 min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-800 outline-none transition hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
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
            className="mt-1.5 min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-800 outline-none transition hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
          />
        </div>

        <button
          type="submit"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30"
        >
          Search stays <span aria-hidden="true">&rarr;</span>
        </button>
      </form>

      <div className="mt-9 grid gap-3 sm:grid-cols-3">
        {[
          ['Thoughtful stays', 'Comfortable rooms for every kind of trip.'],
          ['Easy to plan', 'Choose your dates and guest count in one place.'],
          ['Stay in control', 'Find and manage your bookings whenever you need.'],
        ].map(([title, description], index) => (
          <div
            key={title}
            className="flex gap-3 rounded-xl border border-slate-200 bg-white/80 p-4"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">
              0{index + 1}
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900">{title}</h2>
              <p className="mt-1 text-sm leading-5 text-slate-600">{description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
