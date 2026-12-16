import { Link, NavLink } from 'react-router-dom';

const linkClass = ({ isActive }) =>
  `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-indigo-600 ${
    isActive ? 'bg-indigo-800 text-white' : 'text-indigo-100 hover:bg-indigo-500'
  }`;

export default function Navbar() {
  return (
    <nav className="bg-indigo-600 shadow">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:h-16 sm:flex-row sm:items-center sm:justify-between sm:py-0">
        <Link to="/" className="w-fit text-xl font-bold text-white">🏨 StayEasy</Link>
        <div className="flex max-w-full gap-1 overflow-x-auto pb-1 sm:gap-2 sm:overflow-visible sm:pb-0">
          <NavLink to="/" end className={linkClass}>Home</NavLink>
          <NavLink to="/rooms" className={linkClass}>Rooms</NavLink>
          <NavLink to="/my-bookings" className={linkClass}>My Bookings</NavLink>
          <NavLink to="/admin" className={linkClass}>Admin</NavLink>
        </div>
      </div>
    </nav>
  );
}
