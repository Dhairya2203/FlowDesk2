
import { useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import {
  Search,
  CalendarDays,
  Clock3,
  RefreshCw,
  CheckCircle2,
  XCircle
} from 'lucide-react';

const formatDate = (value) =>
  new Date(value).toLocaleString([], {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });

const calculateAge = (dateOfBirth) => {
  if (!dateOfBirth) return null;

  const birthDate = new Date(`${String(dateOfBirth).slice(0, 10)}T00:00:00`);

  if (Number.isNaN(birthDate.getTime()) || birthDate > new Date()) {
    return null;
  }

  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();

  if (
    today.getMonth() < birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() &&
      today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age;
};

function PatientHealthDetails({ appointment }) {
  const age = calculateAge(appointment.patient_date_of_birth);

  const details = [
    ['Age', age !== null ? `${age} years` : null],
    ['Gender', appointment.patient_gender],
    ['Blood group', appointment.patient_blood_group],
    ['Height', appointment.patient_height_cm ? `${appointment.patient_height_cm} cm` : null],
    ['Weight', appointment.patient_weight_kg ? `${appointment.patient_weight_kg} kg` : null],
    ['Allergies', appointment.patient_allergies],
    ['Medical conditions', appointment.patient_medical_conditions],
    ['Current medications', appointment.patient_current_medications]
  ];

  const hasDetails = details.some(([, value]) => value);

  return (
    <details className="mt-4 border-t border-navy/10 pt-3">
      <summary className="cursor-pointer text-sm font-semibold text-flow-blue">
        View patient health details
      </summary>

      {hasDetails ? (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {details.map(([label, value]) => (
            <div key={label} className="rounded-xl bg-slate-50 p-3">
              <p className="text-xs font-medium text-navy/50">{label}</p>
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
  );
}

const getLocalDate = () => {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
};

const filters = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Confirmed', value: 'confirmed' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' }
];

const statusStyle = {
  confirmed: 'bg-emerald-50 text-emerald-700',
  pending: 'bg-amber-50 text-amber-700',
  completed: 'bg-sky-50 text-sky-700',
  cancelled: 'bg-red-50 text-red-700'
};

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [updatingId, setUpdatingId] = useState(null);
  const [confirmation, setConfirmation] = useState(null);

  const [rescheduleAppointment, setRescheduleAppointment] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [rescheduleError, setRescheduleError] = useState('');
  const [savingReschedule, setSavingReschedule] = useState(false);

  useEffect(() => {
    let active = true;

    const loadAppointments = async () => {
      try {
        const data = await api('/doctor/appointments');
        if (active) setAppointments(data || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load appointments.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadAppointments();

    return () => {
      active = false;
    };
  }, []);

  const filteredAppointments = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return appointments.filter((appointment) => {
      const matchesStatus =
        activeFilter === 'all' || appointment.status === activeFilter;

      const matchesSearch =
        !search ||
        appointment.patient_name?.toLowerCase().includes(search) ||
        appointment.phone?.toLowerCase().includes(search) ||
        appointment.email?.toLowerCase().includes(search);

      return matchesStatus && matchesSearch;
    });
  }, [appointments, activeFilter, searchTerm]);

  const counts = useMemo(() => ({
    all: appointments.length,
    pending: appointments.filter((a) => a.status === 'pending').length,
    confirmed: appointments.filter((a) => a.status === 'confirmed').length,
    completed: appointments.filter((a) => a.status === 'completed').length,
    cancelled: appointments.filter((a) => a.status === 'cancelled').length
  }), [appointments]);

  const updateAppointmentStatus = (id, status) => {
    const appointment = appointments.find((item) => item.id === id);
    if (!appointment) return;
    setConfirmation({ appointment, status });
  };

  const confirmAppointmentStatus = async () => {
    if (!confirmation) return;

    const { appointment, status } = confirmation;

    try {
      setUpdatingId(appointment.id);

      await api(`/doctor/appointments/${appointment.id}`, {
        method: 'PATCH',
        body: { status }
      });

      setAppointments((current) =>
        current.map((item) =>
          item.id === appointment.id ? { ...item, status } : item
        )
      );

      setConfirmation(null);
    } catch (err) {
      setError(err.message || 'Unable to update appointment.');
      setConfirmation(null);
    } finally {
      setUpdatingId(null);
    }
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

    const selectedSlot = availableSlots.find(
      (slot) => slot.id === Number(selectedSlotId)
    );

    if (!selectedSlot) {
      setRescheduleError(
        'The selected slot is no longer available. Please choose another.'
      );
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

      setAppointments((current) =>
        current.map((appointment) =>
          appointment.id === rescheduleAppointment.id
            ? {
                ...appointment,
                starts_at: selectedSlot.starts_at,
                ends_at: selectedSlot.ends_at,
                status: 'confirmed'
              }
            : appointment
        )
      );

      setRescheduleAppointment(null);
    } catch (err) {
      setRescheduleError(err.message || 'Unable to reschedule appointment.');
    } finally {
      setSavingReschedule(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <section className="rounded-3xl border border-sky-100 bg-white p-7 shadow-sm sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-flow-blue">
                Doctor workspace
              </p>
              <h1 className="mt-1 text-3xl font-extrabold text-navy sm:text-4xl">
                Appointments
              </h1>
              <p className="mt-2 text-sm text-navy/60">
                Manage your patient appointments in one place.
              </p>
            </div>

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-flow-blue">
              <CalendarDays size={27} />
            </div>
          </div>
        </section>

        {!loading && !error && (
          <section className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {filters.map((filter) => (
              <button
                key={filter.value}
                onClick={() => setActiveFilter(filter.value)}
                className={`rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-sm ${
                  activeFilter === filter.value
                    ? 'border-flow-blue bg-white shadow-sm'
                    : 'border-navy/10 bg-white/80 hover:border-sky-200'
                }`}
              >
                <p className="text-xs font-semibold text-navy/55">
                  {filter.label}
                </p>
                <p className="mt-2 text-2xl font-extrabold text-navy">
                  {counts[filter.value]}
                </p>
              </button>
            ))}
          </section>
        )}

        <section className="mt-7 rounded-3xl border border-navy/10 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-navy">
                Appointment Management
              </h2>
              <p className="mt-1 text-sm text-navy/55">
                Search, filter and manage your bookings.
              </p>
            </div>

            <span className="rounded-full bg-sky-50 px-4 py-2 text-xs font-semibold text-flow-blue">
              {filteredAppointments.length} appointments
            </span>
          </div>

          <div className="relative mt-6">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/35"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by patient name, phone or email..."
              className="w-full rounded-xl border border-navy/15 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-flow-blue focus:ring-2 focus:ring-sky-100"
            />
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {filters.map((filter) => (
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

          {loading && (
            <div className="mt-7 space-y-4">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-40 animate-pulse rounded-2xl bg-slate-100"
                />
              ))}
            </div>
          )}

          {error && (
            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {!loading && !error && filteredAppointments.length > 0 && (
            <div className="mt-6 space-y-4">
              {filteredAppointments.map((appointment) => (
                <article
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
                        statusStyle[appointment.status] ||
                        'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {appointment.status}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                    <Clock3 size={18} className="shrink-0 text-flow-blue" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-navy/45">
                        Appointment date and time
                      </p>
                      <p className="mt-1 text-sm font-semibold text-navy">
                        {formatDate(appointment.starts_at)}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center gap-3 rounded-xl bg-blue-50/70 p-3">
  <Clock3 size={18} className="shrink-0 text-flow-blue" />
  <div>
    <p className="text-xs font-semibold uppercase tracking-wide text-navy/45">
      Booked on
    </p>
    <p className="mt-1 text-sm font-semibold text-navy">
      {appointment.created_at
        ? formatDate(appointment.created_at)
        : 'Not available'}
    </p>
  </div>
</div>
                  </div>

                  <PatientHealthDetails appointment={appointment} />

                  {appointment.review_id && (
  <div className="mt-4 rounded-2xl border border-amber-100 bg-amber-50/60 p-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-sm font-bold text-navy">
        Patient Review
      </p>

      <span className="text-sm font-bold text-amber-500">
        {'★'.repeat(Number(appointment.review_rating || 0))}
        {'☆'.repeat(5 - Number(appointment.review_rating || 0))}
      </span>
    </div>

    <p className="mt-2 text-sm leading-relaxed text-navy/75">
      {appointment.review_comment}
    </p>

    {appointment.review_created_at && (
      <p className="mt-2 text-xs text-navy/40">
        Reviewed on {formatDate(appointment.review_created_at)}
      </p>
    )}
  </div>
)}

                  <div className="mt-4 flex flex-wrap gap-2">
                    {appointment.status === 'pending' && (
                      <>
                        <button
                          onClick={() =>
                            updateAppointmentStatus(appointment.id, 'confirmed')
                          }
                          disabled={updatingId === appointment.id}
                          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <CheckCircle2 size={15} />
                          {updatingId === appointment.id ? 'Updating...' : 'Confirm'}
                        </button>

                        <button
                          onClick={() => openReschedule(appointment)}
                          disabled={updatingId === appointment.id}
                          className="flex items-center gap-2 rounded-xl border border-sky-200 px-4 py-2 text-xs font-semibold text-flow-blue transition hover:bg-sky-50 disabled:opacity-50"
                        >
                          <RefreshCw size={14} />
                          Reschedule
                        </button>

                        <button
                          onClick={() =>
                            updateAppointmentStatus(appointment.id, 'cancelled')
                          }
                          disabled={updatingId === appointment.id}
                          className="flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          <XCircle size={15} />
                          Cancel
                        </button>
                      </>
                    )}

                    {appointment.status === 'confirmed' && (
                      <>
                        <button
                          onClick={() =>
                            updateAppointmentStatus(appointment.id, 'completed')
                          }
                          disabled={updatingId === appointment.id}
                          className="rounded-xl bg-flow-blue px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                        >
                          {updatingId === appointment.id
                            ? 'Updating...'
                            : 'Mark Completed'}
                        </button>

                        <button
                          onClick={() => openReschedule(appointment)}
                          disabled={updatingId === appointment.id}
                          className="flex items-center gap-2 rounded-xl border border-sky-200 px-4 py-2 text-xs font-semibold text-flow-blue transition hover:bg-sky-50 disabled:opacity-50"
                        >
                          <RefreshCw size={14} />
                          Reschedule
                        </button>

                        <button
                          onClick={() =>
                            updateAppointmentStatus(appointment.id, 'cancelled')
                          }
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
                </article>
              ))}
            </div>
          )}

          {!loading && !error && filteredAppointments.length === 0 && (
            <div className="mt-6 rounded-2xl bg-slate-50 px-5 py-12 text-center">
              <CalendarDays size={32} className="mx-auto text-navy/25" />
              <p className="mt-3 font-semibold text-navy">
                No appointments found
              </p>
              <p className="mt-2 text-sm text-navy/50">
                Try changing the filter or search term.
              </p>
            </div>
          )}
        </section>

        {confirmation && (
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-md"
            onClick={() => {
              if (!updatingId) setConfirmation(null);
            }}
          >
            <div
              className="w-full max-w-md overflow-hidden rounded-3xl border border-white/70 bg-white/80 p-7 shadow-2xl backdrop-blur-2xl sm:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-flow-blue shadow-inner">
                {confirmation.status === 'cancelled' ? (
                  <XCircle size={30} />
                ) : (
                  <CheckCircle2 size={30} />
                )}
              </div>

              <div className="mt-5 text-center">
                <h2 className="text-2xl font-extrabold text-navy">
                  {confirmation.status === 'confirmed'
                    ? 'Confirm Appointment'
                    : confirmation.status === 'completed'
                      ? 'Complete Appointment'
                      : 'Cancel Appointment'}
                </h2>

                <p className="mt-3 text-sm leading-6 text-navy/65">
                  {confirmation.status === 'confirmed'
                    ? 'Are you sure you want to confirm this appointment?'
                    : confirmation.status === 'completed'
                      ? 'Are you sure you want to mark this appointment as completed?'
                      : 'Are you sure you want to cancel this appointment?'}
                </p>

                <div className="mt-5 rounded-2xl border border-sky-100 bg-sky-50/70 p-4 text-left">
                  <p className="font-bold text-navy">
                    {confirmation.appointment.patient_name}
                  </p>
                  <p className="mt-1 text-sm text-navy/55">
                    {formatDate(confirmation.appointment.starts_at)}
                  </p>
                </div>
              </div>

              <div className="mt-7 flex gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmation(null)}
                  disabled={!!updatingId}
                  className="flex-1 rounded-xl border border-navy/15 bg-white/70 px-4 py-3 text-sm font-semibold text-navy transition hover:bg-white disabled:opacity-50"
                >
                  Go Back
                </button>

                <button
                  type="button"
                  onClick={confirmAppointmentStatus}
                  disabled={!!updatingId}
                  className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 ${
                    confirmation.status === 'cancelled'
                      ? 'bg-red-500 shadow-red-500/20 hover:bg-red-600'
                      : 'bg-gradient-to-r from-blue-500 to-blue-600 shadow-blue-500/25 hover:from-blue-600 hover:to-blue-700'
                  }`}
                >
                  {updatingId ? 'Please wait...' : 'Yes, Confirm'}
                </button>
              </div>
            </div>
          </div>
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
