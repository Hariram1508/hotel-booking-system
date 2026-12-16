import { Link } from 'react-router-dom';

export default function RoomCard({ room, query = '' }) {
  return (
    <div className="bg-white rounded-xl shadow hover:shadow-lg transition overflow-hidden flex flex-col">
      <img
        src={room.image || `https://picsum.photos/seed/${room._id}/800/500`}
        alt={room.name}
        className="h-48 w-full object-cover"
      />
      <div className="p-4 flex-1 flex flex-col">
        <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wide">
          {room.type}
        </span>
        <h3 className="text-lg font-semibold text-gray-800">{room.name}</h3>
        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{room.description}</p>
        <p className="text-sm text-gray-500 mt-2">👥 Up to {room.capacity} guests</p>

        <div className="mt-auto pt-4 flex items-center justify-between">
          <p className="text-xl font-bold text-gray-900">
            ₹{room.pricePerNight}
            <span className="text-sm font-normal text-gray-500">/night</span>
          </p>
          <Link
            to={`/rooms/${room._id}${query}`}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-4 py-2 rounded-lg"
          >
            View & Book
          </Link>
        </div>
      </div>
    </div>
  );
}
