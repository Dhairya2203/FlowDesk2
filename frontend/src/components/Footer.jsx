
import { Link, useLocation } from 'react-router-dom';
import Logo from './Logo.jsx';

const L = [
  ['About FlowDesk', '/info/about'],
  ['Contact', '/info/contact'],
  ['Patient support', '/info/support'],
  ['Clinic registration', '/register-clinic'],
  ['Privacy policy', '/info/privacy'],
  ['Terms and conditions', '/info/terms'],
  ['Admin login', '/admin-login']
];

export default function Footer() {
  const loc = useLocation();

  return (
    <footer className="mt-20 bg-slate-50 py-10">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 text-sm text-navy/70 md:grid-cols-2">
        <div>
          <Logo />
          <p className="mt-2 max-w-sm">
            FlowDesk helps patients find and book doctors. All doctors and clinics shown are fictional demonstration data.
          </p>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {L.map(([t, to]) => (
            <Link
              key={to}
              to={to}
              state={
  to === '/register-clinic' || to === '/admin-login'
    ? { bg: loc }
    : undefined
}
              className="w-fit justify-self-start hover:text-flow-blue"
              onClick={(e) => {
                if (to === '/info/contact' && loc.pathname === '/info/contact') {
                  e.preventDefault();
                  window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                  });
                }
              }}
            >
              {t}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
