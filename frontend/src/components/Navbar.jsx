import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react'; import Logo from './Logo.jsx'; import { useAuth } from '../auth.jsx';
const HOME = { patient: ['/dashboard', 'My appointments'], clinic: ['/clinic', 'Clinic dashboard'], admin: ['/admin', 'Admin'] };
export default function Navbar() {
  const { user, logout } = useAuth(); const nav = useNavigate(); const loc = useLocation(); const home = user && HOME[user.role];
  const [darkMode, setDarkMode] = useState(() => {
    try { return localStorage.getItem('flowdesk-theme') === 'dark'; }
    catch { return false; }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try { localStorage.setItem('flowdesk-theme', darkMode ? 'dark' : 'light'); } catch {}
  }, [darkMode]);
  return (<header className="sticky top-0 z-[1000]"><div className="px-3 pt-3"><nav className="glass mx-auto flex max-w-6xl items-center justify-between rounded-full px-4 py-2.5 sm:px-5">
    <Link
      to="/"
      aria-label="FlowDesk home"
      onClick={(event) => {
        if (loc.pathname === "/") {
          event.preventDefault();
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
    >
      <Logo compact />
    </Link>
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setDarkMode((value) => !value)}
        aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        className="theme-toggle inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-navy/10 bg-white/70 text-navy transition-all duration-300 hover:-translate-y-0.5 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flow-blue"
      >
        {darkMode ? <Sun size={18} /> : <Moon size={18} />}
      </button>
      <Link to="/search" className="btn-ghost hidden md:inline-flex">Find doctors</Link>
      {user ? (<><Link to={home[0]} className="btn-ghost !px-3 text-sm sm:!px-5 sm:text-base">{home[1]}</Link><button className="btn-primary !px-3 text-sm sm:!px-5 sm:text-base" onClick={async () => { await logout(); nav('/'); }}>Log out</button></>)
        : (<><Link to="/clinic-login" state={{ bg: loc }} className="btn-ghost !px-3 text-sm sm:!px-5 sm:text-base">Clinic login</Link><Link to="/login" state={{ bg: loc }} className="btn-primary !px-3 text-sm sm:!px-5 sm:text-base">Login / Sign up</Link></>)}
    </div></nav></div></header>);
}
