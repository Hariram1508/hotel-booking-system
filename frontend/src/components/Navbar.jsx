import { Link, NavLink } from 'react-router-dom';

const linkClass = ({ isActive }) =>
  `px-3 py-2 rounded-md text-sm font-medium transition ${
    isActive ? 'bg-indigo-800 text-white' : 'text-indigo-100 hover:bg-indigo-500'
  }`;

export default function Navbar() {
  return (
    <nav className="bg-indigo-600 shadow">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-white text-xl font-bold">🏨 StayEasy</Link>
        <div className="flex gap-2">
          <NavLink to="/" end className={linkClass}>Home</NavLink>
          <NavLink to="/rooms" className={linkClass}>Rooms</NavLink>
          <NavLink to="/my-bookings" className={linkClass}>My Bookings</NavLink>
          <NavLink to="/admin" className={linkClass}>Admin</NavLink>
        </div>
      </div>
    </nav>
  );
}
