
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Logo from './Logo.jsx';
import { useAuth } from '../auth.jsx';

const HOME = {
  patient: ['/dashboard', 'My appointments'],
  clinic: ['/clinic', 'Clinic dashboard'],
  admin: ['/admin', 'Admin']
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const home = user && HOME[user.role];
  const isHome = loc.pathname === '/';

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

              <span
                className={`col-start-1 row-start-1 transition-all duration-300 ease-in-out ${
                  isHome
                    ? 'translate-y-0 opacity-100'
                    : '-translate-y-1 opacity-0 pointer-events-none'
                }`}
              >
                <Logo compact />
              </span>

              <span
                className={`col-start-1 row-start-1 inline-flex items-center gap-2 transition-all duration-300 ease-in-out ${
                  isHome
                    ? 'translate-y-1 opacity-0 pointer-events-none'
                    : 'translate-y-0 opacity-100'
                }`}
              >
                <img
                  src="/icon-32.png"
                  alt=""
                  aria-hidden="true"
                  className="h-7 w-7 shrink-0 object-contain"
                />
                <span className="font-semibold text-navy">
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
