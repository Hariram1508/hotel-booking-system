import { useCallback, useEffect, useState } from 'react';
import ConfirmModal from '../components/ConfirmModal';
import {
  ADMIN_TOKEN_KEY,
  createRoom,
  deleteRoom,
  getAdminBookings,
  getAdminRooms,
  getCurrentUser,
  loginAdmin,
  updateBookingStatus,
  updateRoom,
} from '../services/api';

const emptyRoomForm = {
  name: '',
  type: 'Single',
  description: '',
  pricePerNight: '',
  capacity: 1,
  bedType: '',
  sizeSqFt: '',
  amenities: '',
  image: '',
  isAvailable: true,
};

const inputClass =
  'mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10';

const statusBadgeClass = {
  confirmed: 'bg-emerald-50 text-emerald-700',
  checked_in: 'bg-indigo-50 text-indigo-700',
  completed: 'bg-slate-100 text-slate-700',
  cancelled: 'bg-rose-50 text-rose-700',
};

const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price || 0);

const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

export default function Admin() {
  const [adminUser, setAdminUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState('bookings');
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({
    totalBookings: 0,
    confirmedCount: 0,
    checkedInCount: 0,
    completedCount: 0,
    cancelledCount: 0,
    totalRevenue: 0,
  });

  const [bookingFilter, setBookingFilter] = useState({ status: 'all', search: '' });
  const [loadingData, setLoadingData] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [form, setForm] = useState(emptyRoomForm);
  const [savingRoom, setSavingRoom] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [updatingRoom, setUpdatingRoom] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingRoom, setDeletingRoom] = useState(false);

  const loadDashboard = useCallback(async (filterOverride) => {
    setLoadingData(true);
    try {
      const activeFilter = filterOverride || bookingFilter;
      const [roomsRes, bookingsRes] = await Promise.all([
        getAdminRooms(),
        getAdminBookings({
          status: activeFilter.status,
          ...(activeFilter.search.trim() ? { search: activeFilter.search.trim() } : {}),
        }),
      ]);
      setRooms(roomsRes);
      setBookings(bookingsRes.bookings || []);
      setStats(
        bookingsRes.stats || {
          totalBookings: 0,
          confirmedCount: 0,
          checkedInCount: 0,
          completedCount: 0,
          cancelledCount: 0,
          totalRevenue: 0,
        }
      );
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem(ADMIN_TOKEN_KEY);
        setAdminUser(null);
      } else {
        setMessage({
          type: 'error',
          text: err.response?.data?.message || 'Failed to load dashboard data',
        });
      }
    } finally {
      setLoadingData(false);
    }
  }, [bookingFilter]);

  useEffect(() => {
    const token = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (!token) {
      setAuthChecking(false);
      return;
    }

    getCurrentUser()
      .then((user) => {
        if (user.role === 'admin') {
          setAdminUser(user);
        } else {
          localStorage.removeItem(ADMIN_TOKEN_KEY);
        }
      })
      .catch(() => {
        localStorage.removeItem(ADMIN_TOKEN_KEY);
      })
      .finally(() => setAuthChecking(false));
  }, []);

  useEffect(() => {
    if (adminUser) {
      loadDashboard();
    }
  }, [adminUser, loadDashboard]);

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const data = await loginAdmin(loginForm);
      if (data.user?.role !== 'admin') {
        setLoginError('This account does not have admin privileges.');
        return;
      }
      localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
      setAdminUser(data.user);
      setLoginForm({ email: '', password: '' });
    } catch (err) {
      setLoginError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setAdminUser(null);
    setRooms([]);
    setBookings([]);
  };

  const handleAddRoom = async (event) => {
    event.preventDefault();
    setMessage({ type: '', text: '' });
    setSavingRoom(true);
    try {
      await createRoom({
        ...form,
        pricePerNight: Number(form.pricePerNight),
        capacity: Number(form.capacity),
        sizeSqFt: form.sizeSqFt ? Number(form.sizeSqFt) : undefined,
        amenities: form.amenities
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean),
      });
      setForm(emptyRoomForm);
      setMessage({ type: 'success', text: 'Room added successfully' });
      await loadDashboard();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to add room',
      });
    } finally {
      setSavingRoom(false);
    }
  };

  const handleSaveEdit = async (event) => {
    event.preventDefault();
    if (!editingRoom) return;
    setMessage({ type: '', text: '' });
    setUpdatingRoom(true);
    try {
      const updated = await updateRoom(editingRoom._id, {
        name: editingRoom.name,
        type: editingRoom.type,
        description: editingRoom.description,
        pricePerNight: Number(editingRoom.pricePerNight),
        capacity: Number(editingRoom.capacity),
        bedType: editingRoom.bedType,
        sizeSqFt: editingRoom.sizeSqFt ? Number(editingRoom.sizeSqFt) : undefined,
        image: editingRoom.image,
        isAvailable: editingRoom.isAvailable,
        amenities:
          typeof editingRoom.amenitiesText === 'string'
            ? editingRoom.amenitiesText
                .split(',')
                .map((a) => a.trim())
                .filter(Boolean)
            : editingRoom.amenities,
      });
      setRooms((curr) => curr.map((r) => (r._id === updated._id ? updated : r)));
      setEditingRoom(null);
      setMessage({ type: 'success', text: 'Room updated successfully' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update room',
      });
    } finally {
      setUpdatingRoom(false);
    }
  };

  const handleToggleAvailability = async (room) => {
    setMessage({ type: '', text: '' });
    try {
      const updated = await updateRoom(room._id, { isAvailable: !room.isAvailable });
      setRooms((curr) => curr.map((r) => (r._id === updated._id ? updated : r)));
      setMessage({
        type: 'success',
        text: `${updated.name} marked as ${updated.isAvailable ? 'available' : 'unavailable'}.`,
      });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update availability',
      });
    }
  };

  const confirmDeleteRoom = async () => {
    if (!deleteTarget) return;
    setMessage({ type: '', text: '' });
    setDeletingRoom(true);
    try {
      await deleteRoom(deleteTarget._id);
      setRooms((curr) => curr.filter((r) => r._id !== deleteTarget._id));
      setMessage({ type: 'success', text: 'Room deleted successfully' });
      setDeleteTarget(null);
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to delete room',
      });
      setDeleteTarget(null);
    } finally {
      setDeletingRoom(false);
    }
  };

  const handleBookingStatusChange = async (bookingId, status) => {
    setMessage({ type: '', text: '' });
    try {
      await updateBookingStatus(bookingId, status);
      setMessage({
        type: 'success',
        text: `Booking status updated to ${status.replace('_', ' ')}.`,
      });
      await loadDashboard();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update booking status',
      });
    }
  };

  if (authChecking) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-medium text-slate-600">Checking admin session...</p>
      </div>
    );
  }

  if (!adminUser) {
    return (
      <section className="mx-auto max-w-md py-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
            Protected portal
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold text-slate-900">
            StayEasy Admin Sign In
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Sign in to manage room inventory, availability, and guest reservations.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="text-sm font-semibold text-slate-700">
                Admin email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                placeholder="admin@stayeasy.com"
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="text-sm font-semibold text-slate-700">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                className={inputClass}
              />
            </div>

            {loginError && (
              <p
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-800"
              >
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {loggingIn ? 'Signing in...' : 'Sign in to dashboard'}
            </button>
          </form>

          {import.meta.env.DEV && (
            <div className="mt-5 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
              <p className="font-semibold text-slate-700">Local demo admin credentials</p>
              <p className="mt-1 font-mono">admin@stayeasy.com / Admin@123</p>
              <button
                type="button"
                onClick={() =>
                  setLoginForm({ email: 'admin@stayeasy.com', password: 'Admin@123' })
                }
                className="mt-2 font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Fill demo credentials &rarr;
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-8">
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
            StayEasy Management
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Hotel Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Signed in as <span className="font-semibold text-slate-900">{adminUser.email}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Sign out
        </button>
      </header>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['Total revenue', formatPrice(stats.totalRevenue), 'Excludes cancelled stays'],
          ['Confirmed stays', stats.confirmedCount, `${stats.checkedInCount} checked in`],
          ['Total bookings', stats.totalBookings, `${stats.cancelledCount} cancelled`],
          ['Rooms listed', rooms.length, `${rooms.filter((r) => r.isAvailable).length} active`],
        ].map(([label, value, sub]) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</p>
            <p className="mt-2 font-display text-3xl font-bold text-slate-900">{value}</p>
            <p className="mt-1 text-xs text-slate-500">{sub}</p>
          </div>
        ))}
      </div>

      {message.text && (
        <p
          role={message.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            message.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          {message.text}
        </p>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        {[
          { id: 'bookings', label: `Bookings (${bookings.length})` },
          { id: 'rooms', label: `Rooms (${rooms.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === tab.id
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'bookings' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
            <input
              type="search"
              placeholder="Search guest name, email, or booking ref..."
              value={bookingFilter.search}
              onChange={(e) =>
                setBookingFilter((curr) => ({ ...curr, search: e.target.value }))
              }
              className="min-h-10 flex-1 rounded-xl border border-slate-300 px-3.5 text-sm outline-none focus:border-indigo-500"
            />
            <select
              aria-label="Filter bookings by status"
              value={bookingFilter.status}
              onChange={(e) =>
                setBookingFilter((curr) => ({ ...curr, status: e.target.value }))
              }
              className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium outline-none focus:border-indigo-500"
            >
              <option value="all">All statuses</option>
              <option value="confirmed">Confirmed</option>
              <option value="checked_in">Checked in</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {loadingData ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Loading bookings...
            </div>
          ) : bookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              No bookings match the current filter.
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map((booking) => (
                <article
                  key={booking._id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {booking.bookingRef && (
                        <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700">
                          {booking.bookingRef}
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                          statusBadgeClass[booking.status] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {booking.status.replace('_', ' ')}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        · {booking.paymentStatus === 'paid' ? 'Paid' : booking.paymentStatus === 'refunded' ? 'Refunded' : 'Pay at hotel'}
                      </span>
                    </div>
                    <h2 className="text-base font-bold text-slate-900">
                      {booking.guestName}{' '}
                      <span className="text-sm font-normal text-slate-500">
                        ({booking.guestEmail}
                        {booking.guestPhone ? ` · ${booking.guestPhone}` : ''})
                      </span>
                    </h2>
                    <p className="text-sm text-slate-600">
                      <span className="font-semibold text-slate-800">
                        {booking.room?.name || 'Room'}
                      </span>{' '}
                      · {formatDate(booking.checkIn)} &rarr; {formatDate(booking.checkOut)} ·{' '}
                      {booking.guests} {booking.guests === 1 ? 'guest' : 'guests'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 lg:border-t-0 lg:pt-0">
                    <p className="mr-2 text-lg font-bold text-slate-900">
                      {formatPrice(booking.totalPrice)}
                    </p>
                    {booking.status === 'confirmed' && (
                      <button
                        type="button"
                        onClick={() => handleBookingStatusChange(booking._id, 'checked_in')}
                        className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                      >
                        Check in
                      </button>
                    )}
                    {booking.status === 'checked_in' && (
                      <button
                        type="button"
                        onClick={() => handleBookingStatusChange(booking._id, 'completed')}
                        className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                      >
                        Complete stay
                      </button>
                    )}
                    {(booking.status === 'confirmed' || booking.status === 'checked_in') && (
                      <button
                        type="button"
                        onClick={() => handleBookingStatusChange(booking._id, 'cancelled')}
                        className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'rooms' && (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <form
            onSubmit={handleAddRoom}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">
              New listing
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-900">Add a room</h2>

            <div className="mt-4">
              <label htmlFor="room-name" className="text-xs font-semibold text-slate-700">
                Room name
              </label>
              <input
                id="room-name"
                required
                placeholder="e.g. Garden view suite"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="room-type" className="text-xs font-semibold text-slate-700">
                  Room type
                </label>
                <select
                  id="room-type"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className={inputClass}
                >
                  <option>Single</option>
                  <option>Double</option>
                  <option>Deluxe</option>
                  <option>Suite</option>
                </select>
              </div>
              <div>
                <label htmlFor="room-bed" className="text-xs font-semibold text-slate-700">
                  Bed type
                </label>
                <input
                  id="room-bed"
                  placeholder="e.g. 1 King Bed"
                  value={form.bedType}
                  onChange={(e) => setForm({ ...form, bedType: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="room-description" className="text-xs font-semibold text-slate-700">
                Description
              </label>
              <textarea
                id="room-description"
                rows="3"
                placeholder="Describe what makes this room special"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className={`${inputClass} resize-y`}
              />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="room-price" className="text-xs font-semibold text-slate-700">
                  Price (₹)
                </label>
                <input
                  id="room-price"
                  type="number"
                  min="0"
                  required
                  placeholder="2500"
                  value={form.pricePerNight}
                  onChange={(e) => setForm({ ...form, pricePerNight: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="room-capacity" className="text-xs font-semibold text-slate-700">
                  Guests
                </label>
                <input
                  id="room-capacity"
                  type="number"
                  min="1"
                  max="10"
                  required
                  value={form.capacity}
                  onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="room-size" className="text-xs font-semibold text-slate-700">
                  Size (sq ft)
                </label>
                <input
                  id="room-size"
                  type="number"
                  min="0"
                  placeholder="350"
                  value={form.sizeSqFt}
                  onChange={(e) => setForm({ ...form, sizeSqFt: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="room-amenities" className="text-xs font-semibold text-slate-700">
                Amenities (comma separated)
              </label>
              <input
                id="room-amenities"
                placeholder="Wi-Fi, AC, Smart TV, Breakfast"
                value={form.amenities}
                onChange={(e) => setForm({ ...form, amenities: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="mt-4">
              <label htmlFor="room-image" className="text-xs font-semibold text-slate-700">
                Image URL <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="room-image"
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                className={inputClass}
              />
            </div>

            {form.image && (
              <img
                src={form.image}
                alt="Preview"
                className="mt-4 h-40 w-full rounded-xl bg-slate-100 object-cover"
              />
            )}

            <button
              type="submit"
              disabled={savingRoom}
              className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {savingRoom ? 'Adding room...' : 'Add room'}
            </button>
          </form>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">
                  Inventory
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                  Existing rooms
                </h2>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                {rooms.length} total
              </span>
            </div>

            {rooms.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                No rooms listed yet.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {rooms.map((room) => (
                  <li
                    key={room._id}
                    className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                  >
                    <img
                      src={room.image || `https://picsum.photos/seed/${room._id}/160/120`}
                      alt=""
                      loading="lazy"
                      className="h-16 w-20 shrink-0 rounded-lg bg-slate-100 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-semibold text-slate-900">{room.name}</p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            room.isAvailable
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {room.isAvailable ? 'Active' : 'Hidden'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {room.type} · {formatPrice(room.pricePerNight)}/night · Max {room.capacity}{' '}
                        guests
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleAvailability(room)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        {room.isAvailable ? 'Pause' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingRoom({
                            ...room,
                            amenitiesText: (room.amenities || []).join(', '),
                          })
                        }
                        className="rounded-lg bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(room)}
                        className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {/* Edit Room Modal */}
      {editingRoom && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Edit room"
        >
          <form
            onSubmit={handleSaveEdit}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <h2 className="font-display text-xl font-bold text-slate-900">Edit room</h2>
            <div className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700">Name</label>
                <input
                  required
                  value={editingRoom.name}
                  onChange={(e) => setEditingRoom({ ...editingRoom, name: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700">Type</label>
                  <select
                    value={editingRoom.type}
                    onChange={(e) => setEditingRoom({ ...editingRoom, type: e.target.value })}
                    className={inputClass}
                  >
                    <option>Single</option>
                    <option>Double</option>
                    <option>Deluxe</option>
                    <option>Suite</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Bed type</label>
                  <input
                    value={editingRoom.bedType || ''}
                    onChange={(e) => setEditingRoom({ ...editingRoom, bedType: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700">Price per night (₹)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editingRoom.pricePerNight}
                    onChange={(e) =>
                      setEditingRoom({ ...editingRoom, pricePerNight: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Capacity</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    required
                    value={editingRoom.capacity}
                    onChange={(e) => setEditingRoom({ ...editingRoom, capacity: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Description</label>
                <textarea
                  rows="3"
                  value={editingRoom.description || ''}
                  onChange={(e) =>
                    setEditingRoom({ ...editingRoom, description: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">
                  Amenities (comma separated)
                </label>
                <input
                  value={editingRoom.amenitiesText}
                  onChange={(e) =>
                    setEditingRoom({ ...editingRoom, amenitiesText: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Image URL</label>
                <input
                  type="url"
                  value={editingRoom.image || ''}
                  onChange={(e) => setEditingRoom({ ...editingRoom, image: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingRoom(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updatingRoom}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {updatingRoom ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this room?"
        message={
          deleteTarget
            ? `Permanently delete "${deleteTarget.name}"? Rooms with active upcoming bookings cannot be deleted.`
            : ''
        }
        confirmLabel="Delete room"
        cancelLabel="Cancel"
        loading={deletingRoom}
        onConfirm={confirmDeleteRoom}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}
