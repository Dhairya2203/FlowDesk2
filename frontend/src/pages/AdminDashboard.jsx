
import {
  Building2,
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
  Stat,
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

      {/* Platform welcome */}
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

      {/* Main statistics */}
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

      {/* Clinic and appointment summaries */}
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

      {/* Booking activity */}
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

      {/* Quick actions */}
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
                    <p className="font-bold text-navy">
                      {item.title}
                    </p>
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
  const [rows, load] = useList(
    `/admin/clinics?q=${encodeURIComponent(q)}${only ? '&status=' + only : ''}`
  );

  const [view, setView] = useState(null);
  const [reason, setReason] = useState('');

  const open = async (id) => {
    try {
      setReason('');
      setView(await api(`/admin/clinics/${id}`));
    } catch (e) {
      flash(e.message);
    }
  };

  const act = async (path, body, ok) => {
    try {
      await api(path, { method: 'POST', body });
      flash(ok);
      setView(null);
      load();
    } catch (e) {
      flash(e.message);
    }
  };

  return (
    <div>
      <Search value={q} onChange={setQ} />

      <Table
        head={['Clinic', 'City', 'Doctors', 'Status', 'Account', '']}
        empty={only ? 'No applications waiting.' : 'No clinics found.'}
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

      {view && (
        <Modal title={view.name} onClose={() => setView(null)}>
          <div className="space-y-2 text-sm">
            <p>
              <b>Status:</b> <Badge s={view.status} />
            </p>

            {view.rejection_reason && (
              <p>
                <b>Last rejection:</b> {view.rejection_reason}
              </p>
            )}

            <p>
              {view.category} · {view.address}, {view.city}, {view.state}{' '}
              {view.pincode}
            </p>

            <p>
              {view.phone} · {view.email} · Owner login: {view.owner_email}
            </p>

            <p>{view.description}</p>

            <p>
              <b>Facilities:</b> {view.facilities.join(', ') || '–'}
            </p>

            <p>
              <b>Coordinates:</b> {view.lat}, {view.lng}
            </p>

            <div className="flex gap-2">
              {(view.photos || []).map((p, i) => (
                <img
                  key={i}
                  src={p}
                  alt=""
                  className="h-16 w-16 rounded-xl object-cover"
                />
              ))}
            </div>

            {view.documents.map((d, i) => (
              <p key={i}>
                <b>Licence:</b> {d.licence_no}{' '}
                {d.file_data ? (
                  <a
                    className="font-semibold text-flow-blue"
                    href={d.file_data}
                    download={`licence-${view.id}`}
                  >
                    Download document
                  </a>
                ) : (
                  '(no document uploaded)'
                )}
              </p>
            ))}

            {view.status !== 'approved' && (
              <button
                className="btn-primary w-full"
                onClick={() =>
                  act(
                    `/admin/clinics/${view.id}/approve`,
                    undefined,
                    'Clinic approved and now public.'
                  )
                }
              >
                Approve
              </button>
            )}

            {view.status !== 'rejected' && (
              <div className="space-y-2 border-t border-navy/10 pt-3">
                <textarea
                  className="input"
                  rows={2}
                  placeholder="Reason for rejection (shown to the clinic)"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />

                <button
                  className="btn-ghost w-full"
                  disabled={reason.trim().length < 3}
                  onClick={() =>
                    act(
                      `/admin/clinics/${view.id}/reject`,
                      { reason },
                      'Clinic rejected.'
                    )
                  }
                >
                  Reject with reason
                </button>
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
  const [rows, load] = useList(
    `/admin/doctors?q=${encodeURIComponent(q)}`
  );

  const verify = async (d) => {
    try {
      await api(`/admin/doctors/${d.id}/verify`, {
        method: 'POST',
        body: { verified: !d.verified }
      });
      load();
    } catch (e) {
      flash(e.message);
    }
  };

  const del = async (d) => {
    if (!confirm(`Remove ${d.full_name} from the platform?`)) return;

    try {
      await api(`/admin/doctors/${d.id}`, { method: 'DELETE' });
      flash('Doctor removed.');
      load();
    } catch (e) {
      flash(e.message);
    }
  };

  return (
    <div>
      <Search value={q} onChange={setQ} />

      <Table
        head={['Doctor', 'Clinic', 'Specialties', 'Verified', '']}
        empty="No doctors found."
        rows={rows?.map((d) => (
          <tr key={d.id} className="border-t border-navy/10">
            <td className="p-2 font-semibold">{d.full_name}</td>
            <td>{d.clinic}</td>
            <td>{d.specialties.join(', ')}</td>
            <td>{d.verified ? 'Yes' : 'No'}</td>
            <td className="space-x-1 whitespace-nowrap">
              <button
                className="btn-ghost !px-3 !py-1"
                onClick={() => verify(d)}
              >
                {d.verified ? 'Unverify' : 'Verify'}
              </button>

              <button
                className="btn-ghost !px-3 !py-1"
                onClick={() => del(d)}
              >
                Remove
              </button>
            </td>
          </tr>
        ))}
      />
    </div>
  );
}

function Patients({ flash }) {
  const [q, setQ] = useState('');
  const [rows, load] = useList(
    `/admin/patients?q=${encodeURIComponent(q)}`
  );

  const toggle = async (p) => {
    try {
      await api(`/admin/patients/${p.id}`, {
        method: 'PATCH',
        body: {
          status: p.status === 'active' ? 'suspended' : 'active'
        }
      });

      flash('Account updated.');
      load();
    } catch (e) {
      flash(e.message);
    }
  };

  return (
    <div>
      <Search value={q} onChange={setQ} />

      <Table
        head={['Name', 'Email', 'Joined', 'Status', '']}
        empty="No patients found."
        rows={rows?.map((p) => (
          <tr key={p.id} className="border-t border-navy/10">
            <td className="p-2 font-semibold">{p.full_name}</td>
            <td>{p.email}</td>
            <td>{when(p.created_at)}</td>
            <td><Badge s={p.status} /></td>
            <td>
              <button
                className="btn-ghost !px-3 !py-1"
                onClick={() => toggle(p)}
              >
                {p.status === 'active' ? 'Suspend' : 'Reactivate'}
              </button>
            </td>
          </tr>
        ))}
      />
    </div>
  );
}

function Appts() {
  const [d, setD] = useState('');
  const [c, setC] = useState('');

  const [clinics] = useList('/admin/clinics');

  const [rows] = useList(
    `/admin/appointments?${new URLSearchParams({
      ...(d && { date: d }),
      ...(c && { clinicId: c })
    })}`
  );

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        <select
          className="input w-auto"
          value={c}
          onChange={(e) => setC(e.target.value)}
        >
          <option value="">All clinics</option>
          {clinics?.map((x) => (
            <option key={x.id} value={x.id}>{x.name}</option>
          ))}
        </select>

        <input
          type="date"
          className="input w-auto"
          value={d}
          onChange={(e) => setD(e.target.value)}
          aria-label="Date"
        />
      </div>

      <Table
        head={['When', 'Clinic', 'Doctor', 'Patient', 'Status']}
        empty="No appointments match."
        rows={rows?.map((a) => (
          <tr key={a.id} className="border-t border-navy/10">
            <td className="p-2">{when(a.starts_at)}</td>
            <td>{a.clinic}</td>
            <td>{a.doctor}</td>
            <td>{a.patient_name}</td>
            <td><Badge s={a.status} /></td>
          </tr>
        ))}
      />
    </div>
  );
}

function Specialties({ flash }) {
  const [rows, load] = useList('/doctors/specialties');
  const [n, setN] = useState('');

  const add = async (e) => {
    e.preventDefault();

    try {
      await api('/admin/specialties', {
        method: 'POST',
        body: { name: n }
      });

      setN('');
      flash('Specialty added.');
      load();
    } catch (x) {
      flash(x.message);
    }
  };

  const rename = async (s) => {
    const name = prompt('New name', s.name);

    if (name && name !== s.name) {
      try {
        await api(`/admin/specialties/${s.id}`, {
          method: 'PUT',
          body: { name }
        });
        load();
      } catch (x) {
        flash(x.message);
      }
    }
  };

  const del = async (s) => {
    if (!confirm(`Delete ${s.name}? Doctors lose this tag.`)) return;

    try {
      await api(`/admin/specialties/${s.id}`, {
        method: 'DELETE'
      });
      load();
    } catch (x) {
      flash(x.message);
    }
  };

  return (
    <div>
      <form onSubmit={add} className="mb-3 flex gap-2">
        <input
          required
          className="input max-w-xs"
          placeholder="New specialty"
          value={n}
          onChange={(e) => setN(e.target.value)}
        />
        <button className="btn-primary">Add</button>
      </form>

      <div className="flex flex-wrap gap-2">
        {rows?.map((s) => (
          <span
            key={s.id}
            className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-sm"
          >
            {s.name}
            <button
              onClick={() => rename(s)}
              className="text-flow-blue"
            >
              Edit
            </button>
            <button
              onClick={() => del(s)}
              className="text-red-600"
            >
              Delete
            </button>
          </span>
        ))}
      </div>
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
