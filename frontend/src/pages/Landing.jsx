import { useEffect, useState } from 'react'; import { useNavigate, Link } from 'react-router-dom'; import { Search, MapPin, Star, BadgeCheck, CalendarCheck } from 'lucide-react';
import Typewriter from '../components/Typewriter.jsx'; import DoctorCard from '../components/DoctorCard.jsx'; import BookingModal from '../components/BookingModal.jsx'; import { api } from '../api.js';

function Showcase({ doctors }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || doctors.length < 2) return;

    const t = setInterval(
      () => setI((x) => (x + 1) % doctors.length),
      4500
    );

    return () => clearInterval(t);
  }, [paused, doctors.length]);

  if (!doctors.length) return null;

  const pick = [0, 1, 2].map((k) => doctors[(i + k) % doctors.length]);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative mx-auto mt-10 grid max-w-4xl gap-4 md:grid-cols-3"
    >
      {pick.map((d, k) => (
        <Link
          key={d.id + '-' + i}
          to={`/doctors/${d.id}`}
          aria-label={`View ${d.full_name}'s profile`}
          className={`glass floaty group block rounded-3xl p-4 transition-all duration-500 hover:-translate-y-2 hover:scale-[1.03] hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flow-blue ${
            k === 1 ? 'md:-translate-y-4' : ''
          }`}
          style={{ animationDelay: `${k * 0.8}s` }}
        >
          <div className="flex items-center gap-3">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-sky-100 to-blue-200 text-sm font-extrabold text-flow-blue">
  <span>
    {(d.full_name || 'Doctor')
      .replace(/^Dr\.?\s*/i, '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase()}
  </span>

  {d.photo_url && (
    <img
      src={d.photo_url}
      alt=""
      className="absolute inset-0 h-full w-full object-cover"
      onError={(e) => {
        e.currentTarget.style.display = 'none';
      }}
    />
  )}
</div>

            <div>
              <p className="flex items-center gap-1 font-bold">
                {d.full_name}
                {d.verified && (
                  <BadgeCheck size={14} className="text-flow-blue" />
                )}
              </p>

              <p className="text-xs text-navy/70">
                {d.specialties[0]}
              </p>
            </div>
          </div>

          <p className="mt-3 flex items-center gap-3 text-sm">
            <span className="flex items-center gap-1">
              <Star size={13} className="fill-amber-400 text-amber-400" />
              {d.rating}
            </span>
            <span>{d.experience_years} yrs</span>
            <span>₹{d.fee}</span>
          </p>

          <p className="mt-1 text-xs text-navy/60">
            {d.clinic_name} · sample data
          </p>

          <p className="mt-3 text-xs font-semibold text-flow-blue opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            View doctor profile →
          </p>
        </Link>
      ))}
    </div>
  );
}

export default function Landing() {
  const nav = useNavigate(); const [q, setQ] = useState(''); const [loc, setLoc] = useState('');
  const [doctors, setDoctors] = useState([]); const [specs, setSpecs] = useState([]); const [book, setBook] = useState(null);
  useEffect(() => {
  api('/doctors/featured').then(setDoctors).catch(() => {});
  api('/doctors/specialties').then(setSpecs).catch(() => {});
}, []);
  const go = (e) => { e?.preventDefault(); nav(`/search?${new URLSearchParams({ ...(q && { q }), ...(loc && { location: loc }) })}`); };
  const clinics = [...new Map(doctors.map((d) => [d.clinic_id, d])).values()];
  const top = [...doctors].sort((a, b) => b.rating - a.rating).slice(0, 3);
  return (<>
    <section className="sky px-4 pb-24 pt-32 text-center">
      <h1 className="min-h-[2.5em] text-4xl font-extrabold leading-tight tracking-tight sm:min-h-[1.25em] md:text-5xl lg:text-6xl">Find <Typewriter /></h1>
      <p className="mx-auto mt-4 max-w-xl text-lg text-navy/70">Search doctors by specialty and location, see open times, and book in a minute.</p>
      <form onSubmit={go} className="glass !bg-white/90 !border-white/90 shadow-[0_8px_30px_rgba(11,37,69,0.12)] mx-auto mt-8 flex max-w-3xl flex-col gap-2 rounded-3xl p-2 md:flex-row md:rounded-full">
        <div className="flex flex-1 items-center gap-2 px-3"><Search size={18} /><input aria-label="Doctor, clinic or specialty" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Doctor, clinic or specialty" className="w-full bg-transparent py-2 outline-none" /></div>
        <div className="flex flex-1 items-center gap-2 px-3 md:border-l md:border-navy/10"><MapPin size={18} /><input aria-label="Location" value={loc} onChange={(e) => setLoc(e.target.value)} placeholder="City or area" className="w-full bg-transparent py-2 outline-none" /></div>
        <button className="btn-primary">Search doctors</button></form>
      <div className="mx-auto mt-4 flex max-w-3xl flex-wrap justify-center gap-2">{specs.slice(0, 6).map((s) => <Link key={s.id} to={`/search?specialty=${encodeURIComponent(s.name)}`} className="btn-ghost !py-1.5 text-sm">{s.name}</Link>)}</div>
      <Showcase doctors={doctors} />
    </section>
    <section className="mx-auto max-w-6xl px-4 py-16"><h2 className="text-3xl font-extrabold">Popular specialties</h2>
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">{specs.map((s) => <Link key={s.id} to={`/search?specialty=${encodeURIComponent(s.name)}`} className="rounded-2xl bg-slate-50 p-4 font-semibold hover:bg-sky-100">{s.name}</Link>)}</div></section>
    <section className="bg-slate-50 py-16"><div className="mx-auto max-w-6xl px-4"><h2 className="text-3xl font-extrabold">How FlowDesk works</h2>
      <ol className="mt-6 grid items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4">{[['Search', 'Pick a specialty or doctor and a location.'], ['Choose a time', 'See real open slots for the next week.'], ['Book', 'Confirm with your name and contact details. No account needed.'], ['Register with us', 'Create a free account to get appointment updates, view your upcoming bookings, and keep track of all your visits in one place.', '/register']].map(([t, d, to], n) => <li key={t} className="h-full rounded-2xl bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">{to ? <Link to={to} className="block h-full rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-flow-blue"><p className="text-sm font-bold text-flow-blue">Step {n + 1}</p><p className="mt-1 text-lg font-bold">{t}</p><p className="text-navy/70">{d}</p><p className="mt-3 text-sm font-semibold text-flow-blue">Register now →</p></Link> : <><p className="text-sm font-bold text-flow-blue">Step {n + 1}</p><p className="mt-1 text-lg font-bold">{t}</p><p className="text-navy/70">{d}</p></>}</li>)}</ol></div></section>
    <section className="mx-auto max-w-6xl px-4 py-16"><h2 className="text-3xl font-extrabold">Top-rated doctors</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">{top.map((d) => <DoctorCard key={d.id} d={d} onBook={setBook} />)}</div></section>
    <section className="bg-slate-50 py-16"><div className="mx-auto max-w-6xl px-4"><h2 className="text-3xl font-extrabold">Nearby clinics</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">{clinics.map((c) => <Link key={c.clinic_id} to={`/search?location=${encodeURIComponent(c.city)}`} className="rounded-2xl bg-white p-5 hover:shadow"><p className="font-bold">{c.clinic_name}</p><p className="text-sm text-navy/70">{c.address}, {c.city}</p><p className="mt-1 text-xs text-navy/50">Demo clinic – fictional</p></Link>)}</div></div></section>
    <section className="mx-auto max-w-6xl px-4 py-16"><h2 className="text-3xl font-extrabold">Why choose FlowDesk?</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">{[['Live availability', 'Times you see are times you can book. Two people can never hold the same slot.'], ['Book as a guest', 'No password needed. Create an account later to manage visits.'], ['See where you are going', 'Every clinic is on the map before you book.']].map(([t, d]) => <div key={t} className="rounded-2xl border border-navy/10 p-5"><CalendarCheck className="text-flow-blue" /><p className="mt-2 font-bold">{t}</p><p className="text-navy/70">{d}</p></div>)}</div></section>
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#102b55] via-[#174b83] to-[#2479ad] px-4 py-16 text-center text-white sm:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-sky-300/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-16 h-72 w-72 rounded-full bg-blue-300/20 blur-3xl" />
      <div className="relative mx-auto max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-sky-200">Your care, made simpler</p>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl">Your Health Deserves Better Care.</h2>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-blue-100 sm:text-lg">Discover healthcare professionals, explore nearby clinics, and book your next appointment effortlessly with FlowDesk.</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/search" className="inline-flex min-h-12 items-center justify-center rounded-full bg-white px-7 py-3 font-bold text-[#174b83] shadow-lg transition-all duration-300 hover:-translate-y-1 hover:scale-[1.03] hover:bg-sky-50 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#174b83]">Find a Doctor</Link>
          <Link to="/register-clinic" className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/50 bg-white/10 px-7 py-3 font-bold text-white backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:bg-white/20 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#174b83]">Register Your Clinic</Link>
        </div>
      </div>
    </section>
    {book && <BookingModal doctor={book} onClose={() => setBook(null)} />}
  </>);
}
