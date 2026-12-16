import { useEffect, useState } from 'react';
import { getRooms, createRoom, deleteRoom } from '../services/api';

const emptyForm = {
  name: '',
  type: 'Single',
  description: '',
  pricePerNight: '',
  capacity: 1,
  amenities: '',
  image: '',
};

const inputClass = 'w-full border rounded-lg px-3 py-2';

export default function Admin() {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState('');

  const loadRooms = () => getRooms().then(setRooms).catch(() => setMessage('Failed to load rooms'));

  useEffect(() => {
    loadRooms();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleAdd = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      await createRoom({
        ...form,
        pricePerNight: Number(form.pricePerNight),
        capacity: Number(form.capacity),
        amenities: form.amenities.split(',').map((a) => a.trim()).filter(Boolean),
      });
      setForm(emptyForm);
      setMessage('Room added successfully');
      loadRooms();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to add room');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this room?')) return;
    try {
      await deleteRoom(id);
      loadRooms();
    } catch {
      setMessage('Failed to delete room');
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <form onSubmit={handleAdd} className="bg-white rounded-xl shadow p-6 space-y-3">
        <h2 className="text-xl font-bold">Add New Room</h2>

        <input name="name" placeholder="Room name" value={form.name} onChange={handleChange} className={inputClass} required />

        <select name="type" value={form.type} onChange={handleChange} className={inputClass}>
          <option>Single</option>
          <option>Double</option>
          <option>Suite</option>
          <option>Deluxe</option>
        </select>

        <textarea name="description" placeholder="Description" value={form.description} onChange={handleChange} className={inputClass} rows="3" />

        <div className="grid grid-cols-2 gap-3">
          <input name="pricePerNight" type="number" min="0" placeholder="Price per night (₹)"
            value={form.pricePerNight} onChange={handleChange} className={inputClass} required />
          <input name="capacity" type="number" min="1" max="10" placeholder="Capacity"
            value={form.capacity} onChange={handleChange} className={inputClass} required />
        </div>

        <input name="amenities" placeholder="Amenities (comma separated: Wi-Fi, AC, TV)"
          value={form.amenities} onChange={handleChange} className={inputClass} />

        <input name="image" placeholder="Image URL (optional)" value={form.image} onChange={handleChange} className={inputClass} />

        <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-lg font-semibold">
          Add Room
        </button>

        {message && <p className="text-sm text-indigo-700">{message}</p>}
      </form>

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-xl font-bold mb-4">Existing Rooms ({rooms.length})</h2>
        <ul className="divide-y">
          {rooms.map((r) => (
            <li key={r._id} className="py-3 flex items-center justify-between">
              <div>
                <p className="font-semibold">{r.name}</p>
                <p className="text-sm text-gray-500">{r.type} · ₹{r.pricePerNight}/night</p>
              </div>
              <button onClick={() => handleDelete(r._id)}
                className="text-sm text-red-600 hover:underline">
                Delete
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
