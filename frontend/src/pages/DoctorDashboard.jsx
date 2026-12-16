
import { useEffect, useState } from 'react';
import {
  CalendarDays,
  Clock3,
  CheckCircle2,
  Users,
  Wallet,
  TrendingUp,
  Activity,
  ArrowUpRight
} from 'lucide-react';
import { api } from '../api.js';

const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) return 'Good Morning';
  if (hour >= 12 && hour < 17) return 'Good Afternoon';
  return 'Good Evening';
};

const formatDate = (value) =>
  new Date(value).toLocaleString([], {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit'
  });

const calculateAge = (dateOfBirth) => {
  if (!dateOfBirth) return null;

  const birthDate = new Date(
    `${String(dateOfBirth).slice(0, 10)}T00:00:00`
  );

  if (Number.isNaN(birthDate.getTime()) || birthDate > new Date()) {
    return null;
  }

  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();

  const monthDifference = today.getMonth() - birthDate.getMonth();

  if (
    monthDifference < 0 ||
    (monthDifference === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age;
};

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(value || 0);

const statusColors = {
  pending: '#f59e0b',
  confirmed: '#3b82f6',
  completed: '#10b981',
  cancelled: '#ef4444'
};

export default function DoctorDashboard() {
  const [doctor, setDoctor] = useState(null);
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      try {
        const [profile, dashboard, appointmentList] = await Promise.all([
          api('/doctor/me'),
          api('/doctor/dashboard'),
          api('/doctor/appointments')
        ]);

        if (!active) return;

        setDoctor(profile);
        setStats(dashboard);
        setAppointments(appointmentList || []);
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load dashboard.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  const statCards = [
    {
      label: "Today's Appointments",
      value: stats?.today ?? 0,
      description: 'Scheduled for today',
      icon: CalendarDays,
      color: 'text-blue-600',
      bg: 'bg-blue-50'
    },
    {
      label: 'Upcoming',
      value: stats?.upcoming ?? 0,
      description: 'Appointments ahead',
      icon: Clock3,
      color: 'text-violet-600',
      bg: 'bg-violet-50'
    },
    {
      label: 'Pending Requests',
      value: stats?.pending ?? 0,
      description: 'Awaiting confirmation',
      icon: Users,
      color: 'text-amber-600',
      bg: 'bg-amber-50'
    },
    {
      label: 'Completed',
      value: stats?.completed ?? 0,
      description: 'Successfully completed',
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50'
    }
  ];

  const monthlyData = (() => {
    const now = new Date();

    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - 5 + index,
        1
      );

      const count = appointments.filter((appointment) => {
        const appointmentDate = new Date(appointment.starts_at);

        return (
          appointmentDate.getMonth() === date.getMonth() &&
          appointmentDate.getFullYear() === date.getFullYear()
        );
      }).length;

      return {
        label: date.toLocaleString('en-IN', { month: 'short' }),
        count
      };
    });
  })();

  const maxMonthlyCount = Math.max(
    ...monthlyData.map((item) => item.count),
    1
  );

  const statusData = ['pending', 'confirmed', 'completed', 'cancelled'].map(
    (status) => ({
      status,
      count: appointments.filter(
        (appointment) => appointment.status === status
      ).length
    })
  );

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

  const upcomingAppointments = appointments
    .filter(
      (appointment) =>
        ['pending', 'confirmed'].includes(appointment.status) &&
        new Date(appointment.starts_at) > new Date()
    )
    .sort(
      (a, b) =>
        new Date(a.starts_at) - new Date(b.starts_at)
    )
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-transparent">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* Welcome section */}
        <section className="relative overflow-hidden rounded-3xl border border-sky-100 bg-white p-7 shadow-sm sm:p-9">
          <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-blue-100/60 blur-3xl" />

          <div className="relative flex flex-wrap items-center justify-between gap-5">
            <div>
              <p className="text-sm font-semibold text-flow-blue">
                {getGreeting()},
              </p>

              <h1 className="mt-1 text-3xl font-extrabold text-navy sm:text-4xl">
                {doctor?.fullName || 'Doctor'}
              </h1>

              <p className="mt-2 text-sm text-navy/60">
                Welcome to your FlowDesk workspace.
              </p>

              {doctor?.clinic?.name && (
                <p className="mt-3 text-sm font-medium text-navy/70">
                  {doctor.clinic.name}
                  {doctor.clinic.city ? ` · ${doctor.clinic.city}` : ''}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-blue-100 bg-blue-50/80 px-5 py-4">
              <div className="flex items-center gap-2 text-blue-600">
                <Activity size={17} />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Doctor workspace
                </span>
              </div>
              <p className="mt-2 text-lg font-extrabold text-navy">
                Overview
              </p>
            </div>
          </div>
        </section>

        {loading && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-36 animate-pulse rounded-2xl bg-white/70"
              />
            ))}
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Statistics */}
            <section className="mt-8">
              <div className="mb-4">
                <h2 className="text-xl font-extrabold text-navy">
                  Your Overview
                </h2>
                <p className="mt-1 text-sm text-navy/55">
                  A snapshot of your practice activity.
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

                        <div className={`rounded-xl p-3 ${card.bg} ${card.color} transition group-hover:scale-110`}>
                          <Icon size={20} />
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

            {/* Charts */}
            <section className="mt-9 grid gap-5 lg:grid-cols-5">

              {/* Monthly appointments chart */}
              <div className="rounded-3xl border border-navy/10 bg-white p-6 shadow-sm lg:col-span-3 sm:p-7">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-navy">
                      Appointment Activity
                    </h2>
                    <p className="mt-1 text-sm text-navy/50">
                      Appointment bookings over the last 6 months.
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
                            height: `${Math.max(
                              month.count
                                ? (month.count / maxMonthlyCount) * 100
                                : 0,
                              month.count ? 5 : 0
                            )}%`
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
                      Distribution across all bookings.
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

            {/* Revenue and completed appointments */}
            <section className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="group rounded-3xl border border-navy/10 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-navy/55">
                      Consultation Revenue
                    </p>
                    <p className="mt-3 text-3xl font-extrabold text-navy">
                      {formatCurrency(stats?.revenue)}
                    </p>
                    <p className="mt-2 text-xs text-navy/45">
                      Based on completed appointments
                    </p>
                  </div>

                  <div className="rounded-2xl bg-emerald-50 p-4 text-emerald-600 transition group-hover:scale-110">
                    <Wallet size={25} />
                  </div>
                </div>
              </div>

              <div className="group rounded-3xl border border-navy/10 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-navy/55">
                      Total Appointments
                    </p>
                    <p className="mt-3 text-3xl font-extrabold text-navy">
                      {stats?.total ?? appointments.length}
                    </p>
                    <p className="mt-2 text-xs text-navy/45">
                      All-time appointments received
                    </p>
                  </div>

                  <div className="rounded-2xl bg-blue-50 p-4 text-blue-600 transition group-hover:scale-110">
                    <CalendarDays size={25} />
                  </div>
                </div>
              </div>
            </section>

            {/* Upcoming appointments */}
            <section className="mt-9 rounded-3xl border border-navy/10 bg-white p-6 shadow-sm sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-navy">
                    Upcoming Appointments
                  </h2>
                  <p className="mt-1 text-sm text-navy/50">
                    Your next scheduled patient visits.
                  </p>
                </div>

                <div className="rounded-xl bg-sky-50 p-3 text-flow-blue">
                  <ArrowUpRight size={20} />
                </div>
              </div>

              {upcomingAppointments.length > 0 ? (
                <div className="mt-6 divide-y divide-slate-100">
                  {upcomingAppointments.map((appointment) => {
                    const age = calculateAge(appointment.patient_date_of_birth);

                    const healthDetails = [
                      ['Age', age !== null ? `${age} years` : null],
                      ['Gender', appointment.patient_gender],
                      ['Blood group', appointment.patient_blood_group],
                      [
                        'Height',
                        appointment.patient_height_cm
                          ? `${appointment.patient_height_cm} cm`
                          : null
                      ],
                      [
                        'Weight',
                        appointment.patient_weight_kg
                          ? `${appointment.patient_weight_kg} kg`
                          : null
                      ],
                      ['Allergies', appointment.patient_allergies],
                      ['Medical conditions', appointment.patient_medical_conditions],
                      ['Current medications', appointment.patient_current_medications]
                    ];

                    const hasHealthDetails = healthDetails.some(
                      ([, value]) => value !== null && value !== undefined && value !== ''
                    );

                    return (
                      <div
                        key={appointment.id}
                        className="rounded-2xl border border-navy/10 p-4 mb-3 last:mb-0"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-600">
                              {appointment.patient_name?.charAt(0)?.toUpperCase() || 'P'}
                            </div>

                            <div className="min-w-0">
                              <p className="truncate font-bold text-navy">
                                {appointment.patient_name}
                              </p>
                              <p className="mt-1 text-xs text-navy/50">
                                {formatDate(appointment.starts_at)}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                              appointment.status === 'confirmed'
                                ? 'bg-blue-50 text-blue-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {appointment.status}
                          </span>
                        </div>

                        <details className="mt-4 border-t border-navy/10 pt-3">
                          <summary className="cursor-pointer text-sm font-semibold text-flow-blue">
                            View patient health details
                          </summary>

                          {hasHealthDetails ? (
                            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                              {healthDetails.map(([label, value]) => (
                                <div
                                  key={label}
                                  className="rounded-xl bg-slate-50 p-3"
                                >
                                  <p className="text-xs font-medium text-navy/50">
                                    {label}
                                  </p>
                                  <p className="mt-1 break-words text-sm font-semibold text-navy">
                                    {value || 'Not provided'}
                                  </p>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="mt-3 rounded-xl bg-slate-50 p-4 text-sm text-navy/50">
                              This patient has not provided any health information yet.
                            </p>
                          )}
                        </details>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-6 rounded-2xl bg-slate-50 px-5 py-10 text-center">
                  <CalendarDays className="mx-auto text-slate-300" size={30} />
                  <p className="mt-3 font-semibold text-navy">
                    No upcoming appointments
                  </p>
                  <p className="mt-1 text-sm text-navy/45">
                    New bookings will appear here.
                  </p>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
