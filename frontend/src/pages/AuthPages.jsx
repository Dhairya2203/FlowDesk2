import { useState } from 'react'; import { useNavigate, useLocation, Link, NavLink } from 'react-router-dom'; import { useAuth } from '../auth.jsx';
const HOME = { patient: '/dashboard', clinic: '/clinic', admin: '/admin' };
function Shell({ title, subtitle, tabs, children, foot }) {
  const { state } = useLocation(); // keeps the page behind the popup when switching between popups
  return (<div>
    {tabs && <div className="mb-6 grid grid-cols-2 rounded-full bg-white/70 p-1 text-center text-sm font-semibold">{[['/login', 'Log in'], ['/register', 'Sign up']].map(([to, l]) => (
      <NavLink key={to} to={to} state={state} replace className={({ isActive }) => `rounded-full py-2 transition ${isActive ? 'bg-white text-flow-blue shadow' : 'text-navy/60 hover:text-flow-blue'}`}>{l}</NavLink>))}</div>}
    <h1 className="text-3xl font-extrabold">{title}</h1>{subtitle && <p className="mt-1 text-navy/70">{subtitle}</p>}
    <div className="mt-6 space-y-4">{children}</div>{foot && <div className="mt-6 text-sm text-navy/70">{foot}</div>}</div>);
}
export function Login({ clinic = false }) {
  const { login } = useAuth(); const nav = useNavigate(); const { state } = useLocation(); const [f, setF] = useState({ email: '', password: '' }); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async (e) => { e.preventDefault(); setBusy(true); setErr(''); try { const u = await login(f.email, f.password); nav(HOME[u.role] || '/', { replace: true }); } catch (x) { setErr(x.message); } finally { setBusy(false); } };
  const foot = clinic
    ? (<div className="rounded-2xl bg-white/70 p-5"><p className="font-bold text-navy">New clinic on FlowDesk?</p><p className="mt-1">Register your clinic to list your doctors and take appointments. You can log in right away; your listing goes public after review.</p>
        <Link to="/register-clinic" state={state} replace className="btn-primary mt-3">Register your clinic</Link></div>)
    : <>Are you a clinic? <Link className="font-semibold text-flow-blue hover:underline" to="/clinic-login" state={state} replace>Clinic login</Link></>;
  return (<Shell title={clinic ? 'Clinic login' : 'Welcome back'} subtitle={clinic ? 'Manage your doctors, schedules and appointments.' : 'Log in to see and manage your appointments.'} tabs={!clinic} foot={foot}>
    <form onSubmit={submit} className="space-y-4">
      <input required type="email" autoComplete="email" className="input" placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      <input required type="password" autoComplete="current-password" className="input" placeholder="Password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
      {err && <p role="alert" className="text-sm text-red-600">{err}</p>}<button className="btn-primary w-full" disabled={busy}>{busy ? 'Logging in…' : clinic ? 'Log in to clinic' : 'Log in'}</button></form></Shell>);
}
export function Register() {
  const { register } = useAuth(); const nav = useNavigate(); const { state } = useLocation(); const [f, setF] = useState({ fullName: '', email: '', password: '' }); const [err, setErr] = useState('');
  const submit = async (e) => { e.preventDefault(); setErr(''); try { await register(f); nav('/dashboard', { replace: true }); } catch (x) { setErr(x.message); } };
  return (<Shell title="Create your account" subtitle="Book faster and manage your visits in one place." tabs foot={<>Are you a clinic? <Link className="font-semibold text-flow-blue hover:underline" to="/clinic-login" state={state} replace>Clinic login</Link></>}>
    <form onSubmit={submit} className="space-y-4">
      <input required className="input" autoComplete="name" placeholder="Full name" value={f.fullName} onChange={(e) => setF({ ...f, fullName: e.target.value })} />
      <input required type="email" autoComplete="email" className="input" placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      <input required minLength={8} type="password" autoComplete="new-password" className="input" placeholder="Password (8+ characters)" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
      {err && <p role="alert" className="text-sm text-red-600">{err}</p>}<button className="btn-primary w-full">Create account</button></form></Shell>);
}
