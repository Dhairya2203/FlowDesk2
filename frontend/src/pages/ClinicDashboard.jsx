
import { PasswordInput } from './AuthPages.jsx';
import ClinicProfile from './ClinicProfile.jsx';
import { useEffect, useState } from 'react';
import ClinicDoctors from './ClinicDoctors.jsx';
import { useLocation, Navigate, Link } from 'react-router-dom';
import ClinicAppointments from './ClinicAppointments.jsx';
import { api } from '../api.js';
import {
  CalendarDays,
  Clock3,
  CheckCircle2,
  Users,
  Wallet,
  TrendingUp,
  Activity,
  ArrowUpRight,
  Building2,
  XCircle,
  Save,
  Copy,
  AlertCircle,
  Info,
  LoaderCircle,
  CalendarCheck
} from 'lucide-react';
import {
  Badge,
  Modal,
  Field,
  Flash,
  Empty,
  when,
  readFile
} from '../components/ui.jsx';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) return 'Good Morning';
  if (hour >= 12 && hour < 17) return 'Good Afternoon';
  return 'Good Evening';
};

function Overview({ data }) {
  const [ai, setAi] = useState(null);
  const [busy, setBusy] = useState(false);
  const [aiError, setAiError] = useState('');

  const s = data.stats;
  const c = data.clinic;

  const statCards = [
    {
      label: 'Total Appointments',
      value: s.total,
      description: 'All appointments received',
      icon: CalendarDays,
      color: 'text-blue-600',
      bg: 'bg-blue-50'
    },
    {
      label: "Today's Appointments",
      value: s.today,
      description: 'Scheduled for today',
      icon: Clock3,
      color: 'text-violet-600',
      bg: 'bg-violet-50'
    },
    {
      label: 'Upcoming',
      value: s.upcoming,
      description: 'Appointments ahead',
      icon: TrendingUp,
      color: 'text-sky-600',
      bg: 'bg-sky-50'
    },
    {
      label: 'Completed',
      value: s.completed,
      description: 'Successfully completed',
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50'
    },
    {
      label: 'Cancelled',
      value: s.cancelled,
      description: 'Cancelled bookings',
      icon: XCircle,
      color: 'text-red-600',
      bg: 'bg-red-50'
    },
    {
      label: 'Doctors',
      value: s.doctors,
      description: 'Active clinic doctors',
      icon: Users,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50'
    }
  ];

  const quickActions = [
    {
      title: 'Manage Appointments',
      description: 'View and manage patient bookings',
      to: '/clinic/appointments',
      icon: CalendarDays,
      color: 'text-blue-600',
      bg: 'bg-blue-50'
    },
    {
      title: 'Manage Doctors',
      description: 'Add or update clinic doctors',
      to: '/clinic/doctors',
      icon: Users,
      color: 'text-violet-600',
      bg: 'bg-violet-50'
    },
    {
      title: 'Manage Availability',
      description: 'Set doctors’ working schedules',
      to: '/clinic/availability',
      icon: Clock3,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50'
    }
  ];

  const run = async () => {
    setBusy(true);
    setAiError('');

    try {
      setAi(await api('/ai/clinic-summary', { method: 'POST' }));
    } catch (e) {
      setAiError(e.message || 'Unable to generate the summary right now.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl border border-sky-100 bg-white p-7 shadow-sm sm:p-9">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-blue-100/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-violet-100/50 blur-3xl" />

        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="flex min-w-0 items-center gap-4 sm:gap-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/20 sm:h-20 sm:w-20">
              <Building2 size={34} />
            </div>

            <div className="min-w-0">
              <p className="text-sm font-bold text-flow-blue">
                {getGreeting()}!
              </p>

              <h1 className="mt-1 break-words text-2xl font-extrabold text-navy sm:text-4xl">
                Welcome, {c.name}!
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-navy/55 sm:text-base">
                Manage your clinic, coordinate doctors and keep track of
                appointments — all from your FlowDesk workspace.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-blue-50/80 px-5 py-4">
            <div className="flex items-center gap-2 text-blue-600">
              <Activity size={17} />
              <span className="text-xs font-bold uppercase tracking-wider">
                Clinic workspace
              </span>
            </div>

            <p className="mt-2 text-lg font-extrabold text-navy">
              Overview
            </p>

            <div className="mt-2">
              <Badge s={c.status} />
            </div>
          </div>
        </div>
      </section>

      {c.status === 'pending' && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Your application is pending review. Your clinic will be visible
          to patients after administrator approval.
        </div>
      )}

      {c.status === 'rejected' && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Application rejected: {c.rejection_reason}. Update your clinic
          profile and save to resubmit.
        </div>
      )}

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-extrabold text-navy">
            Your Overview
          </h2>
          <p className="mt-1 text-sm text-navy/55">
            A snapshot of your clinic's activity.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {statCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.label}
                className="group rounded-2xl border border-navy/10 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-navy/60">
                    {card.label}
                  </p>

                  <div className={`rounded-xl p-3 ${card.bg} ${card.color} transition group-hover:scale-110`}>
                    <Icon size={20} />
                  </div>
                </div>

                <p className="mt-4 text-3xl font-extrabold text-navy">
                  {card.value ?? 0}
                </p>

                <p className="mt-2 text-xs text-navy/45">
                  {card.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="group rounded-3xl border border-navy/10 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:p-7">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-navy/55">
              Total Consultation Revenue
            </p>

            <p className="mt-3 text-3xl font-extrabold text-navy">
              ₹{Number(s.revenue || 0).toLocaleString('en-IN')}
            </p>

            <p className="mt-2 text-xs text-navy/45">
              Based on completed appointments
            </p>
          </div>

          <div className="rounded-2xl bg-emerald-50 p-4 text-emerald-600 transition group-hover:scale-110">
            <Wallet size={26} />
          </div>
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-extrabold text-navy">
            Quick Actions
          </h2>
          <p className="mt-1 text-sm text-navy/55">
            Quickly access the tools you use most.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.title}
                to={action.to}
                className="group flex items-center gap-4 rounded-2xl border border-navy/10 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
              >
                <div className={`rounded-2xl p-4 ${action.bg} ${action.color} transition group-hover:scale-110`}>
                  <Icon size={23} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-navy">
                    {action.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-navy/50">
                    {action.description}
                  </p>
                </div>

                <ArrowUpRight
                  size={18}
                  className="shrink-0 text-navy/35 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-blue-600"
                />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="rounded-3xl border border-navy/10 bg-white p-6 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold text-navy">
              AI Daily Summary
            </h2>
            <p className="mt-1 text-sm text-navy/50">
              Get a quick summary of your clinic's schedule.
            </p>
          </div>

          <button
            className="btn-primary !py-2.5 text-sm"
            onClick={run}
            disabled={busy}
          >
            {busy ? 'Working…' : 'Summarise my schedule'}
          </button>
        </div>

        {aiError && (
          <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {aiError}
          </p>
        )}

        {ai && (
          <div className="mt-4 rounded-2xl bg-blue-50/70 p-4">
            <p className="text-sm leading-relaxed text-navy">
              {ai.summary}
            </p>
            <p className="mt-2 text-xs text-navy/50">
              Built from clinic appointment counts only; no patient
              details are shared. {ai.fallback
                ? 'Basic mode: AI unavailable.'
                : 'Informational only.'}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

function Appointments({ doctors, flash }) {
  const [list, setList] = useState(null);
  const [f, setF] = useState({ doctorId: '', date: '' });
  const [rs, setRs] = useState(null);
  const [rd, setRd] = useState('');
  const [slots, setSlots] = useState([]);

  const load = () =>
    api('/clinic/appointments?' + new URLSearchParams(
      Object.fromEntries(Object.entries(f).filter(([, v]) => v))
    ))
      .then(setList)
      .catch((e) => flash(e.message));

  useEffect(() => {
    load();
  }, [f.doctorId, f.date]);

  const set = async (a, status) => {
    if (status === 'cancelled' && !confirm('Cancel this appointment?')) return;

    try {
      await api(`/clinic/appointments/${a.id}`, {
        method: 'PATCH',
        body: { status }
      });
      flash(`Appointment #${a.id} ${status}.`);
      load();
    } catch (e) {
      flash(e.message);
    }
  };

  const pick = async (v) => {
    setRd(v);
    setSlots(await api(`/doctors/${rs.doctor_id}/slots?date=${v}`));
  };

  const move = async (slotId) => {
    try {
      await api(`/clinic/appointments/${rs.id}/reschedule`, {
        method: 'POST',
        body: { slotId }
      });
      flash('Rescheduled.');
      setRs(null);
      load();
    } catch (e) {
      flash(e.message);
    }
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        <select
          className="input w-auto"
          value={f.doctorId}
          onChange={(e) => setF({ ...f, doctorId: e.target.value })}
        >
          <option value="">All doctors</option>
          {doctors.map((d) => (
            <option key={d.id} value={d.id}>{d.full_name}</option>
          ))}
        </select>

        <input
          type="date"
          className="input w-auto"
          value={f.date}
          onChange={(e) => setF({ ...f, date: e.target.value })}
          aria-label="Filter by date"
        />

        {(f.doctorId || f.date) && (
          <button
            className="btn-ghost"
            onClick={() => setF({ doctorId: '', date: '' })}
          >
            Clear
          </button>
        )}
      </div>

      {list === null ? (
        <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
      ) : !list.length ? (
        <Empty>No appointments match.</Empty>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-navy/60">
              <tr>
                <th className="p-2">When</th>
                <th>Doctor</th>
                <th>Patient</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((a) => (
                <tr key={a.id} className="border-t border-navy/10">
                  <td className="p-2">{when(a.starts_at)}</td>
                  <td>{a.doctor}</td>
                  <td>{a.patient_name}</td>
                  <td>
                    {a.phone}
                    <br />
                    <span className="text-xs text-navy/60">{a.email}</span>
                  </td>
                  <td><Badge s={a.status} /></td>
                  <td className="space-x-1 whitespace-nowrap">
                    {a.status === 'pending' && (
                      <button
                        className="btn-ghost !px-3 !py-1"
                        onClick={() => set(a, 'confirmed')}
                      >
                        Confirm
                      </button>
                    )}

                    {a.status === 'confirmed' && (
                      <button
                        className="btn-ghost !px-3 !py-1"
                        onClick={() => set(a, 'completed')}
                      >
                        Complete
                      </button>
                    )}

                    {['pending', 'confirmed'].includes(a.status) && (
                      <>
                        <button
                          className="btn-ghost !px-3 !py-1"
                          onClick={() => {
                            setRs(a);
                            setRd('');
                            setSlots([]);
                          }}
                        >
                          Reschedule
                        </button>
                        <button
                          className="btn-ghost !px-3 !py-1"
                          onClick={() => set(a, 'cancelled')}
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {rs && (
        <Modal title={`Reschedule #${rs.id}`} onClose={() => setRs(null)}>
          <input
            type="date"
            className="input"
            min={new Date().toISOString().slice(0, 10)}
            value={rd}
            onChange={(e) => pick(e.target.value)}
          />

          <div className="mt-3 grid grid-cols-4 gap-2">
            {slots.map((s) => (
              <button
                key={s.id}
                className="rounded-xl border border-navy/15 py-2 text-sm hover:border-flow-blue"
                onClick={() => move(s.id)}
              >
                {new Date(s.starts_at).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </button>
            ))}
          </div>

          {rd && !slots.length && (
            <p className="mt-2 text-sm text-navy/60">
              No free times that day.
            </p>
          )}
        </Modal>
      )}
    </div>
  );
}

function Doctors({ doctors, specs, reload, flash }) {
  const blank = {
    fullName: '',
    qualifications: '',
    experienceYears: 5,
    fee: 500,
    bio: '',
    photoUrl: '',
    specialties: [],
    loginEmail: '',
    loginPassword: ''
  };

  const [form, setForm] = useState(null);
  const [id, setId] = useState(null);

  const edit = (d) => {
    setId(d?.id || null);
    setForm(d ? {
      fullName: d.full_name,
      qualifications: d.qualifications || '',
      experienceYears: d.experience_years,
      fee: d.fee,
      bio: d.bio || '',
      photoUrl: '',
      specialties: d.specialties
    } : blank);
  };

  const save = async (e) => {
    e.preventDefault();

    try {
      await api(id ? `/clinic/doctors/${id}` : '/clinic/doctors', {
        method: id ? 'PUT' : 'POST',
        body: { ...form, photoUrl: form.photoUrl || undefined }
      });
      flash('Doctor saved.');
      setForm(null);
      reload();
    } catch (x) {
      flash(x.message);
    }
  };

  const del = async (d) => {
    if (!confirm(`Remove ${d.full_name}? Their upcoming appointments will be cancelled.`)) return;

    try {
      await api(`/clinic/doctors/${d.id}`, { method: 'DELETE' });
      flash('Doctor removed.');
      reload();
    } catch (x) {
      flash(x.message);
    }
  };

  const toggle = (s) =>
    setForm((f) => ({
      ...f,
      specialties: f.specialties.includes(s)
        ? f.specialties.filter((x) => x !== s)
        : [...f.specialties, s]
    }));

  return (
    <div>
      <button className="btn-primary mb-3" onClick={() => edit(null)}>
        Add doctor
      </button>

      {!doctors.length ? (
        <Empty>No doctors yet. Add your first doctor so patients can book.</Empty>
      ) : (
        <ul className="space-y-2">
          {doctors.map((d) => (
            <li
              key={d.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-navy/10 p-3"
            >
              <div className="flex items-center gap-3">
                <img
                  src={d.photo_url}
                  alt=""
                  className="h-12 w-12 rounded-xl bg-sky-100 object-cover"
                />
                <div>
                  <p className="font-bold">{d.full_name}</p>
                  <p className="text-sm text-navy/70">
                    {d.specialties.join(', ')} · ₹{d.fee} · {d.experience_years} yrs
                  </p>
                </div>
              </div>

              <div className="space-x-1">
                <button className="btn-ghost !py-1" onClick={() => edit(d)}>
                  Edit
                </button>
                <button className="btn-ghost !py-1" onClick={() => del(d)}>
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {form && (
        <Modal
          title={id ? 'Edit doctor' : 'Add doctor'}
          onClose={() => setForm(null)}
        >
          <form onSubmit={save} className="space-y-3">
            <Field
              label="Full name"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />

            <Field
              label="Qualifications"
              value={form.qualifications}
              onChange={(e) => setForm({ ...form, qualifications: e.target.value })}
            />

            {!id && (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm font-semibold">
                  Doctor login email
                  <input
                    type="email"
                    required
                    className="input mt-1"
                    placeholder="doctor@example.com"
                    value={form.loginEmail}
                    onChange={(e) => setForm({ ...form, loginEmail: e.target.value })}
                  />
                </label>

                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Initial password
                  </label>

                  <PasswordInput
                    placeholder="Minimum 8 characters"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    value={form.loginPassword}
                    onChange={(e) => setForm({ ...form, loginPassword: e.target.value })}
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <Field
                label="Experience (years)"
                type="number"
                min="0"
                value={form.experienceYears}
                onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
              />
              <Field
                label="Consultation fee (₹)"
                type="number"
                min="0"
                value={form.fee}
                onChange={(e) => setForm({ ...form, fee: e.target.value })}
              />
            </div>

            <label className="block text-sm font-semibold">
              Biography
              <textarea
                rows={3}
                className="input mt-1 font-normal"
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
              />
            </label>

            <div>
              <p className="text-sm font-semibold">Specialties</p>
              <div className="mt-1 flex flex-wrap gap-2">
                {specs.map((s) => (
                  <button
                    type="button"
                    key={s.id}
                    onClick={() => toggle(s.name)}
                    className={`rounded-full border px-3 py-1 text-sm ${
                      form.specialties.includes(s.name)
                        ? 'border-flow-blue bg-flow-blue text-white'
                        : 'border-navy/15'
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>

            <label className="block text-sm font-semibold">
              Profile photo (JPG/PNG/WebP, 250 KB max)
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="mt-1 block text-sm font-normal"
                onChange={async (e) => {
                  try {
                    setForm({
                      ...form,
                      photoUrl: await readFile(e.target.files[0], 250 * 1024)
                    });
                  } catch (x) {
                    flash(x.message);
                  }
                }}
              />
            </label>

            <button className="btn-primary w-full" disabled={!form.specialties.length}>
              Save doctor
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function Availability({ doctors, flash }) {
  const [did, setDid] = useState(doctors[0]?.id || '');
  const [rules, setRules] = useState({});
  const [savedRules, setSavedRules] = useState({});
  const [off, setOff] = useState([]);
  const [day, setDay] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!did && doctors.length) {
      setDid(doctors[0].id);
    }
  }, [doctors, did]);

  const load = async () => {
    if (!did) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const a = await api(`/clinic/doctors/${did}/availability`);

      const formatted = Object.fromEntries(
        a.rules.map((r) => [
          r.weekday,
          {
            on: true,
            open: r.open,
            close: r.close,
            minutes: r.minutes
          }
        ])
      );

      setRules(formatted);
      setSavedRules(formatted);
      setOff(a.unavailable || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [did]);

  const upd = (w, patch) => {
    setRules((r) => ({
      ...r,
      [w]: {
        on: false,
        open: '09:00',
        close: '13:00',
        minutes: 30,
        ...r[w],
        ...patch
      }
    }));
  };

  const isChanged = JSON.stringify(rules) !== JSON.stringify(savedRules);

  const applySameHours = () => {
    const firstActive = Object.values(rules).find((r) => r.on);

    if (!firstActive) {
      setError('Enable at least one day first.');
      return;
    }

    const updated = {};

    DAYS.forEach((_, index) => {
      updated[index] = {
        ...firstActive,
        on: true
      };
    });

    setRules(updated);
    setSuccess('Same hours applied to all days. Save to confirm.');
    setError('');
  };

  const save = async () => {
    if (!did) return;

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await api(`/clinic/doctors/${did}/availability`, {
        method: 'PUT',
        body: {
          rules: Object.entries(rules)
            .filter(([, r]) => r.on)
            .map(([w, r]) => ({
              weekday: +w,
              open: r.open,
              close: r.close,
              minutes: +r.minutes
            }))
        }
      });

      const saved = { ...rules };
      setSavedRules(saved);
      setSuccess('Availability saved successfully. Slots generated for the next 14 days.');
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const addOff = async () => {
    if (!day || !did) return;

    setError('');
    setSuccess('');

    try {
      await api(`/clinic/doctors/${did}/unavailable`, {
        method: 'POST',
        body: { date: day }
      });

      setDay('');
      await load();
      setSuccess('Date marked unavailable.');
    } catch (e) {
      setError(e.message);
    }
  };

  const rmOff = async (d) => {
    setError('');
    setSuccess('');

    try {
      await api(`/clinic/doctors/${did}/unavailable/${d}`, {
        method: 'DELETE'
      });

      await load();
      setSuccess('Unavailable date removed.');
    } catch (e) {
      setError(e.message);
    }
  };

  if (!doctors.length) {
    return <Empty>Add a doctor first.</Empty>;
  }

  const activeDays = Object.values(rules).filter((r) => r.on).length;
  const inactiveDays = 7 - activeDays;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-navy/10 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-flow-blue">
              Schedule management
            </p>
            <h2 className="mt-1 text-xl font-extrabold">Doctor availability</h2>
            <p className="mt-1 text-sm text-navy/60">
              Manage weekly working hours and appointment slots.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Users size={18} className="text-navy/50" />
            <select
              className="input w-full sm:w-auto"
              value={did}
              onChange={(e) => setDid(e.target.value)}
              aria-label="Select doctor"
            >
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>{d.full_name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-navy/10 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-navy/60">Active days</p>
            <CalendarCheck size={19} className="text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold">{activeDays}</p>
          <p className="mt-1 text-xs text-navy/50">Days accepting appointments</p>
        </div>

        <div className="rounded-2xl border border-navy/10 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-navy/60">Inactive days</p>
            <CalendarDays size={19} className="text-amber-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold">{inactiveDays}</p>
          <p className="mt-1 text-xs text-navy/50">Days without appointments</p>
        </div>

        <div className="rounded-2xl border border-navy/10 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-navy/60">Schedule status</p>
            <CheckCircle2
              size={19}
              className={isChanged ? 'text-amber-600' : 'text-emerald-600'}
            />
          </div>
          <p className="mt-2 text-lg font-bold">
            {isChanged ? 'Unsaved changes' : 'Up to date'}
          </p>
          <p className="mt-1 text-xs text-navy/50">
            {isChanged ? 'Save your schedule to apply changes' : 'Your schedule is saved'}
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          {success}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-navy/10 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy/10 p-4">
          <div>
            <h3 className="font-bold">Weekly schedule</h3>
            <p className="mt-1 text-xs text-navy/50">
              Set working days, consultation hours and slot duration.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              className="btn-ghost flex items-center gap-2 !py-2 text-sm"
              onClick={applySameHours}
              disabled={loading}
            >
              <Copy size={15} />
              Apply same hours
            </button>

            <button
              className="btn-primary flex items-center gap-2 !py-2 text-sm"
              onClick={save}
              disabled={loading || saving || !isChanged}
            >
              {saving
                ? <LoaderCircle size={16} className="animate-spin" />
                : <Save size={16} />}
              {saving ? 'Saving...' : 'Save schedule'}
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-navy/50">
            <LoaderCircle size={20} className="animate-spin" />
            Loading schedule...
          </div>
        ) : (
          <div className="divide-y divide-navy/10">
            {DAYS.map((name, w) => {
              const r = rules[w] || {
                on: false,
                open: '09:00',
                close: '13:00',
                minutes: 30
              };

              return (
                <div
                  key={w}
                  className={`p-4 transition-colors ${
                    r.on ? 'bg-white' : 'bg-slate-50/70'
                  }`}
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                    <div className="flex min-w-36 items-center justify-between gap-3">
                      <div>
                        <p className="font-bold">{name}</p>
                        <p className={`mt-0.5 text-xs ${r.on ? 'text-emerald-600' : 'text-navy/40'}`}>
                          {r.on ? 'Available' : 'Unavailable'}
                        </p>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={r.on}
                        aria-label={`Toggle ${name}`}
                        onClick={() => upd(w, { on: !r.on })}
                        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                          r.on ? 'bg-emerald-500' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all ${
                            r.on ? 'left-6' : 'left-1'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
                      <label className="block text-xs font-semibold text-navy/60">
                        Opening time
                        <input
                          type="time"
                          className="input mt-1"
                          value={r.open}
                          disabled={!r.on}
                          onChange={(e) => upd(w, { open: e.target.value })}
                        />
                      </label>

                      <label className="block text-xs font-semibold text-navy/60">
                        Closing time
                        <input
                          type="time"
                          className="input mt-1"
                          value={r.close}
                          disabled={!r.on}
                          onChange={(e) => upd(w, { close: e.target.value })}
                        />
                      </label>

                      <label className="block text-xs font-semibold text-navy/60">
                        Slot duration
                        <select
                          className="input mt-1"
                          value={r.minutes}
                          disabled={!r.on}
                          onChange={(e) => upd(w, { minutes: e.target.value })}
                        >
                          {[15, 20, 30, 45, 60].map((m) => (
                            <option key={m} value={m}>{m} minutes</option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex items-start gap-2 border-t border-navy/10 bg-sky-50/60 p-4 text-xs text-navy/60">
          <Info size={17} className="mt-0.5 shrink-0 text-flow-blue" />
          Saving your schedule updates the doctor's availability and generates appointment slots for the next 14 days.
        </div>
      </div>

      <div className="rounded-2xl border border-navy/10 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <CalendarDays size={20} className="text-flow-blue" />
          <div>
            <h3 className="font-bold">Unavailable dates</h3>
            <p className="mt-0.5 text-xs text-navy/50">
              Block specific dates when this doctor will not be available.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            type="date"
            className="input w-full sm:w-auto"
            min={new Date().toISOString().slice(0, 10)}
            value={day}
            onChange={(e) => setDay(e.target.value)}
          />

          <button
            className="btn-primary flex items-center justify-center gap-2"
            onClick={addOff}
            disabled={!day}
          >
            <CalendarDays size={16} />
            Mark unavailable
          </button>
        </div>

        <div className="mt-4">
          {off.length ? (
            <div className="flex flex-wrap gap-2">
              {off.map((d) => (
                <button
                  key={d}
                  className="rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-sm text-red-700 transition hover:bg-red-100"
                  onClick={() => rmOff(d)}
                  title="Remove unavailable date"
                >
                  {new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  })} ×
                </button>
              ))}
            </div>
          ) : (
            <p className="rounded-xl bg-slate-50 p-3 text-sm text-navy/50">
              No unavailable dates added.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function Profile({ flash, reload }) {
  const [c, setC] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api('/clinic/profile').then((p) => setC({
      ...p,
      facilities: p.facilities.join(', '),
      website: p.website || '',
      photos: p.photos || []
    }));
  }, []);

  if (!c) {
    return <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />;
  }

  const set = (k) => (e) => setC({ ...c, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();

    try {
      const r = await api('/clinic/profile', {
        method: 'PUT',
        body: {
          name: c.name,
          category: c.category || 'General',
          address: c.address,
          city: c.city,
          state: c.state,
          pincode: c.pincode,
          phone: c.phone,
          email: c.email,
          website: c.website,
          description: c.description,
          facilities: c.facilities.split(',').map((x) => x.trim()).filter(Boolean),
          photos: c.photos,
          lat: Number(c.lat),
          lng: Number(c.lng)
        }
      });

      flash(r.resubmitted
        ? 'Saved and resubmitted for review.'
        : 'Clinic profile saved.');
      reload();
    } catch (x) {
      setErr(x.message);
    }
  };

  return (
    <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
      {[
        ['name', 'Clinic name'],
        ['category', 'Category'],
        ['address', 'Address'],
        ['city', 'City'],
        ['state', 'State'],
        ['pincode', 'PIN code'],
        ['phone', 'Phone'],
        ['email', 'Email'],
        ['website', 'Website'],
        ['facilities', 'Facilities (comma separated)'],
        ['lat', 'Latitude'],
        ['lng', 'Longitude']
      ].map(([k, l]) => (
        <Field
          key={k}
          label={l}
          required={!['website', 'facilities'].includes(k)}
          value={c[k] ?? ''}
          onChange={set(k)}
        />
      ))}

      <label className="block text-sm font-semibold sm:col-span-2">
        Description
        <textarea
          rows={3}
          required
          className="input mt-1 font-normal"
          value={c.description || ''}
          onChange={set('description')}
        />
      </label>

      <label className="block text-sm font-semibold sm:col-span-2">
        Replace photographs (up to 3, 250 KB each)
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="mt-1 block text-sm font-normal"
          onChange={async (e) => {
            try {
              setC({
                ...c,
                photos: await Promise.all(
                  [...e.target.files]
                    .slice(0, 3)
                    .map((f) => readFile(f, 250 * 1024))
                )
              });
            } catch (x) {
              setErr(x.message);
            }
          }}
        />
      </label>

      <div className="flex gap-2 sm:col-span-2">
        {c.photos.map((p, i) => (
          <img
            key={i}
            src={p}
            alt=""
            className="h-16 w-16 rounded-xl object-cover"
          />
        ))}
      </div>

      {err && (
        <p role="alert" className="text-sm text-red-600 sm:col-span-2">
          {err}
        </p>
      )}

      <button className="btn-primary sm:col-span-2">
        Save profile
      </button>
    </form>
  );
}

export default function ClinicDashboard() {
  const location = useLocation();

  const [data, setData] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [specs, setSpecs] = useState([]);
  const [msg, setMsg] = useState('');

  const pages = {
    '/clinic': { title: 'Overview', id: 'overview' },
    '/clinic/appointments': { title: 'Appointments', id: 'appointments' },
    '/clinic/doctors': { title: 'Doctors', id: 'doctors' },
    '/clinic/availability': { title: 'Availability', id: 'availability' },
    '/clinic/profile': { title: 'Clinic Profile', id: 'profile' }
  };

  const currentPath =
    location.pathname.replace(/\/+$/, '') || '/clinic';

  const page = pages[currentPath];

  const flash = (m) => {
    setMsg(m);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const reload = () => {
    api('/clinic/dashboard')
      .then(setData)
      .catch((e) => flash(e.message));

    api('/clinic/doctors').then(setDoctors);
  };

  useEffect(() => {
    reload();
    api('/doctors/specialties').then(setSpecs);
  }, []);

  if (!page) {
    return <Navigate to="/clinic" replace />;
  }

  if (!data) {
    return (
      <div className="mx-auto mt-10 h-48 max-w-5xl animate-pulse rounded-3xl bg-slate-100" />
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {page.id !== 'overview' && (
        <div className="mb-4">
          <h1 className="text-2xl font-extrabold">
            {page.title}
          </h1>
          <p className="mt-1 text-sm text-navy/60">
            {data.clinic.name}
          </p>
          <div className="mt-2">
            <Badge s={data.clinic.status} />
          </div>
        </div>
      )}

      <Flash msg={msg} />

      <div className={page.id === 'overview' ? '' : 'mt-5'}>
        {page.id === 'overview' && (
          <Overview data={data} />
        )}

        {page.id === 'appointments' && (
           <ClinicAppointments doctors={doctors} flash={flash} />
        )}

        {page.id === 'doctors' && (
           <ClinicDoctors
           doctors={doctors}
           specs={specs}
           reload={reload}
           flash={flash}
           />
        )}

        {page.id === 'availability' && (
          <Availability doctors={doctors} flash={flash} />
        )}

        {page.id === 'profile' && (
           <ClinicProfile flash={flash} reload={reload} />
        )}
      </div>
    </div>
  );
}
