
import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Bell,
  Menu,
  X,
  Search,
  LayoutDashboard,
  Building2,
  LogOut,
  UserRound,
  CalendarDays,
  Clock3,
  Info,
  Mail,
  LifeBuoy,
  ShieldCheck,
  FileText,
  UserPlus,
  LockKeyhole,
  Users,
  Stethoscope,
  UserRoundCog
} from 'lucide-react';

import Logo from './Logo.jsx';
import { useAuth } from '../auth.jsx';
import { api } from '../api.js';

const HOME = {
  patient: ['/dashboard', 'My appointments'],
  clinic: ['/clinic', 'Clinic dashboard'],
  doctor: ['/doctor', 'Overview'],
  admin: ['/admin', 'Admin']
};

const AUTH_POPUPS = new Set([
  '/login',
  '/register',
  '/clinic-login',
  '/doctor-login',
  '/register-clinic',
  '/admin-login'
]);

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (AUTH_POPUPS.has(loc.pathname)) {
      setNotificationsOpen(false);
      return;
    }

    setMenuOpen(false);
    setNotificationsOpen(false);
  }, [loc.pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  const home = user && HOME[user.role];

  const displayLocation = AUTH_POPUPS.has(loc.pathname)
    ? (loc.state?.bg || { pathname: '/' })
    : loc;

  const isHome = displayLocation.pathname === '/';

  const handleHomeClick = (e) => {
    if (isHome) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const fetchNotifications = async () => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    try {
      const response = await api('/notifications');
      setNotifications(response.notifications || []);
      setUnreadCount(response.unreadCount || 0);
    } catch (error) {
      console.error('Unable to fetch notifications:', error);
    }
  };

  useEffect(() => {
    fetchNotifications();

    if (!user) return;

    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [user?.id]);

  const markAsRead = async (id) => {
    try {
      await api(`/notifications/${id}/read`, { method: 'PATCH' });
      await fetchNotifications();
    } catch (error) {
      console.error('Unable to mark notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api('/notifications/read-all', { method: 'PATCH' });
      await fetchNotifications();
    } catch (error) {
      console.error('Unable to mark notifications as read:', error);
    }
  };

  const closePanels = () => {
    setMenuOpen(false);
    setNotificationsOpen(false);
  };

  const handleLogout = async () => {
    closePanels();
    nav('/', { replace: true });
    await logout();
  };

  const menuItems = {
    guest: [
      { label: 'Find doctors', path: '/search', icon: Search },
      { label: 'Login / Sign up', path: '/login', icon: UserRound },
      { label: 'Clinic login', path: '/clinic-login', icon: Building2 },
      { label: 'Register clinic', path: '/register-clinic', icon: Building2 }
    ],
    patient: [
      { label: 'My appointments', path: '/dashboard', icon: CalendarIcon },
      { label: 'Find doctors', path: '/search', icon: Search },
      { label: 'My Profile', path: '/patient/profile', icon: UserRoundCog }
    ],
    clinic: [
      { label: 'Overview', path: '/clinic', icon: LayoutDashboard },
      { label: 'Appointments', path: '/clinic/appointments', icon: CalendarDays },
      { label: 'Doctors', path: '/clinic/doctors', icon: Stethoscope },
      { label: 'Availability', path: '/clinic/availability', icon: Clock3 },
      { label: 'Clinic Profile', path: '/clinic/profile', icon: Building2 }
    ],
    doctor: [
      { label: 'Overview', path: '/doctor', icon: LayoutDashboard },
      { label: 'Appointments', path: '/doctor/appointments', icon: CalendarDays },
      { label: 'Availability', path: '/doctor/availability', icon: Clock3 },
      { label: 'Patients', path: '/doctor/patients', icon: Users },
      { label: 'My Profile', path: '/doctor/profile', icon: UserRoundCog }
    ],
    admin: [
  { label: 'Overview', path: '/admin', icon: LayoutDashboard },
  { label: 'Clinic Applications', path: '/admin/applications', icon: FileText },
  { label: 'Clinics', path: '/admin/clinics', icon: Building2 },
  { label: 'Doctors', path: '/admin/doctors', icon: Stethoscope },
  { label: 'Patients', path: '/admin/patients', icon: Users },
  { label: 'Appointments', path: '/admin/appointments', icon: CalendarDays },
  { label: 'Specialties', path: '/admin/specialties', icon: UserRoundCog }
]
  };

  const footerItems = [
    { label: 'About FlowDesk', path: '/info/about', icon: Info },
    { label: 'Contact', path: '/info/contact', icon: Mail },
    { label: 'Patient Support', path: '/info/support', icon: LifeBuoy },
    { label: 'Clinic Registration', path: '/register-clinic', icon: UserPlus },
    { label: 'Privacy Policy', path: '/info/privacy', icon: ShieldCheck },
    { label: 'Terms & Conditions', path: '/info/terms', icon: FileText },
    { label: 'Admin Login', path: '/admin-login', icon: LockKeyhole }
  ];

  const role = user?.role || 'guest';

  const items = [
    ...(menuItems[role] || menuItems.guest),
    ...footerItems.filter(
      (item) =>
        !(role === 'guest' && item.path === '/register-clinic')
    )
  ];

  return (
    <>
      <header className="sticky top-0 z-[1000] h-0">
        <div className="px-3 pt-3">
          <nav className="glass mx-auto flex max-w-7xl items-center justify-between rounded-full px-4 py-2.5 sm:px-5">
            <Link
              to="/"
              aria-label="Home"
              onClick={handleHomeClick}
              className="inline-flex items-center"
            >
              <span className="relative inline-grid items-center">
                <span
                  className={`col-start-1 row-start-1 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isHome
                      ? 'scale-100 opacity-100'
                      : 'scale-[0.97] opacity-0 pointer-events-none'
                  }`}
                >
                  <Logo compact />
                </span>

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
              <Link
                to="/search"
                onClick={(e) => {
                  if (loc.pathname === '/search') {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                className="btn-ghost hidden md:inline-flex"
              >
                Find doctors
              </Link>

              {user ? (
                <>
                  <Link
                    to={home?.[0] || '/'}
                    onClick={(e) => {
                      if (loc.pathname === home?.[0]) {
                        e.preventDefault();
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    className="btn-ghost !px-3 text-sm sm:!px-5 sm:text-base"
                  >
                    {home?.[1] || 'Dashboard'}
                  </Link>

                  <button
                    className="btn-primary !px-3 text-sm sm:!px-5 sm:text-base"
                    onClick={handleLogout}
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

              {user && (
                <div className="relative">
                  <button
                    type="button"
                    aria-label="Notifications"
                    onClick={() => {
                      setNotificationsOpen(!notificationsOpen);
                      setMenuOpen(false);
                      fetchNotifications();
                    }}
                    className="relative flex h-10 w-10 items-center justify-center rounded-full text-navy transition hover:bg-white/60"
                  >
                    <Bell size={21} />
                    {unreadCount > 0 && (
                      <span className="absolute right-1 top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>
                </div>
              )}

              <button
                type="button"
                aria-label="Open menu"
                onClick={() => {
                  setMenuOpen(true);
                  setNotificationsOpen(false);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-full text-navy transition hover:bg-white/60"
              >
                <Menu size={23} />
              </button>
            </div>
          </nav>
        </div>
      </header>

      {notificationsOpen && (
        <div
          className="fixed inset-0 z-[1100]"
          onClick={() => setNotificationsOpen(false)}
        >
          <div
            className="absolute right-5 top-[76px] w-[min(380px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-white/60 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-4">
              <div>
                <h3 className="font-bold text-slate-900">Notifications</h3>
                <p className="text-xs text-slate-500">
                  {unreadCount} unread
                </p>
              </div>

              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                  >
                    Mark all read
                  </button>
                )}
                <button
                  onClick={() => setNotificationsOpen(false)}
                  className="rounded-full p-1 text-slate-500 hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="max-h-[420px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <Bell className="mx-auto mb-3 text-slate-300" size={30} />
                  <p className="font-medium text-slate-700">
                    You're all caught up!
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    New notifications will appear here.
                  </p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <button
                    key={notification.id}
                    onClick={() => {
                      if (!notification.read) markAsRead(notification.id);
                    }}
                    className={`flex w-full gap-3 border-b border-slate-100 p-4 text-left transition hover:bg-slate-50 ${
                      !notification.read ? 'bg-blue-50/60' : ''
                    }`}
                  >
                    <span
                      className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                        notification.read ? 'bg-slate-200' : 'bg-blue-500'
                      }`}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm text-slate-800">
                        {notification.message}
                      </span>
                      <span className="mt-1 block text-xs text-slate-400">
                        {new Date(notification.created_at).toLocaleString()}
                      </span>
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <div
        className={`fixed inset-0 z-[1200] ${
          menuOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <button
          type="button"
          aria-label="Close menu"
          tabIndex={menuOpen ? 0 : -1}
          className={`absolute inset-0 bg-slate-950/40 backdrop-blur-[2px] transition-opacity duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            menuOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={() => setMenuOpen(false)}
        />

        <aside
          className={`absolute right-0 top-0 flex h-full w-[min(390px,88vw)] flex-col bg-white shadow-2xl transition-transform duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            menuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <span className="text-lg font-bold text-slate-900">
              FlowDesk
            </span>

            <button
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              tabIndex={menuOpen ? 0 : -1}
              className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100"
            >
              <X size={21} />
            </button>
          </div>

          {user && (
            <div className="flex items-center gap-3 border-b border-slate-100 bg-sky-50/70 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sky-200 text-sky-800">
                <UserRound size={24} />
              </div>

              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900">
                  {user.fullName || user.email || 'Welcome'}
                </p>
                <p className="text-sm capitalize text-slate-500">
                  {user.role} account
                </p>
              </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-4">
            <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              {user ? 'Your workspace' : 'Explore FlowDesk'}
            </p>

            <div className="space-y-1">
              {items.map((item) => {
                const Icon = item.icon;

                const isCurrent =
                  displayLocation.pathname === item.path ||
                  (item.path === '/search' &&
                    displayLocation.pathname.startsWith('/doctors/'));

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end
                    state={
                      AUTH_POPUPS.has(item.path)
                        ? { bg: loc }
                        : undefined
                    }
                    onClick={() => {
                      if (!AUTH_POPUPS.has(item.path)) {
                        setMenuOpen(false);
                      }
                    }}
                    tabIndex={menuOpen ? 0 : -1}
                    className={({ isActive }) =>
                      `relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-all duration-200 ${
                        isActive || isCurrent
                          ? 'bg-sky-100 text-sky-800 shadow-sm'
                          : 'text-slate-700 hover:bg-sky-50 hover:text-sky-800'
                      }`
                    }
                  >
                    {() => (
                      <>
                        {isCurrent && (
                          <span className="absolute left-0 top-2 bottom-2 w-1 rounded-full bg-blue-600" />
                        )}
                        <Icon size={19} />
                        {item.label}
                        {isCurrent && (
                          <span className="ml-auto h-2 w-2 rounded-full bg-blue-600" />
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>

          {user && (
            <div className="border-t border-slate-100 p-4">
              <button
                onClick={handleLogout}
                tabIndex={menuOpen ? 0 : -1}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >
                <LogOut size={19} />
                Log out
              </button>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}

function CalendarIcon(props) {
  return <LayoutDashboard {...props} />;
}
