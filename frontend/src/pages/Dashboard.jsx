
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Clock3,
  CheckCircle2,
  XCircle,
  Activity,
  TrendingUp,
  ArrowUpRight,
  Search,
  RefreshCw,
  MapPin,
  Stethoscope,
  HeartPulse,
  LoaderCircle,
  CalendarCheck,
  History,
  X
} from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

const formatDate = (value) =>
  new Date(value).toLocaleString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit'
  });

const statusStyles = {
  pending: 'bg-amber-50 text-amber-700 border-amber-100',
  confirmed: 'bg-blue-50 text-blue-700 border-blue-100',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  cancelled: 'bg-red-50 text-red-700 border-red-100'
};

const statusColors = {
  pending: '#f59e0b',
  confirmed: '#3b82f6',
  completed: '#10b981',
  cancelled: '#ef4444'
};

const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) return 'Good Morning';
  if (hour >= 12 && hour < 17) return 'Good Afternoon';
  return 'Good Evening';
};

const getInitials = (name) => {
  return (name || 'Patient')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
};

const levenshteinDistance = (a, b) => {
  const dp = Array.from(
    { length: a.length + 1 },
    () => Array(b.length + 1).fill(0)
  );

  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }

  return dp[a.length][b.length];
};

const fuzzyMatch = (value, query) => {
  const text = (value || '').toLowerCase();
  const queryWords = query.toLowerCase().trim().split(/\s+/);
  const valueWords = text.split(/[\s,.-]+/);

  return queryWords.every((queryWord) =>
    text.includes(queryWord) ||
    valueWords.some((word) => {
      if (word.includes(queryWord)) return true;
      if (queryWord.length < 4) return false;

      return (
        levenshteinDistance(queryWord, word) <=
        (queryWord.length >= 8 ? 2 : 1)
      );
    })
  );
};

export default function Dashboard() {
  const { user } = useAuth();

  const patientInitials = (user?.fullName || user?.email || 'P')
  .split(' ')
  .map((part) => part[0])
  .join('')
  .slice(0, 2)
  .toUpperCase();
  const [list, setList] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [resched, setResched] = useState(null);
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [patient, setPatient] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [appointmentSearch, setAppointmentSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [reviewAppointment, setReviewAppointment] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const load = async () => {
  try {
    setRefreshing(true);
    setError('');

    const appointments = await api('/appointments/mine');
    setList(appointments || []);
  } catch (e) {
    setError(e.message || 'Unable to load your appointments.');
  } finally {
    setRefreshing(false);
  }
};

  useEffect(() => {
  load();

  api('/auth/me')
    .then((user) => setPatient(user))
    .catch(() => setPatient(null));
}, []);

  const now = new Date();

  const upcoming = useMemo(
    () =>
      (list || [])
        .filter(
          (a) =>
            new Date(a.starts_at) > now &&
            ['pending', 'confirmed'].includes(a.status)
        )
        .sort(
          (a, b) =>
            new Date(a.starts_at) - new Date(b.starts_at)
        ),
    [list]
  );

  const completed = useMemo(
    () => (list || []).filter((a) => a.status === 'completed'),
    [list]
  );

  const cancelled = useMemo(
    () => (list || []).filter((a) => a.status === 'cancelled'),
    [list]
  );

  const pending = useMemo(
    () => (list || []).filter((a) => a.status === 'pending'),
    [list]
  );

  const monthlyData = useMemo(() => {
    const current = new Date();

    return Array.from({ length: 6 }, (_, index) => {
      const month = new Date(
        current.getFullYear(),
        current.getMonth() - 5 + index,
        1
      );

      const count = (list || []).filter((a) => {
        const appointmentDate = new Date(a.starts_at);

        return (
          appointmentDate.getMonth() === month.getMonth() &&
          appointmentDate.getFullYear() === month.getFullYear()
        );
      }).length;

      return {
        label: month.toLocaleString('en-IN', { month: 'short' }),
        count
      };
    });
  }, [list]);

  const maxMonthlyCount = Math.max(
    ...monthlyData.map((item) => item.count),
    1
  );

  const statusData = [
    'confirmed',
    'pending',
    'completed',
    'cancelled'
  ].map((status) => ({
    status,
    count: (list || []).filter((a) => a.status === status).length
  }));

  const totalStatusCount = statusData.reduce(
    (sum, item) => sum + item.count,
    0
  );

  let currentPercentage = 0;

  const statusGradient = statusData
    .map((item) => {
      const percentage = totalStatusCount
        ? (item.count / totalStatusCount) * 100
        : 0;

      const start = currentPercentage;
      currentPercentage += percentage;

      return `${statusColors[item.status]} ${start}% ${currentPercentage}%`;
    })
    .join(', ');

  const nextAppointment = upcoming[0];

  const statCards = [
    {
      label: 'Total Appointments',
      value: list?.length ?? 0,
      description: 'Your complete booking history',
      icon: CalendarDays,
      color: 'text-blue-600',
      bg: 'bg-blue-50'
    },
    {
      label: 'Upcoming Visits',
      value: upcoming.length,
      description: 'Your scheduled visits ahead',
      icon: Clock3,
      color: 'text-violet-600',
      bg: 'bg-violet-50'
    },
    {
      label: 'Completed Visits',
      value: completed.length,
      description: 'Successfully completed',
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50'
    },
    {
      label: 'Cancelled',
      value: cancelled.length,
      description: 'Cancelled appointments',
      icon: XCircle,
      color: 'text-red-600',
      bg: 'bg-red-50'
    }
  ];

  const cancel = async (appointment) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) {
      return;
    }

    try {
      setActionLoading(true);
      await api(`/appointments/${appointment.id}/cancel`, {
        method: 'POST'
      });

      setMsg('Appointment cancelled successfully.');
      await load();
    } catch (e) {
      setMsg(e.message || 'Unable to cancel appointment.');
    } finally {
      setActionLoading(false);
    }
  };

  const openResched = (appointment) => {
    setResched(appointment);
    setDate('');
    setSlots([]);
    setMsg('');
  };

  const pickDate = async (value) => {
    setDate(value);
    setSlots([]);

    if (!value || !resched) return;

    try {
      setSlotsLoading(true);

      const availableSlots = await api(
        `/doctors/${resched.doctor_id}/slots?date=${value}`
      );

      setSlots(availableSlots || []);
    } catch (e) {
      setMsg(e.message || 'Unable to load available slots.');
    } finally {
      setSlotsLoading(false);
    }
  };

  const doResched = async (slotId) => {
    try {
      setActionLoading(true);

      await api(`/appointments/${resched.id}/reschedule`, {
        method: 'POST',
        body: { slotId }
      });

      setMsg('Appointment rescheduled successfully.');
      setResched(null);
      await load();
    } catch (e) {
      setMsg(e.message || 'Unable to reschedule appointment.');
    } finally {
      setActionLoading(false);
    }
  };
  
  const openReview = (appointment) => {
  setReviewAppointment(appointment);
  setReviewRating(5);
  setReviewComment('');
  setReviewError('');
};

const submitReview = async (e) => {
  e.preventDefault();

  if (!reviewAppointment) return;

  if (reviewComment.trim().length < 5) {
    setReviewError('Please write at least 5 characters.');
    return;
  }

  try {
    setReviewSubmitting(true);
    setReviewError('');

    await api(`/doctors/${reviewAppointment.doctor_id}/reviews`, {
      method: 'POST',
      body: {
        appointmentId: reviewAppointment.id,
        rating: Number(reviewRating),
        comment: reviewComment.trim()
      }
    });

    setReviewAppointment(null);
    setMsg('Your review has been submitted successfully!');
    await load();
  } catch (e) {
    setReviewError(e.message || 'Unable to submit your review.');
  } finally {
    setReviewSubmitting(false);
  }
};

  const filteredAppointments = (list || [])
  .filter((appointment) => {
    if (activeTab === 'upcoming' && !upcoming.includes(appointment)) {
      return false;
    }

    if (activeTab === 'completed' && appointment.status !== 'completed') {
      return false;
    }

    if (activeTab === 'cancelled' && appointment.status !== 'cancelled') {
      return false;
    }

    const appointmentDate = new Date(appointment.starts_at);

if (dateFrom) {
  const from = new Date(`${dateFrom}T00:00:00`);
  if (appointmentDate < from) return false;
}

if (dateTo) {
  const to = new Date(`${dateTo}T23:59:59.999`);
  if (appointmentDate > to) return false;
}

const search = appointmentSearch.trim().toLowerCase();

if (!search) return true;

return (
  (appointment.doctor || '').toLowerCase().includes(search) ||
  (appointment.clinic || '').toLowerCase().includes(search)
);
  })
  .sort(
    (a, b) => new Date(b.starts_at) - new Date(a.starts_at)
  );

  const AppointmentRow = ({ appointment }) => {
    const isUpcoming = upcoming.includes(appointment);

    return (
      <div className="group flex flex-col justify-between gap-4 rounded-2xl border border-slate-100 bg-white p-4 transition duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition group-hover:scale-105">
            <Stethoscope size={22} />
          </div>

          <div className="min-w-0">
            <p className="truncate font-bold text-navy">
              {appointment.doctor}
            </p>

            <p className="mt-1 flex items-center gap-1.5 text-xs text-navy/50">
              <MapPin size={13} />
              {appointment.clinic}
            </p>

            <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-navy/65">
              <CalendarDays size={13} />
              {formatDate(appointment.starts_at)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          <span
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${
              statusStyles[appointment.status] ||
              'bg-slate-50 text-slate-600 border-slate-100'
            }`}
          >
            {appointment.status}
          </span>

          {isUpcoming &&
            ['pending', 'confirmed'].includes(appointment.status) && (
              <>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => openResched(appointment)}
                  className="rounded-xl border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 disabled:opacity-50"
                >
                  Reschedule
                </button>

                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => cancel(appointment)}
                  className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                >
                  Cancel
                </button>
              </>
            )}
            {appointment.status === 'completed' && (
  appointment.review_id ? (
    <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2">
      <p className="text-xs font-bold text-emerald-700">
        Your review · {'★'.repeat(Number(appointment.review_rating || 0))}
      </p>
      <p className="mt-1 max-w-xs text-xs text-emerald-800">
        {appointment.review_comment}
      </p>
    </div>
  ) : (
    <button
      type="button"
      onClick={() => openReview(appointment)}
      className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700 transition hover:bg-amber-100"
    >
      ★ Write a Review
    </button>
  )
)}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-transparent">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        
{/* Welcome section */}
<section className="relative overflow-hidden rounded-3xl border border-sky-100 bg-white p-7 shadow-sm sm:p-9">
  <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-100/70 blur-3xl" />
  <div className="pointer-events-none absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-violet-100/60 blur-3xl" />

  <div className="relative flex flex-wrap items-center justify-between gap-6">
    <div className="flex min-w-0 items-center gap-4 sm:gap-5">
      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-xl font-extrabold text-white shadow-lg shadow-blue-600/20 sm:h-20 sm:w-20 sm:text-2xl">
        {getInitials(patient?.fullName)}
      </div>

      <div className="min-w-0">
        <p className="text-sm font-bold text-flow-blue">
          {getGreeting()}!
        </p>

        <h1 className="mt-1 break-words text-2xl font-extrabold text-navy sm:text-4xl">
          Welcome, {patient?.fullName || 'Patient'}!
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-navy/55 sm:text-base">
          Your personal health space is ready. Track appointments, manage
          visits and stay connected with your healthcare journey.
        </p>
      </div>
    </div>

    <Link
      to="/search"
      className="group inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition duration-300 hover:-translate-y-1 hover:bg-blue-700 hover:shadow-xl"
    >
      <Search size={18} />
      Find a Doctor
      <ArrowUpRight
        size={17}
        className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </Link>
    <Link
  to="/patient/profile"
  title="View My Profile"
  aria-label="View My Profile"
  className="group flex items-center gap-3 rounded-2xl border border-blue-100 bg-white/80 px-3 py-2.5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-md"
>
  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-extrabold text-white shadow-md transition group-hover:scale-105">
    {patientInitials}
  </span>
  <span className="text-left">
    <span className="block text-xs text-navy/50">Your account</span>
    <span className="block text-sm font-bold text-navy">My Profile</span>
  </span>
</Link>
  </div>
</section>


        {msg && (
          <div
            role="status"
            className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-sky-100 bg-sky-50 p-4 text-sm text-sky-800"
          >
            {msg}
            <button
              type="button"
              onClick={() => setMsg('')}
              className="rounded-full p-1 hover:bg-sky-100"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {error && (
          <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button
              type="button"
              onClick={load}
              className="font-bold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading skeleton */}
        {list === null && !error && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-36 animate-pulse rounded-2xl bg-white/70"
              />
            ))}
          </div>
        )}

        {list !== null && !error && (
          <>
            {/* Statistics */}
            <section className="mt-8">
              <div className="mb-4">
                <h2 className="text-xl font-extrabold text-navy">
                  Your Overview
                </h2>
                <p className="mt-1 text-sm text-navy/50">
                  A snapshot of your healthcare activity.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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

                        <div className={`rounded-xl p-3 ${card.bg} ${card.color} transition duration-300 group-hover:scale-110`}>
                          <Icon size={21} />
                        </div>
                      </div>

                      <p className="mt-4 text-3xl font-extrabold text-navy">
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

            {/* Next appointment highlight */}
            <section className="mt-8">
              {nextAppointment ? (
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 p-6 text-white shadow-lg shadow-blue-600/10 sm:p-8">
                  <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

                  <div className="relative flex flex-wrap items-center justify-between gap-5">
                    <div>
                      <div className="flex items-center gap-2 text-sm font-semibold text-blue-100">
                        <CalendarCheck size={18} />
                        Your Next Appointment
                      </div>

                      <h2 className="mt-3 text-2xl font-extrabold">
                        {nextAppointment.doctor}
                      </h2>

                      <p className="mt-2 text-sm text-blue-100">
                        {nextAppointment.clinic}
                      </p>

                      <p className="mt-4 flex items-center gap-2 text-sm font-semibold">
                        <Clock3 size={17} />
                        {formatDate(nextAppointment.starts_at)}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-white/20 bg-white/10 px-5 py-4 backdrop-blur-sm">
                      <p className="text-xs font-semibold uppercase tracking-wider text-blue-100">
                        Appointment status
                      </p>
                      <p className="mt-2 text-xl font-extrabold capitalize">
                        {nextAppointment.status}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-between gap-5 rounded-3xl border border-dashed border-blue-200 bg-blue-50/60 p-7 text-center sm:flex-row sm:text-left">
                  <div className="flex flex-col items-center gap-3 sm:flex-row">
                    <div className="rounded-2xl bg-white p-4 text-blue-600 shadow-sm">
                      <HeartPulse size={28} />
                    </div>
                    <div>
                      <h2 className="font-extrabold text-navy">
                        No upcoming appointments
                      </h2>
                      <p className="mt-1 text-sm text-navy/55">
                        Ready to schedule your next visit?
                      </p>
                    </div>
                  </div>

                  <Link
                    to="/search"
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                  >
                    Explore Doctors
                    <ArrowUpRight size={17} />
                  </Link>
                </div>
              )}
            </section>

            {/* Charts */}
            <section className="mt-9 grid gap-5 lg:grid-cols-5">

              {/* Monthly activity */}
              <div className="rounded-3xl border border-navy/10 bg-white p-6 shadow-sm lg:col-span-3 sm:p-7">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-navy">
                      Appointment Activity
                    </h2>
                    <p className="mt-1 text-sm text-navy/50">
                      Your bookings over the last six months.
                    </p>
                  </div>

                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <TrendingUp size={21} />
                  </div>
                </div>

                <div className="mt-8 flex h-52 items-end gap-3 sm:gap-5">
                  {monthlyData.map((month) => (
                    <div
                      key={month.label}
                      className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                    >
                      <span className="mb-2 text-xs font-bold text-navy/65">
                        {month.count}
                      </span>

                      <div className="flex h-40 w-full items-end overflow-hidden rounded-t-xl bg-slate-50">
                        <div
                          className="w-full rounded-t-xl bg-gradient-to-t from-blue-600 to-sky-400 transition-all duration-700 hover:from-blue-700 hover:to-sky-500"
                          style={{
                            height: `${month.count ? Math.max((month.count / maxMonthlyCount) * 100, 5) : 0}%`
                          }}
                        />
                      </div>

                      <span className="mt-3 text-xs font-semibold text-navy/50">
                        {month.label}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex items-center gap-2 text-xs text-navy/45">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                  Total appointments by appointment date
                </div>
              </div>

              {/* Status distribution */}
              <div className="rounded-3xl border border-navy/10 bg-white p-6 shadow-sm lg:col-span-2 sm:p-7">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-navy">
                      Appointment Status
                    </h2>
                    <p className="mt-1 text-sm text-navy/50">
                      Your booking distribution.
                    </p>
                  </div>

                  <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                    <Activity size={21} />
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-center gap-7">
                  <div
                    className="relative flex h-40 w-40 shrink-0 items-center justify-center rounded-full"
                    style={{
                      background: totalStatusCount
                        ? `conic-gradient(${statusGradient})`
                        : '#e2e8f0'
                    }}
                  >
                    <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white shadow-inner">
                      <span className="text-3xl font-extrabold text-navy">
                        {totalStatusCount}
                      </span>
                      <span className="text-xs text-navy/45">
                        Total bookings
                      </span>
                    </div>
                  </div>

                  <div className="min-w-0 flex-1 space-y-3">
                    {statusData.map((item) => (
                      <div
                        key={item.status}
                        className="flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{
                              backgroundColor: statusColors[item.status]
                            }}
                          />
                          <span className="text-sm capitalize text-navy/65">
                            {item.status}
                          </span>
                        </div>

                        <span className="text-sm font-bold text-navy">
                          {item.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Appointment history */}
            <section className="mt-9 rounded-3xl border border-navy/10 bg-white p-6 shadow-sm sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-navy">
                    My Appointments
                  </h2>
                  <p className="mt-1 text-sm text-navy/50">
                    Manage and review your appointment history.
                  </p>
                </div>

                <button
  type="button"
  onClick={load}
  disabled={refreshing}
  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-navy/70 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
>
  <RefreshCw
    size={16}
    className={refreshing ? 'animate-spin' : ''}
  />
  {refreshing ? 'Refreshing...' : 'Refresh'}
</button>
              </div>
              
              <div className="mt-6">
  <div className="relative">
    <Search
      size={19}
      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
    />

    <input
      type="text"
      value={appointmentSearch}
      onChange={(e) => setAppointmentSearch(e.target.value)}
      placeholder="Search by doctor or clinic name..."
      className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-12 text-sm text-navy outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
    />

    {appointmentSearch && (
      <button
        type="button"
        onClick={() => setAppointmentSearch('')}
        aria-label="Clear appointment search"
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
      >
        <X size={17} />
      </button>
    )}
  </div>

  {appointmentSearch.trim() && (
    <p className="mt-2 text-xs font-medium text-navy/50">
      {filteredAppointments.length} matching appointment
      {filteredAppointments.length !== 1 ? 's' : ''} found
    </p>
  )}
</div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
  <div>
    <label className="mb-2 block text-xs font-semibold text-navy/60">
      From date
    </label>
    <input
      type="date"
      value={dateFrom}
      max={dateTo || undefined}
      onChange={(e) => setDateFrom(e.target.value)}
      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-navy outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
    />
  </div>

  <div>
    <label className="mb-2 block text-xs font-semibold text-navy/60">
      To date
    </label>
    <input
      type="date"
      value={dateTo}
      min={dateFrom || undefined}
      onChange={(e) => setDateTo(e.target.value)}
      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-navy outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
    />
  </div>
</div>

{(appointmentSearch || dateFrom || dateTo) && (
  <div className="mt-3 flex justify-end">
    <button
      type="button"
      onClick={() => {
        setAppointmentSearch('');
        setDateFrom('');
        setDateTo('');
      }}
      className="rounded-xl px-4 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
    >
      Clear all filters
    </button>
  </div>
)}
              <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-100 pb-4">
                {[
                  ['all', 'All', list.length],
                  ['upcoming', 'Upcoming', upcoming.length],
                  ['completed', 'Completed', completed.length],
                  ['cancelled', 'Cancelled', cancelled.length]
                ].map(([value, label, count]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setActiveTab(value)}
                    className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                      activeTab === value
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/15'
                        : 'bg-slate-50 text-navy/60 hover:bg-blue-50 hover:text-blue-700'
                    }`}
                  >
                    {label}
                    <span className="ml-2 opacity-70">{count}</span>
                  </button>
                ))}
              </div>

              {filteredAppointments.length > 0 ? (
                <div className="mt-5 space-y-3">
                  {filteredAppointments.map((appointment) => (
                    <AppointmentRow
                      key={appointment.id}
                      appointment={appointment}
                    />
                  ))}
                </div>
              ) : (
                <div className="mt-5 rounded-2xl bg-slate-50 px-5 py-12 text-center">
                  <History
                    className="mx-auto text-slate-300"
                    size={34}
                  />
                  <p className="mt-3 font-bold text-navy">
                    {activeTab === 'all'
                      ? 'No appointments yet'
                      : `No ${activeTab} appointments`}
                  </p>
                  <p className="mt-1 text-sm text-navy/45">
                    {activeTab === 'all'
                      ? 'Your bookings will appear here once you schedule a visit.'
                      : 'Appointments matching this category will appear here.'}
                  </p>

                  {activeTab === 'all' && (
                    <Link
                      to="/search"
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                    >
                      <Search size={17} />
                      Find a Doctor
                    </Link>
                  )}
                </div>
              )}
            </section>
          </>
        )}

        {/* Review modal */}
{reviewAppointment && (
  <div
    className="fixed inset-0 z-[2100] flex items-center justify-center bg-navy/50 p-4 backdrop-blur-sm"
    onClick={() => !reviewSubmitting && setReviewAppointment(null)}
  >
    <div
      className="w-full max-w-md overflow-hidden rounded-3xl border border-white/60 bg-white shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between border-b border-slate-100 p-5">
        <div>
          <h2 className="text-lg font-extrabold text-navy">
            Review Your Doctor
          </h2>
          <p className="mt-1 text-sm text-navy/50">
            {reviewAppointment.doctor}
          </p>
        </div>

        <button
          type="button"
          disabled={reviewSubmitting}
          onClick={() => setReviewAppointment(null)}
          className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100"
        >
          <X size={19} />
        </button>
      </div>

      <form onSubmit={submitReview} className="space-y-5 p-5">
        <div>
          <label className="block text-sm font-bold text-navy">
            Your rating
          </label>

          <div className="mt-3 flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setReviewRating(star)}
                className={`text-3xl transition hover:scale-110 ${
                  star <= reviewRating
                    ? 'text-amber-400'
                    : 'text-slate-200'
                }`}
              >
                ★
              </button>
            ))}
          </div>

          <p className="mt-1 text-xs text-navy/45">
            {reviewRating} out of 5 stars
          </p>
        </div>

        <div>
          <label className="block text-sm font-bold text-navy">
            Share your experience
          </label>

          <textarea
            required
            minLength={5}
            maxLength={1000}
            rows={4}
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
            placeholder="How was your experience with the doctor?"
            className="mt-2 w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-navy outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
          />

          <p className="mt-1 text-right text-xs text-navy/40">
            {reviewComment.length}/1000
          </p>
        </div>

        {reviewError && (
          <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
            {reviewError}
          </p>
        )}

        <button
          type="submit"
          disabled={reviewSubmitting || reviewComment.trim().length < 5}
          className="w-full rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
        </button>
      </form>
    </div>
  </div>
)}

        {/* Reschedule modal */}
        {resched && (
          <div
            className="fixed inset-0 z-[2000] flex items-center justify-center bg-navy/50 p-4 backdrop-blur-sm"
            onClick={() => !actionLoading && setResched(null)}
          >
            <div
              className="w-full max-w-md overflow-hidden rounded-3xl border border-white/60 bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-100 p-5">
                <div>
                  <h2 className="text-lg font-extrabold text-navy">
                    Reschedule Appointment
                  </h2>
                  <p className="mt-1 text-sm text-navy/50">
                    With {resched.doctor}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => setResched(null)}
                  className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="p-5">
                <label className="text-sm font-semibold text-navy">
                  Select a new date
                </label>

                <input
                  type="date"
                  className="input mt-2"
                  value={date}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => pickDate(e.target.value)}
                />

                <div className="mt-5">
                  <p className="text-sm font-semibold text-navy">
                    Available time slots
                  </p>

                  {slotsLoading ? (
                    <div className="flex items-center justify-center gap-2 py-8 text-sm text-navy/50">
                      <LoaderCircle className="animate-spin" size={19} />
                      Finding available slots...
                    </div>
                  ) : slots.length > 0 ? (
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {slots.map((slot) => (
                        <button
                          key={slot.id}
                          type="button"
                          disabled={actionLoading}
                          onClick={() => doResched(slot.id)}
                          className="rounded-xl border border-blue-100 bg-blue-50 py-3 text-sm font-semibold text-blue-700 transition hover:border-blue-400 hover:bg-blue-600 hover:text-white disabled:opacity-50"
                        >
                          {new Date(slot.starts_at).toLocaleTimeString(
                            'en-IN',
                            {
                              hour: '2-digit',
                              minute: '2-digit'
                            }
                          )}
                        </button>
                      ))}
                    </div>
                  ) : date ? (
                    <div className="mt-3 rounded-xl bg-slate-50 p-5 text-center text-sm text-navy/50">
                      No available slots on this date. Try another day.
                    </div>
                  ) : (
                    <div className="mt-3 rounded-xl bg-slate-50 p-5 text-center text-sm text-navy/50">
                      Select a date to view available time slots.
                    </div>
                  )}
                </div>

                {actionLoading && (
                  <div className="mt-4 flex items-center justify-center gap-2 text-sm text-blue-600">
                    <LoaderCircle className="animate-spin" size={17} />
                    Updating appointment...
                  </div>
                )}

                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => setResched(null)}
                  className="mt-5 w-full rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
