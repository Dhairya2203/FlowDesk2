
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
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [updatingId, setUpdatingId] = useState(null);
  const [rescheduleAppointment, setRescheduleAppointment] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [rescheduleError, setRescheduleError] = useState('');
  const [savingReschedule, setSavingReschedule] = useState(false);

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

  const filteredAppointments =
  activeFilter === 'all'
    ? appointments
    : appointments.filter(
        (appointment) => appointment.status === activeFilter
      );

const updateAppointmentStatus = async (id, status) => {
  const action = status === 'cancelled' ? 'cancel this appointment' : `mark this appointment as ${status}`;

  if (!window.confirm(`Are you sure you want to ${action}?`)) return;

  try {
    setUpdatingId(id);
    await api(`/doctor/appointments/${id}`, {
      method: 'PATCH',
      body: { status }
    });

    setAppointments((current) =>
      current.map((appointment) =>
        appointment.id === id
          ? { ...appointment, status }
          : appointment
      )
    );

    const dashboard = await api('/doctor/dashboard');
    setStats(dashboard);
  } catch (err) {
    alert(err.message || 'Unable to update appointment.');
  } finally {
    setUpdatingId(null);
  }
};


const getLocalDate = () => {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
};

const loadAvailableSlots = async (appointmentId, date) => {
  if (!date) return;

  try {
    setSlotsLoading(true);
    setRescheduleError('');
    setAvailableSlots([]);
    setSelectedSlotId('');

    const slots = await api(
      `/doctor/appointments/${appointmentId}/available-slots?date=${date}`
    );

    setAvailableSlots(slots || []);
  } catch (err) {
    setRescheduleError(err.message || 'Unable to load available slots.');
  } finally {
    setSlotsLoading(false);
  }
};

const openReschedule = async (appointment) => {
  const date = getLocalDate();

  setRescheduleAppointment(appointment);
  setRescheduleDate(date);
  setAvailableSlots([]);
  setSelectedSlotId('');
  setRescheduleError('');

  await loadAvailableSlots(appointment.id, date);
};

const handleRescheduleDateChange = async (date) => {
  setRescheduleDate(date);

  if (rescheduleAppointment) {
    await loadAvailableSlots(rescheduleAppointment.id, date);
  }
};

const saveReschedule = async () => {
  if (!selectedSlotId || !rescheduleAppointment) {
    setRescheduleError('Please select an available time slot.');
    return;
  }

  try {
    setSavingReschedule(true);
    setRescheduleError('');

    await api(
      `/doctor/appointments/${rescheduleAppointment.id}/reschedule`,
      {
        method: 'PATCH',
        body: { slotId: Number(selectedSlotId) }
      }
    );

    const selectedSlot = availableSlots.find(
      (slot) => slot.id === Number(selectedSlotId)
    );

    if (!selectedSlot) {
      throw new Error('The selected time slot is no longer available. Please choose another slot.');
    }

    setAppointments((current) =>
      current.map((appointment) =>
        appointment.id === rescheduleAppointment.id
          ? {
              ...appointment,
              starts_at: selectedSlot.starts_at,
              ends_at: selectedSlot.ends_at
            }
          : appointment
      )
    );

    setRescheduleAppointment(null);

    const dashboard = await api('/doctor/dashboard');
    setStats(dashboard);
  } catch (err) {
    setRescheduleError(err.message || 'Unable to reschedule appointment.');
  } finally {
    setSavingReschedule(false);
  }
};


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
        Appointment Management
      </h2>
      <p className="mt-1 text-sm text-navy/55">
        View and manage all your patient appointments.
      </p>
    </div>

    <span className="rounded-full bg-sky-50 px-4 py-2 text-xs font-semibold text-flow-blue">
      {filteredAppointments.length} appointments
    </span>
  </div>

  <input
    type="text"
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
    placeholder="Search by patient name, phone or email..."
    className="mt-6 w-full rounded-xl border border-navy/15 px-4 py-3 text-sm outline-none transition focus:border-flow-blue focus:ring-2 focus:ring-sky-100"
  />

  <div className="mt-5 flex flex-wrap gap-2">
    {[
      { label: 'All', value: 'all' },
      { label: 'Pending', value: 'pending' },
      { label: 'Confirmed', value: 'confirmed' },
      { label: 'Completed', value: 'completed' },
      { label: 'Cancelled', value: 'cancelled' }
    ].map((filter) => (
      <button
        key={filter.value}
        onClick={() => setActiveFilter(filter.value)}
        className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
          activeFilter === filter.value
            ? 'bg-flow-blue text-white shadow-sm'
            : 'bg-slate-100 text-navy/65 hover:bg-sky-100'
        }`}
      >
        {filter.label}
      </button>
    ))}
  </div>

  {filteredAppointments.filter((appointment) => {
    const search = searchTerm.trim().toLowerCase();

    return (
      !search ||
      appointment.patient_name?.toLowerCase().includes(search) ||
      appointment.phone?.toLowerCase().includes(search) ||
      appointment.email?.toLowerCase().includes(search)
    );
  }).length > 0 ? (
    <div className="mt-6 space-y-4">
      {filteredAppointments
        .filter((appointment) => {
          const search = searchTerm.trim().toLowerCase();

          return (
            !search ||
            appointment.patient_name?.toLowerCase().includes(search) ||
            appointment.phone?.toLowerCase().includes(search) ||
            appointment.email?.toLowerCase().includes(search)
          );
        })
        .map((appointment) => (
          <div
            key={appointment.id}
            className="rounded-2xl border border-navy/10 p-4 transition hover:border-sky-200 hover:shadow-sm sm:p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-bold text-navy">
                  {appointment.patient_name}
                </p>

                <p className="mt-1 text-sm text-navy/55">
                  {appointment.phone}
                </p>

                <p className="mt-1 text-sm text-navy/55">
                  {appointment.email}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                  appointment.status === 'confirmed'
                    ? 'bg-emerald-50 text-emerald-700'
                    : appointment.status === 'pending'
                    ? 'bg-amber-50 text-amber-700'
                    : appointment.status === 'completed'
                    ? 'bg-sky-50 text-sky-700'
                    : 'bg-red-50 text-red-700'
                }`}
              >
                {appointment.status}
              </span>
            </div>

            <div className="mt-4 rounded-xl bg-slate-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-navy/45">
                Appointment date and time
              </p>
              <p className="mt-1 text-sm font-semibold text-navy">
                {formatDate(appointment.starts_at)}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {appointment.status === 'pending' && (
                <>
                  <button
                    onClick={() => updateAppointmentStatus(appointment.id, 'confirmed')}
                    disabled={updatingId === appointment.id}
                    className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {updatingId === appointment.id ? 'Updating...' : 'Confirm'}
                  </button>

                  <button
                    onClick={() => openReschedule(appointment)}
                    disabled={updatingId === appointment.id}
                    className="rounded-xl border border-sky-200 px-4 py-2 text-xs font-semibold text-flow-blue transition hover:bg-sky-50 disabled:opacity-50"
                  >
                    Reschedule
                  </button>

                  <button
                    onClick={() => updateAppointmentStatus(appointment.id, 'cancelled')}
                    disabled={updatingId === appointment.id}
                    className="rounded-xl border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </>
              )}

              {appointment.status === 'confirmed' && (
                <>
                  <button
                    onClick={() => updateAppointmentStatus(appointment.id, 'completed')}
                    disabled={updatingId === appointment.id}
                    className="rounded-xl bg-flow-blue px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                  >
                    {updatingId === appointment.id ? 'Updating...' : 'Mark Completed'}
                  </button>

                  <button
                    onClick={() => openReschedule(appointment)}
                    disabled={updatingId === appointment.id}
                    className="rounded-xl border border-sky-200 px-4 py-2 text-xs font-semibold text-flow-blue transition hover:bg-sky-50 disabled:opacity-50"
                  >
                    Reschedule
                  </button>

                  <button
                    onClick={() => updateAppointmentStatus(appointment.id, 'cancelled')}
                    disabled={updatingId === appointment.id}
                    className="rounded-xl border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </>
              )}

              {['completed', 'cancelled'].includes(appointment.status) && (
                <p className="text-xs font-medium text-navy/45">
                  This appointment is in your history. No further actions available.
                </p>
              )}
            </div>
          </div>
        ))}
    </div>
  ) : (
    <div className="mt-6 rounded-2xl bg-slate-50 px-5 py-10 text-center">
      <p className="font-semibold text-navy">
        No appointments found
      </p>
      <p className="mt-2 text-sm text-navy/50">
        Try changing the filter or search term.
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


        {rescheduleAppointment && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-navy/60 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-navy">
                    Reschedule Appointment
                  </h2>
                  <p className="mt-1 text-sm text-navy/55">
                    Choose a new date and available time.
                  </p>
                </div>

                <button
                  onClick={() => setRescheduleAppointment(null)}
                  disabled={savingReschedule}
                  className="rounded-full px-3 py-1 text-xl text-navy/50 hover:bg-slate-100 disabled:opacity-50"
                  aria-label="Close reschedule window"
                >
                  ×
                </button>
              </div>

              <div className="mt-6 rounded-2xl bg-sky-50 p-4">
                <p className="font-bold text-navy">
                  {rescheduleAppointment.patient_name}
                </p>
                <p className="mt-1 text-sm text-navy/55">
                  Current appointment: {formatDate(rescheduleAppointment.starts_at)}
                </p>
              </div>

              <label className="mt-6 block text-sm font-semibold text-navy">
                Select new date
              </label>

              <input
                type="date"
                min={getLocalDate()}
                value={rescheduleDate}
                onChange={(e) => handleRescheduleDateChange(e.target.value)}
                className="mt-2 w-full rounded-xl border border-navy/15 px-4 py-3 text-sm outline-none focus:border-flow-blue"
              />

              <div className="mt-6">
                <p className="text-sm font-semibold text-navy">
                  Available time slots
                </p>

                {slotsLoading ? (
                  <p className="mt-4 text-sm text-navy/50">
                    Loading available slots...
                  </p>
                ) : availableSlots.length > 0 ? (
                  <div className="mt-3 grid max-h-48 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">
                    {availableSlots.map((slot) => (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setSelectedSlotId(String(slot.id))}
                        className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                          selectedSlotId === String(slot.id)
                            ? 'border-flow-blue bg-flow-blue text-white'
                            : 'border-navy/10 text-navy hover:border-flow-blue hover:bg-sky-50'
                        }`}
                      >
                        {new Date(slot.starts_at).toLocaleTimeString([], {
                          hour: 'numeric',
                          minute: '2-digit'
                        })}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 rounded-xl bg-slate-50 p-4 text-sm text-navy/50">
                    No available slots on this date. Please select another date.
                  </p>
                )}
              </div>

              {rescheduleError && (
                <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                  {rescheduleError}
                </p>
              )}

              <div className="mt-7 flex flex-wrap justify-end gap-3">
                <button
                  onClick={() => setRescheduleAppointment(null)}
                  disabled={savingReschedule}
                  className="rounded-xl border border-navy/15 px-5 py-3 text-sm font-semibold text-navy hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  onClick={saveReschedule}
                  disabled={!selectedSlotId || savingReschedule || slotsLoading}
                  className="rounded-xl bg-flow-blue px-5 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingReschedule ? 'Saving...' : 'Confirm Reschedule'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
