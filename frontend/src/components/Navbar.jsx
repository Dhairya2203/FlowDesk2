
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Logo from './Logo.jsx';
import { useAuth } from '../auth.jsx';

const HOME = {
  patient: ['/dashboard', 'My appointments'],
  clinic: ['/clinic', 'Clinic dashboard'],
  doctor: ['/doctor', 'Doctor dashboard'],
  admin: ['/admin', 'Admin']
};
const AUTH_POPUPS = new Set([
  '/login',
  '/register',
  '/clinic-login',
  '/doctor-login',
  '/register-clinic'
]);
export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const home = user && HOME[user.role];

  // Use the underlying page when an authentication popup is open.
  const displayLocation = AUTH_POPUPS.has(loc.pathname)
    ? (loc.state?.bg || { pathname: '/' })
    : loc;

  const isHome = displayLocation.pathname === '/';

  const handleHomeClick = (e) => {
    if (isHome) {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  };

  return (
    <header className="sticky top-0 z-[1000] h-0">
      <div className="px-3 pt-3">
        <nav className="glass mx-auto flex max-w-6xl items-center justify-between rounded-full px-4 py-2.5 sm:px-5">

          <Link
            to="/"
            aria-label="Home"
            onClick={handleHomeClick}
            className="inline-flex items-center"
          >
            <span className="relative inline-grid items-center">

              {/* FlowDesk logo */}
              <span
                className={`col-start-1 row-start-1 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isHome
                    ? 'scale-100 opacity-100'
                    : 'scale-[0.97] opacity-0 pointer-events-none'
                }`}
              >
                <Logo compact />
              </span>

              {/* Home indicator */}
              <span
                className={`col-start-1 row-start-1 inline-flex items-center gap-2 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isHome
                    ? 'scale-[0.97] opacity-0 pointer-events-none'
                    : 'scale-100 opacity-100'
                }`}
              >
                <img
                  src="/logo-emblem-bluehut.png"
                  alt=""
                  aria-hidden="true"
                  className="h-[34px] w-[34px] shrink-0 object-contain"
                />

                <span className="text-lg font-bold text-navy">
                  Home
                </span>
              </span>

            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Link to="/search" className="btn-ghost hidden md:inline-flex">
              Find doctors
            </Link>

            {user ? (
              <>
                <Link
                  to={home[0]}
                  className="btn-ghost !px-3 text-sm sm:!px-5 sm:text-base"
                >
                  {home[1]}
                </Link>

                <button
                  className="btn-primary !px-3 text-sm sm:!px-5 sm:text-base"
                  onClick={async () => {
                    await logout();
                    nav('/');
                  }}
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/clinic-login"
                  state={{ bg: loc }}
                  className="btn-ghost !px-3 text-sm sm:!px-5 sm:text-base"
                >
                  Clinic login
                </Link>

                <Link
                  to="/login"
                  state={{ bg: loc }}
                  className="btn-primary !px-3 text-sm sm:!px-5 sm:text-base"
                >
                  Login / Sign up
                </Link>
              </>
            )}
          </div>

        </nav>
      </div>
    </header>
  );
}
