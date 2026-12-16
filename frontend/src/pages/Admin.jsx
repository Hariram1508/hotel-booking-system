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

const inputClass =
  'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10';

export default function Admin() {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState('');

  const loadRooms = async () => {
    setRoomsLoading(true);
    try {
      setRooms(await getRooms());
    } catch {
      setMessage({ type: 'error', text: 'Failed to load rooms' });
    } finally {
      setRoomsLoading(false);
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const handleChange = (event) =>
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const handleAdd = async (event) => {
    event.preventDefault();
    setMessage({ type: '', text: '' });
    setSaving(true);
    try {
      await createRoom({
        ...form,
        pricePerNight: Number(form.pricePerNight),
        capacity: Number(form.capacity),
        amenities: form.amenities.split(',').map((amenity) => amenity.trim()).filter(Boolean),
      });
      setForm(emptyForm);
      setMessage({ type: 'success', text: 'Room added successfully' });
      await loadRooms();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to add room',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this room?')) return;

    setMessage({ type: '', text: '' });
    setDeletingId(id);
    try {
      await deleteRoom(id);
      setRooms((current) => current.filter((room) => room._id !== id));
      setMessage({ type: 'success', text: 'Room deleted successfully' });
    } catch {
      setMessage({ type: 'error', text: 'Failed to delete room' });
    } finally {
      setDeletingId('');
    }
  };

  return (
    <section>
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600">
          StayEasy management
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Manage your rooms
        </h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          Add rooms to your collection and keep your listings up to date.
        </p>
      </header>

      {message.text && (
        <p
          role={message.type === 'error' ? 'alert' : 'status'}
          className={`mb-6 rounded-xl border px-4 py-3 text-sm font-medium ${
            message.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          {message.text}
        </p>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <form
          onSubmit={handleAdd}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">
              New listing
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">Add a room</h2>
          </div>

          <div>
            <label htmlFor="room-name" className="text-sm font-semibold text-slate-700">
              Room name
            </label>
            <input
              id="room-name"
              name="name"
              placeholder="e.g. Garden view suite"
              value={form.name}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </div>

          <div className="mt-4">
            <label htmlFor="room-type" className="text-sm font-semibold text-slate-700">
              Room type
            </label>
            <select
              id="room-type"
              name="type"
              value={form.type}
              onChange={handleChange}
              className={inputClass}
            >
              <option>Single</option>
              <option>Double</option>
              <option>Suite</option>
              <option>Deluxe</option>
            </select>
          </div>

          <div className="mt-4">
            <label htmlFor="room-description" className="text-sm font-semibold text-slate-700">
              Description
            </label>
            <textarea
              id="room-description"
              name="description"
              placeholder="Describe what makes this room special"
              value={form.description}
              onChange={handleChange}
              className={`${inputClass} resize-y`}
              rows="3"
            />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="room-price" className="text-sm font-semibold text-slate-700">
                Price per night (₹)
              </label>
              <input
                id="room-price"
                name="pricePerNight"
                type="number"
                min="0"
                placeholder="2500"
                value={form.pricePerNight}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>
            <div>
              <label htmlFor="room-capacity" className="text-sm font-semibold text-slate-700">
                Guest capacity
              </label>
              <input
                id="room-capacity"
                name="capacity"
                type="number"
                min="1"
                max="10"
                value={form.capacity}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="room-amenities" className="text-sm font-semibold text-slate-700">
              Amenities
            </label>
            <input
              id="room-amenities"
              name="amenities"
              placeholder="Wi-Fi, AC, TV"
              value={form.amenities}
              onChange={handleChange}
              className={inputClass}
            />
            <p className="mt-1 text-xs text-slate-500">Separate each amenity with a comma.</p>
          </div>

          <div className="mt-4">
            <label htmlFor="room-image" className="text-sm font-semibold text-slate-700">
              Room image URL <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <input
              id="room-image"
              name="image"
              type="url"
              placeholder="https://example.com/room.jpg"
              value={form.image}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          {form.image && (
            <img
              src={form.image}
              alt="Room image preview"
              className="mt-4 h-40 w-full rounded-xl bg-slate-100 object-cover"
            />
          )}

          <button
            type="submit"
            disabled={saving}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? 'Adding room...' : 'Add room'}
          </button>
        </form>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">
                Your collection
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">Existing rooms</h2>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-700">
              {rooms.length}
            </span>
          </div>

          {roomsLoading && (
            <div className="space-y-3" aria-label="Loading rooms">
              {[1, 2, 3].map((item) => (
                <div key={item} className="flex animate-pulse gap-3 rounded-xl bg-slate-50 p-3">
                  <div className="h-16 w-20 rounded-lg bg-slate-200" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-4 w-2/3 rounded bg-slate-200" />
                    <div className="h-3 w-1/3 rounded bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!roomsLoading && rooms.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-300 px-5 py-10 text-center">
              <p className="font-semibold text-slate-800">No rooms listed yet</p>
              <p className="mt-1 text-sm text-slate-500">Add your first room using the form.</p>
            </div>
          )}

          {!roomsLoading && rooms.length > 0 && (
            <ul className="divide-y divide-slate-100">
              {rooms.map((room) => (
                <li key={room._id} className="flex items-center gap-3 py-4 first:pt-0 last:pb-0">
                  <img
                    src={room.image || `https://picsum.photos/seed/${room._id}/160/120`}
                    alt=""
                    loading="lazy"
                    className="h-16 w-20 shrink-0 rounded-lg bg-slate-100 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-slate-900">{room.name}</p>
                    <p className="mt-0.5 text-sm text-slate-500">
                      {room.type} <span aria-hidden="true">·</span> ₹
                      {Number(room.pricePerNight).toLocaleString('en-IN')}/night
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={deletingId === room._id}
                    onClick={() => handleDelete(room._id)}
                    className="shrink-0 rounded-lg px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {deletingId === room._id ? 'Deleting...' : 'Delete'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </section>
  );
}
