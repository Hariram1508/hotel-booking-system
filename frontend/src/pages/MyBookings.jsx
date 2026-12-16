import { useState } from 'react';
import { getBookings, cancelBooking } from '../services/api';

const statusStyle = {
  confirmed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function MyBookings() {
  const [email, setEmail] = useState('');
  const [bookings, setBookings] = useState([]);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');

  const fetchBookings = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setBookings(await getBookings(email));
      setSearched(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not fetch bookings');
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      const updated = await cancelBooking(id);
      setBookings((list) => list.map((b) => (b._id === id ? { ...b, status: updated.status } : b)));
    } catch (err) {
      alert(err.response?.data?.message || 'Cancel failed');
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">My Bookings</h1>

      <form onSubmit={fetchBookings} className="flex gap-2 mb-6">
        <input type="email" required placeholder="Enter your booking email"
          value={email} onChange={(e) => setEmail(e.target.value)}
          className="flex-1 border rounded-lg px-3 py-2" />
        <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 rounded-lg">
          Find
        </button>
      </form>

      {error && <p className="text-red-600 mb-4">{error}</p>}
      {searched && bookings.length === 0 && (
        <p className="text-gray-500">No bookings found for this email.</p>
      )}

      <div className="space-y-4">
        {bookings.map((b) => (
          <div key={b._id} className="bg-white rounded-xl shadow p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h3 className="font-semibold text-lg">{b.room?.name || 'Room'}</h3>
              <p className="text-sm text-gray-500">
                {new Date(b.checkIn).toDateString()} → {new Date(b.checkOut).toDateString()}
              </p>
              <p className="text-sm text-gray-500">Guests: {b.guests} · Total: ₹{b.totalPrice}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-xs font-semibold px-3 py-1 rounded-full ${statusStyle[b.status]}`}>
                {b.status.toUpperCase()}
              </span>
              {b.status === 'confirmed' && (
                <button onClick={() => handleCancel(b._id)}
                  className="text-sm text-red-600 border border-red-300 hover:bg-red-50 px-3 py-1.5 rounded-lg">
                  Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
