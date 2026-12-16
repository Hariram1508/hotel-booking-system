import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];
  const [search, setSearch] = useState({ checkIn: '', checkOut: '', guests: 1 });

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(search).toString();
    navigate(`/rooms?${params}`);
  };

  return (
    <section>
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl p-10 text-center shadow">
        <h1 className="text-4xl font-bold mb-3">Find your perfect stay</h1>
        <p className="text-indigo-100 mb-8">Book comfortable rooms at the best prices.</p>

        <form onSubmit={handleSearch}
          className="bg-white text-gray-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="text-left">
            <label className="text-xs font-semibold text-gray-500">CHECK-IN</label>
            <input type="date" min={today} value={search.checkIn} required
              onChange={(e) => setSearch({ ...search, checkIn: e.target.value })}
              className="w-full border rounded-lg px-3 py-2" />
          </div>
          <div className="text-left">
            <label className="text-xs font-semibold text-gray-500">CHECK-OUT</label>
            <input type="date" min={search.checkIn || today} value={search.checkOut} required
              onChange={(e) => setSearch({ ...search, checkOut: e.target.value })}
              className="w-full border rounded-lg px-3 py-2" />
          </div>
          <div className="text-left">
            <label className="text-xs font-semibold text-gray-500">GUESTS</label>
            <input type="number" min="1" max="10" value={search.guests}
              onChange={(e) => setSearch({ ...search, guests: e.target.value })}
              className="w-full border rounded-lg px-3 py-2" />
          </div>
          <button type="submit"
            className="self-end bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg py-2.5">
            Search Rooms
          </button>
        </form>
      </div>
    </section>
  );
}
