
import {
  Building2,
  MapPin,
  Phone,
  Mail,
  FileText,
  Eye,
  ShieldCheck,
  Stethoscope,
  Users,
  CalendarDays,
  Clock3,
  CheckCircle2,
  XCircle,
  ArrowUpRight,
  RefreshCw,
  Activity
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../api.js';
import {
  Badge,
  Modal,
  Flash,
  Empty,
  when
} from '../components/ui.jsx';

const sections = {
  '/admin': {
    title: 'Overview',
    description: 'Monitor everything happening across FlowDesk.'
  },
  '/admin/applications': {
    title: 'Clinic Applications',
    description: 'Review and approve new clinic registrations.'
  },
  '/admin/clinics': {
    title: 'Clinics',
    description: 'Manage all registered clinics on the platform.'
  },
  '/admin/doctors': {
    title: 'Doctors',
    description: 'Manage doctors and their verification status.'
  },
  '/admin/patients': {
    title: 'Patients',
    description: 'View and manage registered patient accounts.'
  },
  '/admin/appointments': {
    title: 'Appointments',
    description: 'Monitor appointments across all clinics.'
  },
  '/admin/specialties': {
    title: 'Specialties',
    description: 'Manage the specialties available on FlowDesk.'
  }
};

const useList = (path) => {
  const [rows, setRows] = useState(null);

  const load = () =>
    api(path)
      .then(setRows)
      .catch(() => setRows([]));

  useEffect(() => {
    setRows(null);
    load();
  }, [path]);

  return [rows, load];
};

const Search = ({ value, onChange }) => (
  <input
    className="input mb-3 max-w-xs"
    placeholder="Search…"
    value={value}
    onChange={(e) => onChange(e.target.value)}
    aria-label="Search"
  />
);

const Table = ({ head, rows, empty }) =>
  !rows ? (
    <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
  ) : !rows.length ? (
    <Empty>{empty}</Empty>
  ) : (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-navy/60">
          <tr>
            {head.map((h) => (
              <th key={h} className="p-2">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{rows}</tbody>
      </table>
    </div>
  );

function Overview() {
  const [s, setS] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = async () => {
    try {
      setError('');
      setLoading(true);
      const data = await api('/admin/stats');
      setS(data);
    } catch (err) {
      setError(err.message || 'Unable to load platform statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (loading && !s) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
          <div
            key={item}
            className="h-36 animate-pulse rounded-3xl bg-white"
          />
        ))}
      </div>
    );
  }

  if (error && !s) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
        <p className="font-semibold text-red-700">{error}</p>
        <button onClick={loadStats} className="btn-primary mt-3">
          Try again
        </button>
      </div>
    );
  }

  const cards = [
    {
      label: 'Total Clinics',
      value: s.clinics.total,
      description: 'Registered on FlowDesk',
      icon: Building2,
      color: 'text-blue-600',
      bg: 'bg-blue-50'
    },
    {
      label: 'Active Doctors',
      value: s.doctors,
      description: 'Doctors on the platform',
      icon: Stethoscope,
      color: 'text-violet-600',
      bg: 'bg-violet-50'
    },
    {
      label: 'Registered Patients',
      value: s.patients,
      description: 'Patient accounts',
      icon: Users,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50'
    },
    {
      label: 'Total Appointments',
      value: s.appointments.total,
      description: 'All-time bookings',
      icon: CalendarDays,
      color: 'text-orange-600',
      bg: 'bg-orange-50'
    }
  ];

  const appointmentStats = [
    {
      label: 'Pending',
      value: s.appointments.pending,
      icon: Clock3,
      color: 'text-amber-600',
      bg: 'bg-amber-50'
    },
    {
      label: 'Confirmed',
      value: s.appointments.confirmed,
      icon: CheckCircle2,
      color: 'text-blue-600',
      bg: 'bg-blue-50'
    },
    {
      label: 'Completed',
      value: s.appointments.completed,
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50'
    },
    {
      label: 'Cancelled',
      value: s.appointments.cancelled,
      icon: XCircle,
      color: 'text-red-600',
      bg: 'bg-red-50'
    }
  ];

  const max = Math.max(1, ...s.activity.map((a) => a.n));

  const shortcuts = [
    {
      title: 'Review clinic applications',
      description: `${s.clinics.pending} applications awaiting review`,
      path: '/admin/applications',
      icon: Building2,
      color: 'text-amber-600',
      bg: 'bg-amber-50'
    },
    {
      title: 'Manage clinics',
      description: 'View all registered clinics',
      path: '/admin/clinics',
      icon: Building2,
      color: 'text-blue-600',
      bg: 'bg-blue-50'
    },
    {
      title: 'Manage doctors',
      description: 'Review doctor accounts and verification',
      path: '/admin/doctors',
      icon: Stethoscope,
      color: 'text-violet-600',
      bg: 'bg-violet-50'
    },
    {
      title: 'View appointments',
      description: 'Monitor platform bookings',
      path: '/admin/appointments',
      icon: CalendarDays,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50'
    }
  ];

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-r from-blue-50 via-white to-sky-50 p-7 shadow-sm sm:p-9">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-blue-100/70 blur-3xl" />

        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3 py-1.5 text-xs font-bold text-flow-blue">
              <Activity size={14} />
              PLATFORM ADMINISTRATOR
            </div>

            <h2 className="text-3xl font-extrabold text-navy sm:text-4xl">
              Welcome to FlowDesk
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-navy/60">
              Here's what's happening across your platform. Keep track of
              clinics, doctors, patients and appointments from one place.
            </p>
          </div>

          <button
            onClick={loadStats}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-blue-100 bg-white px-4 py-3 text-sm font-semibold text-flow-blue shadow-sm transition hover:bg-blue-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh data
          </button>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          {error} Showing the last successfully loaded data.
        </div>
      )}

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-extrabold text-navy">
            Platform Overview
          </h2>
          <p className="mt-1 text-sm text-navy/50">
            A snapshot of your platform's growth.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => {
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
                    <Icon size={21} />
                  </div>
                </div>

                <p className="mt-5 text-3xl font-extrabold text-navy">
                  {card.value}
                </p>
                <p className="mt-2 text-xs text-navy/45">
                  {card.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-3xl border border-navy/10 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-navy">
            Clinic Applications
          </h2>
          <p className="mt-1 text-sm text-navy/50">
            Current clinic registration status.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3">
            {[
              {
                label: 'Approved',
                value: s.clinics.approved,
                color: 'text-emerald-600',
                bg: 'bg-emerald-50'
              },
              {
                label: 'Pending',
                value: s.clinics.pending,
                color: 'text-amber-600',
                bg: 'bg-amber-50'
              },
              {
                label: 'Rejected',
                value: s.clinics.rejected,
                color: 'text-red-600',
                bg: 'bg-red-50'
              }
            ].map((item) => (
              <div
                key={item.label}
                className={`rounded-2xl p-4 text-center ${item.bg}`}
              >
                <p className={`text-2xl font-extrabold ${item.color}`}>
                  {item.value}
                </p>
                <p className="mt-1 text-xs font-semibold text-navy/55">
                  {item.label}
                </p>
              </div>
            ))}
          </div>

          <Link
            to="/admin/applications"
            className="mt-5 flex items-center justify-between rounded-xl border border-navy/10 px-4 py-3 text-sm font-semibold text-flow-blue transition hover:bg-blue-50"
          >
            Review applications
            <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="rounded-3xl border border-navy/10 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-navy">
            Appointment Summary
          </h2>
          <p className="mt-1 text-sm text-navy/50">
            Status of all appointments across FlowDesk.
          </p>

          <div className="mt-5 space-y-4">
            {appointmentStats.map((item) => {
              const Icon = item.icon;
              const percentage = s.appointments.total
                ? (item.value / s.appointments.total) * 100
                : 0;

              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`rounded-lg p-2 ${item.bg} ${item.color}`}>
                        <Icon size={15} />
                      </div>
                      <span className="text-sm font-medium text-navy/70">
                        {item.label}
                      </span>
                    </div>
                    <span className="text-sm font-bold text-navy">
                      {item.value}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-flow-blue to-flow-cyan transition-all duration-700"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-navy/10 bg-white p-6 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-navy">
              Booking Activity
            </h2>
            <p className="mt-1 text-sm text-navy/50">
              Appointment bookings created during the last 7 days.
            </p>
          </div>
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <Activity size={21} />
          </div>
        </div>

        {s.activity.length === 0 ? (
          <div className="mt-6 rounded-2xl bg-slate-50 p-10 text-center">
            <CalendarDays className="mx-auto text-slate-300" size={32} />
            <p className="mt-3 font-semibold text-navy">
              No booking activity yet
            </p>
            <p className="mt-1 text-sm text-navy/45">
              New bookings will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-8 flex h-48 items-end gap-3 sm:gap-5">
            {s.activity.map((a) => (
              <div
                key={a.day}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
              >
                <span className="mb-2 text-xs font-bold text-navy/60">
                  {a.n}
                </span>
                <div className="flex h-36 w-full items-end overflow-hidden rounded-t-xl bg-slate-50">
                  <div
                    className="w-full rounded-t-xl bg-gradient-to-t from-blue-600 to-sky-400 transition-all duration-700"
                    style={{
                      height: `${Math.max(
                        a.n ? (a.n / max) * 100 : 0,
                        a.n ? 5 : 0
                      )}%`
                    }}
                  />
                </div>
                <span className="mt-3 text-center text-xs font-semibold text-navy/50">
                  {a.day}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-extrabold text-navy">
            Quick Actions
          </h2>
          <p className="mt-1 text-sm text-navy/50">
            Jump directly to important platform management pages.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {shortcuts.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.path}
                to={item.path}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-navy/10 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-md"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className={`rounded-2xl p-3 ${item.bg} ${item.color} transition group-hover:scale-110`}>
                    <Icon size={22} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-navy">{item.title}</p>
                    <p className="mt-1 text-xs text-navy/50">
                      {item.description}
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  size={19}
                  className="shrink-0 text-navy/30 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-flow-blue"
                />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function Clinics({ flash, only }) {
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [rows, load] = useList(
    `/admin/clinics?q=${encodeURIComponent(q)}${
      only
        ? '&status=' + only
        : statusFilter
          ? '&status=' + statusFilter
          : ''
    }`
  );

  const [view, setView] = useState(null);
  const [reason, setReason] = useState('');
  const [processing, setProcessing] = useState(false);

  const open = async (id) => {
    try {
      setReason('');
      setView(await api(`/admin/clinics/${id}`));
    } catch (e) {
      flash(e.message);
    }
  };

  const act = async (path, body, successMessage) => {
    try {
      setProcessing(true);
      await api(path, { method: 'POST', body });

      flash(successMessage);
      setView(null);
      load();
    } catch (e) {
      flash(e.message);
    } finally {
      setProcessing(false);
    }
  };

  const pendingCount = rows?.length ?? 0;

  return (
    <div className="space-y-5">
      {only && (
        <section className="relative overflow-hidden rounded-3xl border border-amber-100 bg-gradient-to-r from-amber-50 via-white to-orange-50 p-6 shadow-sm sm:p-8">
          <div className="relative flex flex-wrap items-center justify-between gap-5">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-100 bg-white px-3 py-1.5 text-xs font-bold text-amber-700">
                <Clock3 size={14} />
                VERIFICATION CENTRE
              </div>
              <h2 className="text-2xl font-extrabold text-navy">
                Clinic Applications
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-navy/60">
                Review clinic information and submitted documents before
                approving a clinic on FlowDesk.
              </p>
            </div>

            <div className="rounded-2xl border border-amber-100 bg-white px-6 py-4 text-center shadow-sm">
              <p className="text-3xl font-extrabold text-amber-600">
                {rows === null ? '–' : pendingCount}
              </p>
              <p className="mt-1 text-xs font-semibold text-navy/50">
                Pending reviews
              </p>
            </div>
          </div>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-navy">
            {only ? 'Applications awaiting review' : 'All registered clinics'}
          </h3>
          <p className="mt-1 text-xs text-navy/50">
            {only
              ? 'Open an application to inspect its details.'
              : 'Search and manage registered clinic accounts.'}
          </p>
        </div>

        <button
          onClick={load}
          className="rounded-xl border border-navy/10 bg-white px-4 py-2 text-sm font-semibold text-flow-blue transition hover:bg-blue-50"
        >
          Refresh
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Search value={q} onChange={setQ} />

        {!only && (
          <select
            className="input mb-3 max-w-xs"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter clinics by status"
          >
            <option value="">All clinic statuses</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
          </select>
        )}
      </div>

      {only ? (
        rows === null ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-48 animate-pulse rounded-3xl bg-white"
              />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="rounded-3xl border border-emerald-100 bg-white px-6 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <ShieldCheck size={30} />
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-navy">
              All caught up!
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-navy/50">
              There are no pending clinic applications at the moment.
              New submissions will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {rows.map((c) => (
              <div
                key={c.id}
                className="group rounded-3xl border border-navy/10 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-amber-200 hover:shadow-lg sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                      <Building2 size={23} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate font-extrabold text-navy">
                        {c.name}
                      </h3>
                      <p className="mt-1 text-xs text-navy/50">
                        {c.category || 'Clinic'} · {c.city || 'Location not provided'}
                      </p>
                    </div>
                  </div>
                  <Badge s={c.status} />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-slate-50 p-3">
                    <p className="text-xs text-navy/45">Registered doctors</p>
                    <p className="mt-1 text-lg font-extrabold text-navy">
                      {c.doctors ?? 0}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-3">
                    <p className="text-xs text-navy/45">Application date</p>
                    <p className="mt-1 text-sm font-bold text-navy">
                      {c.created_at ? when(c.created_at) : 'Not available'}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-navy/45">
                    {c.is_demo ? 'Demo application' : 'Clinic registration'}
                  </p>
                  <button
                    onClick={() => open(c.id)}
                    className="inline-flex items-center gap-2 rounded-xl bg-flow-blue px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
                  >
                    <Eye size={16} />
                    Review application
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <Table
          head={['Clinic', 'City', 'Doctors', 'Status', 'Account', '']}
          empty="No clinics found."
          rows={rows?.map((c) => (
            <tr key={c.id} className="border-t border-navy/10">
              <td className="p-2 font-semibold">
                {c.name}
                {c.is_demo && (
                  <span className="ml-1 text-xs text-navy/50">demo</span>
                )}
              </td>
              <td>{c.city}</td>
              <td>{c.doctors}</td>
              <td><Badge s={c.status} /></td>
              <td><Badge s={c.account_status || 'active'} /></td>
              <td className="space-x-1 whitespace-nowrap">
                <button
                  className="btn-ghost !px-3 !py-1"
                  onClick={() => open(c.id)}
                >
                  Review
                </button>
                <button
                  className="btn-ghost !px-3 !py-1"
                  onClick={() =>
                    act(
                      `/admin/clinics/${c.id}/account`,
                      {
                        status:
                          c.account_status === 'suspended'
                            ? 'active'
                            : 'suspended'
                      },
                      'Account updated.'
                    )
                  }
                >
                  {c.account_status === 'suspended'
                    ? 'Reactivate'
                    : 'Suspend'}
                </button>
              </td>
            </tr>
          ))}
        />
      )}

      {view && (
        <Modal
          title="Review clinic application"
          onClose={() => !processing && setView(null)}
        >
          <div className="space-y-5">
            <div className="rounded-2xl bg-blue-50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-blue-600">
                  <Building2 size={23} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-extrabold text-navy">{view.name}</h3>
                  <p className="mt-1 text-xs text-navy/55">
                    {view.category || 'Clinic'} · Application #{view.id}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h4 className="mb-3 text-sm font-bold text-navy">
                Application status
              </h4>
              <Badge s={view.status} />
              {view.rejection_reason && (
                <p className="mt-2 text-sm text-red-600">
                  Previous rejection: {view.rejection_reason}
                </p>
              )}
            </div>

            <div>
              <h4 className="mb-3 text-sm font-bold text-navy">
                Clinic information
              </h4>
              <div className="space-y-3 text-sm">
                <p className="flex items-start gap-2 text-navy/70">
                  <MapPin size={17} className="mt-0.5 shrink-0 text-flow-blue" />
                  {[
                    view.address,
                    view.city,
                    view.state,
                    view.pincode
                  ].filter(Boolean).join(', ') || 'Address not provided'}
                </p>
                <p className="flex items-center gap-2 text-navy/70">
                  <Phone size={17} className="shrink-0 text-flow-blue" />
                  {view.phone || 'Phone not provided'}
                </p>
                <p className="flex items-center gap-2 break-all text-navy/70">
                  <Mail size={17} className="shrink-0 text-flow-blue" />
                  {view.email || 'Email not provided'}
                </p>
                <p className="break-all text-navy/70">
                  <b>Owner login:</b> {view.owner_email || 'Not available'}
                </p>
                <p className="text-navy/70">
                  <b>Description:</b> {view.description || 'Not provided'}
                </p>
                <p className="text-navy/70">
                  <b>Facilities:</b>{' '}
                  {view.facilities?.length
                    ? view.facilities.join(', ')
                    : 'Not provided'}
                </p>
              </div>
            </div>

            {(view.photos || []).length > 0 && (
              <div>
                <h4 className="mb-3 text-sm font-bold text-navy">
                  Clinic photos
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  {view.photos.map((p, i) => (
                    <img
                      key={i}
                      src={p}
                      alt={`Clinic photo ${i + 1}`}
                      className="h-24 w-full rounded-xl border border-navy/10 object-cover"
                    />
                  ))}
                </div>
              </div>
            )}

            <div>
              <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-navy">
                <FileText size={17} />
                Submitted documents
              </h4>

              {view.documents?.length ? (
                <div className="space-y-2">
                  {view.documents.map((d, i) => (
                    <div
                      key={i}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-navy/10 p-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-navy">
                          Licence document
                        </p>
                        <p className="mt-1 text-xs text-navy/50">
                          Licence number: {d.licence_no || 'Not provided'}
                        </p>
                      </div>
                      {d.file_data ? (
                        <a
                          className="text-sm font-semibold text-flow-blue hover:underline"
                          href={d.file_data}
                          download={`licence-${view.id}`}
                        >
                          Download
                        </a>
                      ) : (
                        <span className="text-xs text-red-600">
                          No file uploaded
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl bg-slate-50 p-4 text-sm text-navy/50">
                  No documents submitted.
                </p>
              )}
            </div>

            {view.status !== 'approved' && (
              <div className="space-y-3 border-t border-navy/10 pt-4">
                <button
                  disabled={processing}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                  onClick={() =>
                    act(
                      `/admin/clinics/${view.id}/approve`,
                      undefined,
                      'Clinic approved and now public.'
                    )
                  }
                >
                  <CheckCircle2 size={18} />
                  Approve clinic
                </button>

                {view.status !== 'rejected' && (
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-navy">
                      Reason for rejection
                    </label>
                    <textarea
                      className="input"
                      rows={3}
                      maxLength={500}
                      placeholder="Explain why this application cannot be approved..."
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                    />
                    <p className="text-right text-xs text-navy/40">
                      {reason.length}/500 characters
                    </p>
                    <button
                      disabled={processing || reason.trim().length < 3}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                      onClick={() =>
                        act(
                          `/admin/clinics/${view.id}/reject`,
                          { reason },
                          'Clinic application rejected.'
                        )
                      }
                    >
                      <XCircle size={18} />
                      Reject application
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}


function Doctors({ flash }) {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [busyId, setBusyId] = useState(null);

  const [rows, load] = useList(
    `/admin/doctors?q=${encodeURIComponent(q)}`
  );

  const doctors = rows || [];

  const verifiedCount = doctors.filter((d) => d.verified).length;
  const unverifiedCount = doctors.length - verifiedCount;

  const filteredDoctors = doctors.filter((d) => {
    if (filter === 'verified') return d.verified;
    if (filter === 'unverified') return !d.verified;
    return true;
  });

  const verify = async (doctor) => {
    try {
      setBusyId(doctor.id);

      await api(`/admin/doctors/${doctor.id}/verify`, {
        method: 'POST',
        body: { verified: !doctor.verified }
      });

      flash(
        doctor.verified
          ? 'Doctor verification removed.'
          : 'Doctor verified successfully.'
      );

      await load();
    } catch (e) {
      flash(e.message || 'Unable to update doctor verification.');
    } finally {
      setBusyId(null);
    }
  };

  const removeDoctor = async (doctor) => {
    const confirmed = window.confirm(
      `Remove ${doctor.full_name} from FlowDesk? Future pending and confirmed appointments for this doctor will be cancelled.`
    );

    if (!confirmed) return;

    try {
      setBusyId(doctor.id);

      await api(`/admin/doctors/${doctor.id}`, {
        method: 'DELETE'
      });

      flash('Doctor removed from FlowDesk.');
      await load();
    } catch (e) {
      flash(e.message || 'Unable to remove doctor.');
    } finally {
      setBusyId(null);
    }
  };

  const filters = [
    { id: 'all', label: 'All doctors', count: doctors.length },
    { id: 'verified', label: 'Verified', count: verifiedCount },
    { id: 'unverified', label: 'Unverified', count: unverifiedCount }
  ];

  return (
    <div className="space-y-6">
      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-navy/10 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-navy/55">
            Total doctors
          </p>
          <p className="mt-2 text-3xl font-extrabold text-navy">
            {rows === null ? '–' : doctors.length}
          </p>
          <p className="mt-1 text-xs text-navy/45">
            Matching your search
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-navy/55">
            Verified doctors
          </p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-600">
            {rows === null ? '–' : verifiedCount}
          </p>
          <p className="mt-1 text-xs text-navy/45">
            Verified on FlowDesk
          </p>
        </div>

        <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-navy/55">
            Awaiting verification
          </p>
          <p className="mt-2 text-3xl font-extrabold text-amber-600">
            {rows === null ? '–' : unverifiedCount}
          </p>
          <p className="mt-1 text-xs text-navy/45">
            Require admin review
          </p>
        </div>
      </section>

      {/* Doctor directory */}
      <section className="overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-sm">
        <div className="border-b border-navy/10 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-navy">
                Doctor Directory
              </h2>
              <p className="mt-1 text-sm text-navy/50">
                Search, verify and manage doctors registered on FlowDesk.
              </p>
            </div>

            <button
              onClick={load}
              className="rounded-xl border border-navy/10 px-4 py-2 text-sm font-semibold text-flow-blue transition hover:bg-blue-50"
            >
              Refresh
            </button>
          </div>

          <div className="mt-5">
            <Search value={q} onChange={setQ} />
          </div>

          <div className="flex flex-wrap gap-2">
            {filters.map((item) => (
              <button
                key={item.id}
                onClick={() => setFilter(item.id)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  filter === item.id
                    ? 'bg-flow-blue text-white shadow-sm'
                    : 'border border-navy/10 bg-white text-navy/60 hover:bg-blue-50 hover:text-flow-blue'
                }`}
              >
                {item.label}
                <span
                  className={`ml-2 ${
                    filter === item.id
                      ? 'text-white/80'
                      : 'text-navy/40'
                  }`}
                >
                  {rows === null ? '–' : item.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {rows === null ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : filteredDoctors.length === 0 ? (
          <div className="p-8 text-center">
            <p className="font-semibold text-navy">
              No doctors found
            </p>
            <p className="mt-1 text-sm text-navy/50">
              Try another search or verification filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-navy/50">
                <tr>
                  <th className="px-5 py-4">Doctor</th>
                  <th className="px-5 py-4">Clinic</th>
                  <th className="px-5 py-4">Specialties</th>
                  <th className="px-5 py-4">Consultation fee</th>
                  <th className="px-5 py-4">Verification</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredDoctors.map((d) => (
                  <tr
                    key={d.id}
                    className="border-t border-navy/10 transition hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-4">
                      <p className="font-bold text-navy">
                        {d.full_name}
                      </p>
                      <p className="mt-1 text-xs text-navy/40">
                        Doctor ID: {d.id}
                      </p>
                    </td>

                    <td className="px-5 py-4 font-medium text-navy/70">
                      {d.clinic || '—'}
                    </td>

                    <td className="max-w-[220px] px-5 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {d.specialties?.length ? (
                          d.specialties.map((specialty) => (
                            <span
                              key={specialty}
                              className="rounded-lg bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700"
                            >
                              {specialty}
                            </span>
                          ))
                        ) : (
                          <span className="text-navy/40">
                            Not specified
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-5 py-4 font-semibold text-navy">
                      {d.fee != null
                        ? `₹${Number(d.fee).toLocaleString('en-IN')}`
                        : 'Not set'}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                          d.verified
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            d.verified
                              ? 'bg-emerald-500'
                              : 'bg-amber-500'
                          }`}
                        />
                        {d.verified ? 'Verified' : 'Unverified'}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          disabled={busyId === d.id}
                          onClick={() => verify(d)}
                          className="rounded-lg border border-blue-100 px-3 py-2 text-xs font-semibold text-flow-blue transition hover:bg-blue-50 disabled:opacity-50"
                        >
                          {busyId === d.id
                            ? 'Please wait…'
                            : d.verified
                              ? 'Unverify'
                              : 'Verify'}
                        </button>

                        <button
                          disabled={busyId === d.id}
                          onClick={() => removeDoctor(d)}
                          className="rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}



function Patients({ flash }) {
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [processing, setProcessing] = useState(null);

  const [rows, load] = useList(
    `/admin/patients?q=${encodeURIComponent(q)}`
  );

  const activeCount = rows?.filter((p) => p.status === 'active').length ?? 0;
  const suspendedCount = rows?.filter((p) => p.status === 'suspended').length ?? 0;

  const filteredRows = rows?.filter((p) => {
    if (statusFilter === 'active') return p.status === 'active';
    if (statusFilter === 'suspended') return p.status === 'suspended';
    return true;
  });

  const toggle = async (p) => {
    const nextStatus = p.status === 'active' ? 'suspended' : 'active';

    try {
      setProcessing(p.id);

      await api(`/admin/patients/${p.id}`, {
        method: 'PATCH',
        body: { status: nextStatus }
      });

      flash(
        nextStatus === 'suspended'
          ? 'Patient account suspended.'
          : 'Patient account reactivated.'
      );

      load();
    } catch (e) {
      flash(e.message);
    } finally {
      setProcessing(null);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-blue-100 bg-gradient-to-r from-blue-50 via-white to-sky-50 p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3 py-1.5 text-xs font-bold text-flow-blue">
              <Users size={14} />
              PATIENT MANAGEMENT
            </div>

            <h2 className="text-2xl font-extrabold text-navy">
              Patient Directory
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-navy/60">
              View registered patients and manage their platform accounts.
            </p>
          </div>

          <button
            onClick={load}
            className="rounded-xl border border-blue-100 bg-white px-4 py-2.5 text-sm font-semibold text-flow-blue transition hover:bg-blue-50"
          >
            <span className="inline-flex items-center gap-2">
              <RefreshCw size={16} />
              Refresh
            </span>
          </button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-navy/10 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-navy/50">
            Total Patients
          </p>
          <p className="mt-2 text-3xl font-extrabold text-navy">
            {rows?.length ?? '–'}
          </p>
          <p className="mt-1 text-xs text-navy/40">
            Matching search results
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-navy/50">
            Active Accounts
          </p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-600">
            {rows === null ? '–' : activeCount}
          </p>
          <p className="mt-1 text-xs text-navy/40">
            Currently active
          </p>
        </div>

        <div className="rounded-2xl border border-red-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-navy/50">
            Suspended Accounts
          </p>
          <p className="mt-2 text-3xl font-extrabold text-red-600">
            {rows === null ? '–' : suspendedCount}
          </p>
          <p className="mt-1 text-xs text-navy/40">
            Currently suspended
          </p>
        </div>
      </section>

      <section className="rounded-3xl border border-navy/10 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-navy">
              Registered Patients
            </h3>
            <p className="mt-1 text-sm text-navy/50">
              Search and manage patient accounts.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <Search value={q} onChange={setQ} />

          <div className="mb-3 flex flex-wrap gap-2">
            {[
              { label: 'All', value: 'all' },
              { label: 'Active', value: 'active' },
              { label: 'Suspended', value: 'suspended' }
            ].map((item) => (
              <button
                key={item.value}
                onClick={() => setStatusFilter(item.value)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  statusFilter === item.value
                    ? 'bg-flow-blue text-white shadow-sm'
                    : 'border border-navy/10 bg-white text-navy/60 hover:bg-blue-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <Table
          head={['Patient', 'Email', 'Phone', 'Joined', 'Status', '']}
          empty="No patients found."
          rows={filteredRows?.map((p) => (
            <tr key={p.id} className="border-t border-navy/10 transition hover:bg-slate-50/70">
              <td className="p-3">
                <div className="font-bold text-navy">
                  {p.full_name || 'Unnamed patient'}
                </div>
                <p className="mt-1 text-xs text-navy/40">
                  Patient #{p.id}
                </p>
              </td>

              <td className="p-3 text-navy/70">
                {p.email}
              </td>

              <td className="p-3 text-navy/60">
                {p.phone || 'Not provided'}
              </td>

              <td className="p-3 text-navy/60">
                {when(p.created_at)}
              </td>

              <td className="p-3">
                <Badge s={p.status} />
              </td>

              <td className="p-3">
                <button
                  disabled={processing === p.id}
                  className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    p.status === 'active'
                      ? 'border border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
                      : 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  }`}
                  onClick={() => toggle(p)}
                >
                  {processing === p.id
                    ? 'Updating...'
                    : p.status === 'active'
                      ? 'Suspend'
                      : 'Reactivate'}
                </button>
              </td>
            </tr>
          ))}
        />
      </section>
    </div>
  );
}



function Appts() {
  const [d, setD] = useState('');
  const [c, setC] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [clinics, loadClinics] = useList('/admin/clinics');

  const [rows, loadRows] = useList(
    `/admin/appointments?${new URLSearchParams({
      ...(d && { date: d }),
      ...(c && { clinicId: c })
    })}`
  );

  const filteredRows = rows?.filter((a) =>
    statusFilter === 'all' || a.status === statusFilter
  );

  const count = (status) =>
    rows?.filter((a) => a.status === status).length ?? 0;

  const refresh = () => {
    loadClinics();
    loadRows();
  };

  const clearFilters = () => {
    setD('');
    setC('');
    setStatusFilter('all');
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-blue-100 bg-gradient-to-r from-blue-50 via-white to-sky-50 p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3 py-1.5 text-xs font-bold text-flow-blue">
              <CalendarDays size={14} />
              PLATFORM MONITORING
            </div>

            <h2 className="text-2xl font-extrabold text-navy">
              Appointment Management
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-navy/60">
              Monitor bookings across all registered clinics and track their
              current status.
            </p>
          </div>

          <button
            onClick={refresh}
            className="rounded-xl border border-blue-100 bg-white px-4 py-2.5 text-sm font-semibold text-flow-blue transition hover:bg-blue-50"
          >
            <span className="inline-flex items-center gap-2">
              <RefreshCw size={16} />
              Refresh
            </span>
          </button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: 'Total Bookings',
            value: rows?.length,
            color: 'text-navy',
            bg: 'border-navy/10'
          },
          {
            label: 'Pending',
            value: count('pending'),
            color: 'text-amber-600',
            bg: 'border-amber-100'
          },
          {
            label: 'Confirmed',
            value: count('confirmed'),
            color: 'text-blue-600',
            bg: 'border-blue-100'
          },
          {
            label: 'Completed',
            value: count('completed'),
            color: 'text-emerald-600',
            bg: 'border-emerald-100'
          }
        ].map((item) => (
          <div
            key={item.label}
            className={`rounded-2xl border ${item.bg} bg-white p-5 shadow-sm`}
          >
            <p className="text-sm font-medium text-navy/50">
              {item.label}
            </p>
            <p className={`mt-2 text-3xl font-extrabold ${item.color}`}>
              {rows === null ? '–' : item.value}
            </p>
            <p className="mt-1 text-xs text-navy/40">
              Current results
            </p>
          </div>
        ))}
      </section>

      <section className="rounded-3xl border border-navy/10 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-navy">
              All Appointments
            </h3>
            <p className="mt-1 text-sm text-navy/50">
              Filter and monitor platform bookings.
            </p>
          </div>

          <button
            onClick={clearFilters}
            className="rounded-lg border border-navy/10 px-3 py-2 text-xs font-semibold text-navy/60 transition hover:bg-slate-50"
          >
            Clear filters
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-xs font-semibold text-navy/60">
              Filter by clinic
            </label>
            <select
              className="input w-full"
              value={c}
              onChange={(e) => setC(e.target.value)}
            >
              <option value="">All clinics</option>
              {clinics?.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-navy/60">
              Filter by date
            </label>
            <input
              type="date"
              className="input w-full"
              value={d}
              onChange={(e) => setD(e.target.value)}
            />
          </div>
        </div>

        <div className="mt-5">
          <p className="mb-3 text-xs font-semibold text-navy/50">
            APPOINTMENT STATUS
          </p>

          <div className="flex flex-wrap gap-2">
            {[
              { label: 'All', value: 'all' },
              { label: 'Pending', value: 'pending' },
              { label: 'Confirmed', value: 'confirmed' },
              { label: 'Completed', value: 'completed' },
              { label: 'Cancelled', value: 'cancelled' }
            ].map((item) => (
              <button
                key={item.value}
                onClick={() => setStatusFilter(item.value)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  statusFilter === item.value
                    ? 'bg-flow-blue text-white shadow-sm'
                    : 'border border-navy/10 bg-white text-navy/60 hover:bg-blue-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <Table
            head={['Appointment', 'Date & Time', 'Clinic', 'Doctor', 'Patient', 'Status']}
            empty="No appointments match these filters."
            rows={filteredRows?.map((a) => (
              <tr
                key={a.id}
                className="border-t border-navy/10 transition hover:bg-slate-50/70"
              >
                <td className="p-3">
                  <span className="font-bold text-navy">
                    #{a.id}
                  </span>
                </td>

                <td className="p-3 whitespace-nowrap">
                  <p className="font-semibold text-navy">
                    {when(a.starts_at)}
                  </p>
                </td>

                <td className="p-3 text-navy/70">
                  {a.clinic || '—'}
                </td>

                <td className="p-3 text-navy/70">
                  {a.doctor || '—'}
                </td>

                <td className="p-3 font-medium text-navy">
                  {a.patient_name || 'Guest patient'}
                </td>

                <td className="p-3">
                  <Badge s={a.status} />
                </td>
              </tr>
            ))}
          />
        </div>
      </section>
    </div>
  );
}




function Specialties({ flash }) {
  const [rows, load] = useList('/admin/specialties');
  const [name, setName] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [editName, setEditName] = useState('');
  const [processing, setProcessing] = useState(false);

  const filteredRows = rows?.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalDoctors = rows?.reduce(
    (sum, s) => sum + Number(s.doctor_count || 0), 0
  ) ?? 0;

  const usedSpecialties = rows?.filter(
    (s) => Number(s.doctor_count) > 0
  ).length ?? 0;

  const unusedSpecialties = rows?.filter(
    (s) => Number(s.doctor_count) === 0
  ).length ?? 0;

  const add = async (e) => {
    e.preventDefault();
    const cleanName = name.trim();

    if (cleanName.length < 2) {
      flash('Specialty name must contain at least 2 characters.');
      return;
    }

    try {
      setProcessing(true);
      await api('/admin/specialties', {
        method: 'POST',
        body: { name: cleanName }
      });

      setName('');
      flash('Specialty added successfully.');
      load();
    } catch (e) {
      flash(e.message);
    } finally {
      setProcessing(false);
    }
  };

  const startEdit = (s) => {
    setEditing(s.id);
    setEditName(s.name);
  };

  const cancelEdit = () => {
    setEditing(null);
    setEditName('');
  };

  const saveEdit = async (s) => {
    const cleanName = editName.trim();

    if (cleanName.length < 2) {
      flash('Specialty name must contain at least 2 characters.');
      return;
    }

    try {
      setProcessing(true);
      await api(`/admin/specialties/${s.id}`, {
        method: 'PUT',
        body: { name: cleanName }
      });

      cancelEdit();
      flash('Specialty updated successfully.');
      load();
    } catch (e) {
      flash(e.message);
    } finally {
      setProcessing(false);
    }
  };

  const del = async (s) => {
    if (Number(s.doctor_count) > 0) {
      flash(
        `Cannot delete ${s.name}: ${s.doctor_count} doctor(s) are using it.`
      );
      return;
    }

    if (!confirm(`Delete "${s.name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      setProcessing(true);
      await api(`/admin/specialties/${s.id}`, {
        method: 'DELETE'
      });

      flash('Specialty deleted.');
      load();
    } catch (e) {
      flash(e.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-blue-100 bg-gradient-to-r from-blue-50 via-white to-sky-50 p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3 py-1.5 text-xs font-bold text-flow-blue">
              <Stethoscope size={14} />
              PLATFORM CONFIGURATION
            </div>

            <h2 className="text-2xl font-extrabold text-navy">
              Specialty Directory
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-navy/60">
              Monitor specialty usage across doctors and clinics, and manage
              the platform's medical specialty directory.
            </p>
          </div>

          <button
            onClick={load}
            className="rounded-xl border border-blue-100 bg-white px-4 py-2.5 text-sm font-semibold text-flow-blue transition hover:bg-blue-50"
          >
            <span className="inline-flex items-center gap-2">
              <RefreshCw size={16} />
              Refresh
            </span>
          </button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: 'Total Specialties',
            value: rows?.length,
            color: 'text-navy'
          },
          {
            label: 'Doctors Using Specialties',
            value: totalDoctors,
            color: 'text-flow-blue'
          },
          {
            label: 'Specialties In Use',
            value: usedSpecialties,
            color: 'text-emerald-600'
          },
          {
            label: 'Unused Specialties',
            value: unusedSpecialties,
            color: 'text-amber-600'
          }
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-navy/10 bg-white p-5 shadow-sm"
          >
            <p className="text-sm font-medium text-navy/50">
              {item.label}
            </p>
            <p className={`mt-2 text-3xl font-extrabold ${item.color}`}>
              {rows === null ? '–' : item.value}
            </p>
          </div>
        ))}
      </section>

      <section className="rounded-3xl border border-navy/10 bg-white p-5 shadow-sm sm:p-6">
        <h3 className="text-lg font-extrabold text-navy">
          Add a Specialty
        </h3>
        <p className="mt-1 text-sm text-navy/50">
          Add a new option to the platform's specialty directory.
        </p>

        <form onSubmit={add} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input
            required
            minLength={2}
            maxLength={60}
            className="input flex-1"
            placeholder="e.g. Cardiology"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <button
            disabled={processing || name.trim().length < 2}
            className="btn-primary whitespace-nowrap disabled:opacity-50"
          >
            {processing ? 'Please wait...' : '+ Add Specialty'}
          </button>
        </form>
      </section>

      <section className="rounded-3xl border border-navy/10 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-navy">
              Specialty Usage
            </h3>
            <p className="mt-1 text-sm text-navy/50">
              See how many doctors and clinics use each specialty.
            </p>
          </div>

          <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-flow-blue">
            {filteredRows?.length ?? 0} results
          </span>
        </div>

        <div className="mt-5">
          <Search value={search} onChange={setSearch} />
        </div>

        {rows === null ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        ) : !filteredRows.length ? (
          <Empty>
            {search
              ? 'No specialties match your search.'
              : 'No specialties have been added yet.'}
          </Empty>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead>
                <tr className="border-b border-navy/10 text-xs uppercase tracking-wide text-navy/45">
                  <th className="px-3 py-3">Specialty</th>
                  <th className="px-3 py-3">Doctors</th>
                  <th className="px-3 py-3">Clinics</th>
                  <th className="px-3 py-3">Usage</th>
                  <th className="px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredRows.map((s) => {
                  const doctorCount = Number(s.doctor_count || 0);
                  const clinicCount = Number(s.clinic_count || 0);
                  const inUse = doctorCount > 0;

                  return (
                    <tr key={s.id} className="border-b border-navy/5 hover:bg-slate-50/70">
                      <td className="px-3 py-4">
                        {editing === s.id ? (
                          <input
                            autoFocus
                            className="input w-56"
                            minLength={2}
                            maxLength={60}
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                saveEdit(s);
                              }
                              if (e.key === 'Escape') cancelEdit();
                            }}
                          />
                        ) : (
                          <>
                            <p className="font-bold text-navy">{s.name}</p>
                            <p className="mt-1 text-xs text-navy/40">
                              Specialty #{s.id}
                            </p>
                          </>
                        )}
                      </td>

                      <td className="px-3 py-4 font-semibold text-navy">
                        {doctorCount}
                      </td>

                      <td className="px-3 py-4 font-semibold text-navy">
                        {clinicCount}
                      </td>

                      <td className="px-3 py-4">
                        <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                          inUse
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}>
                          {inUse ? 'In use' : 'Unused'}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex justify-end gap-2">
                          {editing === s.id ? (
                            <>
                              <button
                                disabled={processing || editName.trim().length < 2}
                                onClick={() => saveEdit(s)}
                                className="rounded-lg bg-flow-blue px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
                              >
                                Save
                              </button>
                              <button
                                disabled={processing}
                                onClick={cancelEdit}
                                className="rounded-lg border border-navy/10 px-3 py-2 text-xs font-semibold text-navy/60"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                disabled={processing}
                                onClick={() => startEdit(s)}
                                className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-bold text-flow-blue hover:bg-blue-100 disabled:opacity-50"
                              >
                                Edit
                              </button>

                              <button
                                disabled={processing || inUse}
                                title={inUse ? 'This specialty is assigned to doctors' : 'Delete specialty'}
                                onClick={() => del(s)}
                                className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}



export default function AdminDashboard() {
  const location = useLocation();
  const [msg, setMsg] = useState('');

  const currentPath = location.pathname.replace(/\/+$/, '') || '/admin';
  const section = sections[currentPath] || sections['/admin'];

  const flash = (m) => {
    setMsg(m);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-flow-blue">
          FlowDesk Administration
        </p>
        <h1 className="text-3xl font-extrabold text-navy">
          {section.title}
        </h1>
        <p className="mt-1 text-sm text-navy/60">
          {section.description}
        </p>
      </div>

      <Flash msg={msg} />

      <div className="mt-5">
        {currentPath === '/admin' && <Overview />}

        {currentPath === '/admin/applications' && (
          <Clinics flash={flash} only="pending" />
        )}

        {currentPath === '/admin/clinics' && (
          <Clinics flash={flash} />
        )}

        {currentPath === '/admin/doctors' && (
          <Doctors flash={flash} />
        )}

        {currentPath === '/admin/patients' && (
          <Patients flash={flash} />
        )}

        {currentPath === '/admin/appointments' && <Appts />}

        {currentPath === '/admin/specialties' && (
          <Specialties flash={flash} />
        )}

        {!sections[currentPath] && (
          <Empty>Admin section not found.</Empty>
        )}
      </div>
    </div>
  );
}
