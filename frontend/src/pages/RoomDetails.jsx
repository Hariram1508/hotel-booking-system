import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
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

  if (error) return <p className="text-center text-red-600 py-12">{error}</p>;
  if (!room) return <p className="text-center text-gray-500 py-12">Loading...</p>;

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="lg:col-span-2 bg-white rounded-xl shadow overflow-hidden">
        <img
          src={room.image || `https://picsum.photos/seed/${room._id}/1200/600`}
          alt={room.name}
          className="w-full h-80 object-cover"
        />
        <div className="p-6">
          <span className="text-xs font-semibold text-indigo-600 uppercase">{room.type}</span>
          <h1 className="text-3xl font-bold mt-1">{room.name}</h1>
          <p className="text-gray-600 mt-3">{room.description}</p>
          <p className="mt-4 text-gray-700">👥 Capacity: {room.capacity} guests</p>
          <p className="mt-1 text-gray-700">💰 ₹{room.pricePerNight} per night</p>

          {room.amenities?.length > 0 && (
            <div className="mt-5">
              <h3 className="font-semibold mb-2">Amenities</h3>
              <div className="flex flex-wrap gap-2">
                {room.amenities.map((a) => (
                  <span key={a} className="bg-indigo-50 text-indigo-700 text-sm px-3 py-1 rounded-full">
                    {a}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <BookingForm
        room={room}
        initialCheckIn={searchParams.get('checkIn') || ''}
        initialCheckOut={searchParams.get('checkOut') || ''}
        initialGuests={searchParams.get('guests') || 1}
      />
    </div>
  );
}
