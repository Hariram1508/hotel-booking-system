import { Link } from 'react-router-dom';

export default function RoomCard({ room, query = '' }) {
  const amenities = Array.isArray(room.amenities) ? room.amenities : [];
  const visibleAmenities = amenities.slice(0, 3);
  const extraAmenitiesCount = Math.max(0, amenities.length - visibleAmenities.length);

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
        {room.reviewCount > 0 ? (
          <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-slate-900/85 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            <span className="text-amber-400" aria-hidden="true">★</span>
            {Number(room.averageRating).toFixed(1)}
            <span className="text-slate-300">({room.reviewCount})</span>
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-xl font-bold tracking-tight text-slate-900">{room.name}</h2>
        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-600">
          {room.description || 'Settle in and enjoy a comfortable stay.'}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <svg
              aria-hidden="true"
              className="h-4 w-4 text-indigo-600"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm10 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            Up to {room.capacity} {room.capacity === 1 ? 'guest' : 'guests'}
          </span>
          {room.bedType && <span>· {room.bedType}</span>}
          {room.sizeSqFt ? <span>· {room.sizeSqFt} sq ft</span> : null}
        </div>

        {visibleAmenities.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {visibleAmenities.map((amenity) => (
              <span
                key={amenity}
                className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700"
              >
                {amenity}
              </span>
            ))}
            {extraAmenitiesCount > 0 && (
              <span className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700">
                +{extraAmenitiesCount} more
              </span>
            )}
          </div>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 pt-5">
          <div>
            <p className="text-xl font-bold text-slate-900">
              ₹{Number(room.pricePerNight).toLocaleString('en-IN')}
              <span className="ml-1 text-sm font-medium text-slate-500">/ night</span>
            </p>
            <p className="text-[11px] text-slate-500">+ 12% taxes &amp; fees</p>
          </div>
          <Link
            to={`/rooms/${room._id}${query}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30"
          >
            View &amp; book <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
