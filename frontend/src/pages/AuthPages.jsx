
import { useState, useRef, useLayoutEffect } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useNavigate, useLocation, Link, NavLink } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

function Shell({ title, subtitle, tabs, children, foot }) {
  const { state } = useLocation();

  return (
    <div>
      {tabs && (
        <div className="mb-6 grid grid-cols-2 rounded-full bg-white/70 p-1 text-center text-sm font-semibold">
          {[['/login', 'Log in'], ['/register', 'Sign up']].map(([to, l]) => (
            <NavLink
              key={to}
              to={to}
              state={state}
              replace
              className={({ isActive }) =>
                `rounded-full py-2 transition ${isActive ? 'bg-white text-flow-blue shadow' : 'text-navy/60 hover:text-flow-blue'}`
              }
            >
              {l}
            </NavLink>
          ))}
        </div>
      )}

      <h1 className="text-3xl font-extrabold">{title}</h1>
      {subtitle && <p className="mt-1 text-navy/70">{subtitle}</p>}
      <div className="mt-6 space-y-4">{children}</div>
      {foot && <div className="mt-6 text-sm text-navy/70">{foot}</div>}
    </div>
  );
}

export function PasswordInput({
  value,
  onChange,
  placeholder,
  autoComplete,
  minLength,
  required = true
}) {
  const [show, setShow] = useState(false);
  const inputRef = useRef(null);
  const selectionRef = useRef(null);

  const toggleVisibility = () => {
    const input = inputRef.current;

    if (input) {
      selectionRef.current = {
        start: input.selectionStart,
        end: input.selectionEnd
      };
    }

    setShow(current => !current);
  };

  useLayoutEffect(() => {
    const input = inputRef.current;
    const selection = selectionRef.current;

    if (input && selection) {
      input.focus();
      input.setSelectionRange(selection.start, selection.end);
      selectionRef.current = null;
    }
  }, [show]);

  return (
    <div className="relative">
      <input
        ref={inputRef}
        required={required}
        minLength={minLength}
        type={show ? 'text' : 'password'}
        autoComplete={autoComplete}
        className="input pr-12"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
      />

      <button
        type="button"
        aria-label={show ? 'Hide password' : 'Show password'}
        aria-pressed={show}
        onMouseDown={(e) => e.preventDefault()}
        onClick={toggleVisibility}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-navy/65 transition hover:bg-sky-100 hover:text-flow-blue"
      >
        {show ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </div>
  );
}

export function Login({ clinic = false, doctor = false }) {
  const { login, logout } = useAuth();
  const nav = useNavigate();
  const { state } = useLocation();

  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const expectedRole = clinic ? 'clinic' : doctor ? 'doctor' : 'patient';

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');

    try {
      const u = await login(f.email, f.password);

      if (u.role !== expectedRole) {
        await logout();

        setErr(
          clinic
            ? 'This is not a clinic account. Please use the correct login portal.'
            : doctor
              ? 'This is not a doctor account. Please use the correct login portal.'
              : 'This is not a patient account. Please use the correct login portal.'
        );

        return;
      }

      const destinations = {
        patient: '/dashboard',
        clinic: '/clinic',
        doctor: '/doctor',
        admin: '/admin'
      };

      nav(destinations[u.role] || '/', { replace: true });
    } catch (x) {
      setErr(x.message);
    } finally {
      setBusy(false);
    }
  };

  const foot = clinic ? (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white/70 p-5">
        <p className="font-bold text-navy">New clinic on FlowDesk?</p>
        <p className="mt-1">
          Register your clinic to list your doctors and take appointments.
          You can log in right away; your listing goes public after review.
        </p>
        <Link
          to="/register-clinic"
          state={state}
          replace
          className="btn-primary mt-3"
        >
          Register your clinic
        </Link>
      </div>

      <p>
        Are you a doctor?{' '}
        <Link
          className="font-semibold text-flow-blue hover:underline"
          to="/doctor-login"
          state={state}
          replace
        >
          Doctor Login
        </Link>
      </p>
    </div>
  ) : !doctor ? (
    <>
      Are you a clinic?{' '}
      <Link
        className="font-semibold text-flow-blue hover:underline"
        to="/clinic-login"
        state={state}
        replace
      >
        Clinic login
      </Link>
    </>
  ) : null;

  return (
    <Shell
      title={clinic ? 'Clinic login' : doctor ? 'Doctor login' : 'Welcome back'}
      subtitle={
        clinic
          ? 'Manage your doctors, schedules and appointments.'
          : doctor
            ? 'Access your appointments and manage your doctor profile.'
            : 'Log in to see and manage your appointments.'
      }
      tabs={!clinic && !doctor}
      foot={foot}
    >
      <form onSubmit={submit} className="space-y-4">
        <input
          required
          type="email"
          autoComplete="email"
          className="input"
          placeholder="Email"
          value={f.email}
          onChange={(e) => setF({ ...f, email: e.target.value })}
        />

        <PasswordInput
          placeholder="Password"
          autoComplete="current-password"
          value={f.password}
          onChange={(e) => setF({ ...f, password: e.target.value })}
        />

        {err && (
          <p role="alert" className="text-sm text-red-600">
            {err}
          </p>
        )}

        <button className="btn-primary w-full" disabled={busy}>
          {busy
            ? 'Logging in…'
            : clinic
              ? 'Log in to clinic'
              : doctor
                ? 'Log in as doctor'
                : 'Log in'}
        </button>
      </form>
    </Shell>
  );
}

export function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const { state } = useLocation();

  const [f, setF] = useState({ fullName: '', email: '', password: '' });
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setErr('');

    try {
      await register(f);
      nav('/dashboard', { replace: true });
    } catch (x) {
      setErr(x.message);
    }
  };

  return (
    <Shell
      title="Create your account"
      subtitle="Book faster and manage your visits in one place."
      tabs
      foot={
        <>
          Are you a clinic?{' '}
          <Link
            className="font-semibold text-flow-blue hover:underline"
            to="/clinic-login"
            state={state}
            replace
          >
            Clinic login
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <input
          required
          className="input"
          autoComplete="name"
          placeholder="Full name"
          value={f.fullName}
          onChange={(e) => setF({ ...f, fullName: e.target.value })}
        />

        <input
          required
          type="email"
          autoComplete="email"
          className="input"
          placeholder="Email"
          value={f.email}
          onChange={(e) => setF({ ...f, email: e.target.value })}
        />

        <PasswordInput
          placeholder="Password (8+ characters)"
          autoComplete="new-password"
          minLength={8}
          value={f.password}
          onChange={(e) => setF({ ...f, password: e.target.value })}
        />

        {err && <p role="alert" className="text-sm text-red-600">{err}</p>}

        <button className="btn-primary w-full">Create account</button>
      </form>
    </Shell>
  );
}


export function AdminLogin() {
  const { adminLogin, user, loading } = useAuth();
  const nav = useNavigate();

  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');

    try {
      await adminLogin(f.email, f.password);
      nav('/admin', { replace: true });
    } catch (x) {
      setErr(x.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <Shell title="Checking your session">
        <p className="text-navy/70">Please wait...</p>
      </Shell>
    );
  }

  if (user?.role === 'admin') {
    return (
      <Shell
        title="Already logged in!"
        subtitle="You are already logged in as an admin."
      >
        <div className="rounded-2xl bg-white/70 p-5">
          <p className="text-navy/70">
            You already have an active administrator session.
            There is no need to log in again.
          </p>

          <button
            onClick={() => nav('/admin', { replace: true })}
            className="btn-primary mt-4 w-full"
          >
            Go to Admin Dashboard
          </button>
        </div>
      </Shell>
    );
  }

  return (
    <Shell
      title="Admin login"
      subtitle="Sign in to access the FlowDesk administration panel."
    >
      <form onSubmit={submit} className="space-y-4">
        <input
          required
          type="email"
          autoComplete="email"
          className="input"
          placeholder="Admin email"
          value={f.email}
          onChange={(e) => setF({ ...f, email: e.target.value })}
        />

        <PasswordInput
          placeholder="Password"
          autoComplete="current-password"
          value={f.password}
          onChange={(e) => setF({ ...f, password: e.target.value })}
        />

        {err && (
          <p role="alert" className="text-sm text-red-600">
            {err}
          </p>
        )}

        <button className="btn-primary w-full" disabled={busy}>
          {busy ? 'Verifying…' : 'Log in as admin'}
        </button>
      </form>
    </Shell>
  );
}

