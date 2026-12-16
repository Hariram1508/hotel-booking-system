import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Rooms from './pages/Rooms';
import RoomDetails from './pages/RoomDetails';
import MyBookings from './pages/MyBookings';
import Admin from './pages/Admin';

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:py-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/rooms" element={<Rooms />} />
          <Route path="/rooms/:id" element={<RoomDetails />} />
          <Route path="/my-bookings" element={<MyBookings />} />
          <Route path="/admin" element={<Admin />} />
          <Route
            path="*"
            element={
              <p className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center font-medium text-slate-600">
                Page not found
              </p>
            }
          />
        </Routes>
      </main>
      <footer className="border-t border-slate-200 bg-white/70 px-4 py-6 text-sm text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-semibold text-slate-700">
            © {new Date().getFullYear()} StayEasy Hotel Booking
          </span>
          <span>Find a place to unwind.</span>
        </div>
      </footer>
    </div>
  );
}
