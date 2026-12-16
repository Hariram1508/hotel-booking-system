import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getRooms, searchAvailable } from '../services/api';
import RoomCard from '../components/RoomCard';

const ROOM_TYPES = ['Single', 'Double', 'Suite', 'Deluxe'];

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

  const visibleRooms = type ? rooms.filter((r) => r.type === type) : rooms;
  const query = checkIn && checkOut ? `?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}` : '';

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Available Rooms</h1>
          {checkIn && checkOut && (
            <p className="text-sm text-gray-500">
              {checkIn} → {checkOut} · {guests} guest(s)
            </p>
          )}
        </div>
        <select value={type} onChange={(e) => setType(e.target.value)}
          className="border rounded-lg px-3 py-2 bg-white">
          <option value="">All types</option>
          {ROOM_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      {loading && <p className="text-center text-gray-500 py-12">Loading rooms...</p>}
      {error && <p className="text-center text-red-600 py-12">{error}</p>}

      {!loading && !error && visibleRooms.length === 0 && (
        <p className="text-center text-gray-500 py-12">No rooms available for this search.</p>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visibleRooms.map((room) => (
          <RoomCard key={room._id} room={room} query={query} />
        ))}
      </div>
    </div>
  );
}
