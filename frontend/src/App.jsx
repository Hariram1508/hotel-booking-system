import { Link, Route, Routes } from 'react-router-dom';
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
              <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">404</p>
                <h1 className="mt-2 font-display text-2xl font-bold text-slate-900">
                  Page not found
                </h1>
                <p className="mt-2 text-sm text-slate-600">
                  The page you&apos;re looking for doesn&apos;t exist or has been moved.
                </p>
                <Link
                  to="/"
                  className="mt-6 inline-flex rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  Back to Home
                </Link>
              </div>
            }
          />
        </Routes>
      </main>
      <footer className="no-print border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <Link to="/" className="font-display text-xl font-bold text-slate-900">
                Stay<span className="text-indigo-600">Easy</span>
              </Link>
              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-600">
                Boutique stays curated for comfort, calm, and effortless planning. Real-time room
                availability with transparent pricing and instant booking confirmation.
              </p>
            </div>

            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Explore
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li>
                  <Link to="/rooms" className="transition hover:text-indigo-600">
                    All Rooms & Suites
                  </Link>
                </li>
                <li>
                  <Link to="/rooms?type=Suite" className="transition hover:text-indigo-600">
                    Luxury Suites
                  </Link>
                </li>
                <li>
                  <Link to="/my-bookings" className="transition hover:text-indigo-600">
                    Manage My Bookings
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="transition hover:text-indigo-600">
                    Hotel Management
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Guest Offers
              </h2>
              <p className="mt-3 text-sm text-slate-600">
                Use code{' '}
                <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-xs font-bold text-indigo-700">
                  WELCOME10
                </span>{' '}
                for 10% off or{' '}
                <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-xs font-bold text-indigo-700">
                  STAY500
                </span>{' '}
                on bookings ₹3,000+.
              </p>
              <p className="mt-3 text-xs text-slate-500">24/7 Front Desk · concierge@stayeasy.com</p>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <span>© {new Date().getFullYear()} StayEasy Hospitality. All rights reserved.</span>
            <span>Check-in 2:00 PM · Check-out 11:00 AM</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
