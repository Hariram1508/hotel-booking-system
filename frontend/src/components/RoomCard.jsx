import { Link } from 'react-router-dom';

export default function RoomCard({ room, query = '' }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl">
      <div className="relative h-52 overflow-hidden bg-slate-100">
        <img
          src={room.image || `https://picsum.photos/seed/${room._id}/800/500`}
          alt={room.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold uppercase tracking-wider text-indigo-700 shadow-sm">
          {room.type}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-xl font-bold tracking-tight text-slate-900">{room.name}</h2>
        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-600">
          {room.description || 'Settle in and enjoy a comfortable stay.'}
        </p>
        <p className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-slate-600">
          <svg
            aria-hidden="true"
            className="h-4 w-4 text-indigo-600"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm10 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          Up to {room.capacity} {room.capacity === 1 ? 'guest' : 'guests'}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 pt-5">
          <p className="text-xl font-bold text-slate-900">
            ₹{Number(room.pricePerNight).toLocaleString('en-IN')}
            <span className="ml-1 text-sm font-medium text-slate-500">/ night</span>
          </p>
          <Link
            to={`/rooms/${room._id}${query}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30"
          >
            View room <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
