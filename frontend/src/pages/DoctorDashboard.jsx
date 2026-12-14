
import { useEffect, useState } from 'react';
import { api } from '../api.js';

const getGreeting = (date) => {
  const hour = date.getHours();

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

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(value || 0);

export default function DoctorDashboard() {
  const [doctor, setDoctor] = useState(null);
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      try {
        const [profile, dashboard, appointmentList] =
          await Promise.all([
            api('/doctor/me'),
            api('/doctor/dashboard'),
            api('/doctor/appointments')
          ]);

        if (!active) return;

        setDoctor(profile);
        setStats(dashboard);
        setAppointments(appointmentList || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load dashboard.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  const upcomingAppointments = appointments
    .filter(
      (appointment) =>
        new Date(appointment.starts_at) > new Date() &&
        ['pending', 'confirmed'].includes(appointment.status)
    )
    .slice(0, 5);

  const statCards = [
    {
      label: "Today's Appointments",
      value: stats?.today ?? 0,
      description: 'Scheduled for today'
    },
    {
      label: 'Upcoming',
      value: stats?.upcoming ?? 0,
      description: 'Appointments ahead'
    },
    {
      label: 'Pending Requests',
      value: stats?.pending ?? 0,
      description: 'Awaiting confirmation'
    },
    {
      label: 'Completed',
      value: stats?.completed ?? 0,
      description: 'Successfully completed'
    }
  ];

  return (
    <div className="min-h-screen bg-transparent">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">

        {/* Welcome section */}
        <section className="rounded-3xl border border-sky-100 bg-white p-7 shadow-sm sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-flow-blue">
                {getGreeting(currentTime)},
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

            <div className="rounded-2xl bg-sky-50 px-5 py-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-navy/50">
                Doctor workspace
              </p>
              <p className="mt-1 font-bold text-flow-blue">
                Overview
              </p>
            </div>
          </div>
        </section>

        {/* Loading and error states */}
        {loading && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-32 animate-pulse rounded-2xl bg-slate-100"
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
            <section className="mt-9">
              <div className="mb-4">
                <h2 className="text-xl font-extrabold text-navy">
                  Your Overview
                </h2>
                <p className="mt-1 text-sm text-navy/55">
                  Here's how your practice is doing.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {statCards.map((card) => (
                  <div
                    key={card.label}
                    className="rounded-2xl border border-navy/10 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <p className="text-sm font-medium text-navy/60">
                      {card.label}
                    </p>

                    <p className="mt-3 text-3xl font-extrabold text-navy">
                      {card.value}
                    </p>

                    <p className="mt-2 text-xs text-navy/45">
                      {card.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Appointments */}
            <section className="mt-10 rounded-3xl border border-navy/10 bg-white p-6 shadow-sm sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-navy">
                    Upcoming Appointments
                  </h2>
                  <p className="mt-1 text-sm text-navy/55">
                    Your next scheduled patient visits.
                  </p>
                </div>

                <span className="rounded-full bg-sky-50 px-4 py-2 text-xs font-semibold text-flow-blue">
                  Next 5 appointments
                </span>
              </div>

              {upcomingAppointments.length > 0 ? (
                <div className="mt-6 space-y-3">
                  {upcomingAppointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-navy/10 p-4"
                    >
                      <div>
                        <p className="font-bold text-navy">
                          {appointment.patient_name}
                        </p>

                        <p className="mt-1 text-sm text-navy/55">
                          {formatDate(appointment.starts_at)}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          appointment.status === 'confirmed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {appointment.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-6 rounded-2xl bg-slate-50 px-5 py-10 text-center">
                  <p className="font-semibold text-navy">
                    No upcoming appointments
                  </p>
                  <p className="mt-2 text-sm text-navy/50">
                    Your next scheduled appointments will appear here.
                  </p>
                </div>
              )}
            </section>

            {/* Practice summary */}
            <section className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-navy/10 bg-white p-5">
                <p className="text-sm font-medium text-navy/55">
                  Completed appointments
                </p>
                <p className="mt-2 text-2xl font-extrabold text-navy">
                  {stats?.completed ?? 0}
                </p>
              </div>

              <div className="rounded-2xl border border-navy/10 bg-white p-5">
                <p className="text-sm font-medium text-navy/55">
                  Consultation fees earned
                </p>
                <p className="mt-2 text-2xl font-extrabold text-navy">
                  {formatCurrency(stats?.revenue)}
                </p>
                <p className="mt-1 text-xs text-navy/45">
                  Based on completed appointments
                </p>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
