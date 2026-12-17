
import { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Search,
  Filter,
  RefreshCw,
  Clock3,
  UserRound,
  Stethoscope,
  Phone,
  Mail,
  CalendarCheck,
  XCircle,
  CheckCircle2,
  AlertCircle,
  LoaderCircle
} from 'lucide-react';

import { api } from '../api.js';
import { Badge, Modal, when } from '../components/ui.jsx';

const statuses = [
  'all',
  'pending',
  'confirmed',
  'completed',
  'cancelled'
];

export default function ClinicAppointments({ doctors = [], flash }) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');

  const [reschedule, setReschedule] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadAppointments = async (refresh = false) => {
    refresh ? setRefreshing(true) : setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams(
        Object.entries({
          doctorId,
          date
        }).filter(([, value]) => value)
      );

      const result = await api(
        `/clinic/appointments?${params.toString()}`
      );

      setAppointments(Array.isArray(result) ? result : []);
    } catch (e) {
      setError(e.message || 'Unable to load appointments.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, [doctorId, date]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appointment) => {
      const matchesStatus =
        status === 'all' || appointment.status === status;

      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        [
          appointment.patient_name,
          appointment.doctor,
          appointment.phone,
          appointment.email,
          String(appointment.id)
        ].some((value) =>
          String(value || '').toLowerCase().includes(query)
        );

      return matchesStatus && matchesSearch;
    });
  }, [appointments, status, search]);

  const counts = useMemo(() => {
    return {
      all: appointments.length,
      pending: appointments.filter(a => a.status === 'pending').length,
      confirmed: appointments.filter(a => a.status === 'confirmed').length,
      completed: appointments.filter(a => a.status === 'completed').length,
      cancelled: appointments.filter(a => a.status === 'cancelled').length
    };
  }, [appointments]);

  const updateStatus = async (appointment, nextStatus) => {
    if (
      nextStatus === 'cancelled' &&
      !window.confirm('Are you sure you want to cancel this appointment?')
    ) return;

    try {
      await api(`/clinic/appointments/${appointment.id}`, {
        method: 'PATCH',
        body: { status: nextStatus }
      });

      flash?.(`Appointment #${appointment.id} ${nextStatus}.`);
      await loadAppointments(true);
    } catch (e) {
      flash?.(e.message || 'Unable to update appointment.');
    }
  };

  const selectRescheduleDate = async (value) => {
    setRescheduleDate(value);
    setSlots([]);
    setError('');

    if (!value || !reschedule) return;

    setLoadingSlots(true);

    try {
      const result = await api(
        `/doctors/${reschedule.doctor_id}/slots?date=${value}`
      );
      setSlots(Array.isArray(result) ? result : []);
    } catch (e) {
      setError(e.message || 'Unable to load available slots.');
    } finally {
      setLoadingSlots(false);
    }
  };

  const moveAppointment = async (slotId) => {
    if (!reschedule) return;

    setSaving(true);

    try {
      await api(`/clinic/appointments/${reschedule.id}/reschedule`, {
        method: 'POST',
        body: { slotId }
      });

      setReschedule(null);
      setRescheduleDate('');
      setSlots([]);

      flash?.('Appointment rescheduled successfully.');
      await loadAppointments(true);
    } catch (e) {
      setError(e.message || 'Unable to reschedule appointment.');
    } finally {
      setSaving(false);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setStatus('all');
    setDoctorId('');
    setDate('');
  };

  const statCards = [
    {
      label: 'Total',
      value: counts.all,
      icon: CalendarDays,
      color: 'text-blue-600',
      bg: 'bg-blue-50'
    },
    {
      label: 'Pending',
      value: counts.pending,
      icon: Clock3,
      color: 'text-amber-600',
      bg: 'bg-amber-50'
    },
    {
      label: 'Confirmed',
      value: counts.confirmed,
      icon: CalendarCheck,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50'
    },
    {
      label: 'Completed',
      value: counts.completed,
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50'
    }
  ];

  return (
    <div className="space-y-7">

      {/* Page introduction */}
      <section className="relative overflow-hidden rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-blue-100/70 blur-3xl" />

        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="text-sm font-bold text-flow-blue">
              Clinic workspace
            </p>

            <h2 className="mt-2 text-2xl font-extrabold text-navy sm:text-3xl">
              Appointments
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-navy/55">
              Keep track of patient bookings, coordinate with your doctors
              and manage appointments from one place.
            </p>
          </div>

          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <CalendarDays size={30} />
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {statCards.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="group rounded-2xl border border-navy/10 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-navy/55">
                  {item.label}
                </p>

                <div className={`rounded-xl p-2.5 ${item.bg} ${item.color}`}>
                  <Icon size={19} />
                </div>
              </div>

              <p className="mt-3 text-3xl font-extrabold text-navy">
                {item.value}
              </p>
            </div>
          );
        })}
      </section>

      {/* Filters */}
      <section className="rounded-3xl border border-navy/10 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-navy">
              Manage bookings
            </h3>
            <p className="mt-1 text-sm text-navy/50">
              Search and filter your clinic appointments.
            </p>
          </div>

          <button
            onClick={() => loadAppointments(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-xl border border-navy/10 px-4 py-2.5 text-sm font-semibold text-navy transition hover:border-blue-200 hover:bg-blue-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? 'animate-spin' : ''}
            />
            Refresh
          </button>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <div className="relative md:col-span-1">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-navy/35"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patient, doctor, phone..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white"
            />
          </div>

          <select
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-400"
          >
            <option value="">All doctors</option>
            {doctors.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.full_name}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-label="Filter appointments by date"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-400"
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <div className="mr-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy/40">
            <Filter size={14} />
            Status
          </div>

          {statuses.map((item) => (
            <button
              key={item}
              onClick={() => setStatus(item)}
              className={`rounded-full px-4 py-2 text-xs font-bold capitalize transition ${
                status === item
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-navy/60 hover:border-blue-200 hover:bg-blue-50'
              }`}
            >
              {item}
              <span className="ml-1.5 opacity-70">
                {counts[item]}
              </span>
            </button>
          ))}

          {(search || status !== 'all' || doctorId || date) && (
            <button
              onClick={clearFilters}
              className="ml-auto text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Appointment list */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-extrabold text-navy">
              Appointment list
            </h3>
            <p className="mt-1 text-sm text-navy/50">
              Showing {filteredAppointments.length} of {appointments.length} appointments
            </p>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-44 animate-pulse rounded-3xl bg-white"
              />
            ))}
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="rounded-3xl border border-navy/10 bg-white p-10 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
              <CalendarDays size={28} />
            </div>

            <h3 className="mt-4 font-bold text-navy">
              No appointments found
            </h3>

            <p className="mt-2 text-sm text-navy/50">
              Try changing your search or filters.
            </p>

            <button
              onClick={clearFilters}
              className="mt-4 text-sm font-bold text-blue-600 hover:text-blue-800"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAppointments.map((appointment) => (
              <article
                key={appointment.id}
                className="overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-sm transition hover:border-blue-200 hover:shadow-md"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                      <UserRound size={23} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-lg font-extrabold text-navy">
                        {appointment.patient_name || 'Guest patient'}
                      </p>

                      <p className="mt-1 text-xs text-navy/40">
                        Appointment #{appointment.id}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-navy/60">
                        <span className="inline-flex items-center gap-2">
                          <Phone size={15} />
                          {appointment.phone || 'Not provided'}
                        </span>

                        <span className="inline-flex items-center gap-2">
                          <Mail size={15} />
                          {appointment.email || 'Not provided'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <Badge s={appointment.status} />
                </div>

                {/* Appointment details */}
                <div className="grid gap-3 border-t border-slate-100 bg-slate-50/60 p-5 sm:grid-cols-3 sm:p-6">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-white p-2.5 text-blue-600 shadow-sm">
                      <Stethoscope size={18} />
                    </div>

                    <div>
                      <p className="text-xs font-medium text-navy/40">
                        Doctor
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-navy">
                        {appointment.doctor || 'Not assigned'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-white p-2.5 text-blue-600 shadow-sm">
                      <CalendarDays size={18} />
                    </div>

                    <div>
                      <p className="text-xs font-medium text-navy/40">
                        Appointment date & time
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-navy">
                        {when(appointment.starts_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-white p-2.5 text-blue-600 shadow-sm">
                      <Clock3 size={18} />
                    </div>

                    <div>
                      <p className="text-xs font-medium text-navy/40">
                        Booked on
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-navy">
                        {appointment.created_at
                          ? when(appointment.created_at)
                          : 'Not available'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Patient review */}
                {appointment.review_id && (
                  <div className="border-t border-amber-100 bg-amber-50/50 px-5 py-4 sm:px-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-navy">
                          Patient Review
                        </p>
                        <p className="mt-1 text-xs text-navy/50">
                          Review for {appointment.doctor || 'the doctor'}
                        </p>
                      </div>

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
                        Reviewed on {when(appointment.review_created_at)}
                      </p>
                    )}
                  </div>
                )}

                {/* Appointment actions */}
                {['pending', 'confirmed'].includes(appointment.status) && (
                  <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 p-4 sm:px-6">
                    {appointment.status === 'pending' && (
                      <button
                        onClick={() => updateStatus(appointment, 'confirmed')}
                        className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"
                      >
                        <CheckCircle2 size={15} />
                        Confirm
                      </button>
                    )}

                    {appointment.status === 'confirmed' && (
                      <button
                        onClick={() => updateStatus(appointment, 'completed')}
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700"
                      >
                        <CheckCircle2 size={15} />
                        Mark completed
                      </button>
                    )}

                    <button
                      onClick={() => {
                        setReschedule(appointment);
                        setRescheduleDate('');
                        setSlots([]);
                        setError('');
                      }}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-navy/70 transition hover:border-blue-200 hover:bg-blue-50"
                    >
                      <Clock3 size={15} />
                      Reschedule
                    </button>

                    <button
                      onClick={() => updateStatus(appointment, 'cancelled')}
                      className="inline-flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-100"
                    >
                      <XCircle size={15} />
                      Cancel
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Reschedule modal */}
      {reschedule && (
        <Modal
          title={`Reschedule appointment #${reschedule.id}`}
          onClose={() => {
            setReschedule(null);
            setRescheduleDate('');
            setSlots([]);
          }}
        >
          <div className="space-y-4">
            <div className="rounded-xl bg-blue-50 p-3 text-sm text-blue-800">
              Select a new date to view the available slots for {reschedule.doctor}.
            </div>

            <label className="block text-sm font-semibold text-navy">
              New appointment date
              <input
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                value={rescheduleDate}
                onChange={(e) => selectRescheduleDate(e.target.value)}
                className="input mt-2"
              />
            </label>

            {loadingSlots && (
              <div className="flex items-center justify-center gap-2 py-6 text-sm text-navy/50">
                <LoaderCircle size={18} className="animate-spin" />
                Loading available slots...
              </div>
            )}

            {!loadingSlots && rescheduleDate && slots.length > 0 && (
              <div>
                <p className="mb-3 text-sm font-bold text-navy">
                  Available time slots
                </p>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {slots.map((slot) => (
                    <button
                      key={slot.id}
                      disabled={saving}
                      onClick={() => moveAppointment(slot.id)}
                      className="rounded-xl border border-blue-100 bg-blue-50 px-3 py-3 text-sm font-bold text-blue-700 transition hover:border-blue-500 hover:bg-blue-600 hover:text-white disabled:opacity-50"
                    >
                      {new Date(slot.starts_at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!loadingSlots && rescheduleDate && !slots.length && (
              <p className="rounded-xl bg-slate-50 p-4 text-center text-sm text-navy/50">
                No available slots for this date.
              </p>
            )}

            {saving && (
              <p className="text-center text-sm text-navy/50">
                Saving your new appointment...
              </p>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
