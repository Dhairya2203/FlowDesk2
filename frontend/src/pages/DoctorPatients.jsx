
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Search,
  Users,
  UserRound,
  CalendarDays,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  AlertCircle,
  Phone,
  Mail,
  X,
  History,
  ArrowUpRight,
  HeartPulse
} from 'lucide-react';
import { api } from '../api.js';

function calculateAge(dateOfBirth) {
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
}

export default function DoctorPatients() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);

  useEffect(() => {
    loadPatients();
  }, []);

  useEffect(() => {
    if (!selectedPatient) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedPatient]);

  async function loadPatients() {
    try {
      setLoading(true);
      setError('');

      const response = await api('/doctor/patients');
      const data = response?.data ?? response;

      setPatients(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Unable to load patients.');
    } finally {
      setLoading(false);
    }
  }

  const filteredPatients = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return patients;

    return patients.filter((patient) =>
      [patient.name, patient.phone, patient.email].some((value) =>
        String(value || '').toLowerCase().includes(query)
      )
    );
  }, [patients, search]);

  const totalAppointments = patients.reduce(
    (sum, patient) => sum + Number(patient.total_appointments || 0),
    0
  );

  const completedAppointments = patients.reduce(
    (sum, patient) => sum + Number(patient.completed_appointments || 0),
    0
  );

  function formatDate(value) {
    if (!value) return 'No appointments';

    return new Date(value).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  function formatDateTime(value) {
    if (!value) return 'Date unavailable';

    return new Date(value).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  }

  function statusStyle(status) {
    const styles = {
      completed: 'bg-emerald-100 text-emerald-700',
      confirmed: 'bg-blue-100 text-blue-700',
      cancelled: 'bg-red-100 text-red-700',
      pending: 'bg-amber-100 text-amber-700'
    };

    return styles[status] || 'bg-slate-100 text-slate-600';
  }

  const patientAge = selectedPatient
    ? calculateAge(selectedPatient.patient_date_of_birth)
    : null;

  const healthDetails = selectedPatient
    ? [
        ['Age', patientAge !== null ? `${patientAge} years` : null],
        ['Date of birth', selectedPatient.patient_date_of_birth
          ? formatDate(selectedPatient.patient_date_of_birth)
          : null],
        ['Gender', selectedPatient.patient_gender],
        ['Blood group', selectedPatient.patient_blood_group],
        ['Height', selectedPatient.patient_height_cm
          ? `${selectedPatient.patient_height_cm} cm`
          : null],
        ['Weight', selectedPatient.patient_weight_kg
          ? `${selectedPatient.patient_weight_kg} kg`
          : null],
        ['Allergies', selectedPatient.patient_allergies],
        ['Medical conditions', selectedPatient.patient_medical_conditions],
        ['Current medications', selectedPatient.patient_current_medications]
      ]
    : [];

  const hasHealthDetails = healthDetails.some(([, value]) => value);

  return (
    <div className="min-h-screen w-full max-w-7xl mx-auto px-5 sm:px-7 lg:px-10 py-8 space-y-7">
      <div>
        <p className="text-sm font-medium text-blue-600 mb-2">
          Doctor Workspace / Patients
        </p>
        <h1 className="text-3xl font-bold text-slate-800">
          My Patients
        </h1>
        <p className="text-slate-500 mt-2">
          View and manage patients who have booked appointments with you.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total Patients</p>
            <Users className="text-blue-600" size={21} />
          </div>
          <p className="text-3xl font-bold text-slate-800 mt-3">
            {patients.length}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total Appointments</p>
            <CalendarDays className="text-indigo-600" size={21} />
          </div>
          <p className="text-3xl font-bold text-slate-800 mt-3">
            {totalAppointments}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Completed Appointments</p>
            <CheckCircle2 className="text-emerald-600" size={21} />
          </div>
          <p className="text-3xl font-bold text-slate-800 mt-3">
            {completedAppointments}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Patient Directory
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                {filteredPatients.length} patients found
              </p>
            </div>

            <div className="relative w-full sm:w-80">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, phone or email..."
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50 text-sm"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="py-20 flex flex-col items-center text-slate-500">
            <LoaderCircle className="animate-spin text-blue-600 mb-3" size={30} />
            Loading patients...
          </div>
        ) : error ? (
          <div className="py-16 text-center px-5">
            <AlertCircle className="mx-auto text-red-500 mb-3" size={30} />
            <p className="text-slate-700 font-medium">{error}</p>
            <button
              onClick={loadPatients}
              className="mt-4 px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
            >
              Try Again
            </button>
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="py-20 text-center px-5">
            <UserRound className="mx-auto text-slate-300 mb-3" size={38} />
            <h3 className="font-semibold text-slate-700">
              {search ? 'No matching patients' : 'No patients yet'}
            </h3>
            <p className="text-sm text-slate-500 mt-2">
              {search
                ? 'Try searching with a different name, phone or email.'
                : 'Patients who book appointments with you will appear here.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredPatients.map((patient, index) => (
              <div
                key={`${patient.email || patient.phone || patient.name}-${index}`}
                onClick={() => setSelectedPatient(patient)}
                className="p-5 sm:px-6 hover:bg-blue-50/70 transition-all duration-200 cursor-pointer group"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-blue-100 transition-colors">
                      <UserRound size={23} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-semibold text-slate-800 truncate">
                        {patient.name || 'Unnamed Patient'}
                      </h3>

                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-2 text-sm text-slate-500">
                        {patient.phone && (
                          <span className="flex items-center gap-2">
                            <Phone size={14} />
                            {patient.phone}
                          </span>
                        )}

                        {patient.email && (
                          <span className="flex items-center gap-2 min-w-0">
                            <Mail size={14} />
                            <span className="truncate">{patient.email}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 lg:min-w-[390px]">
                    <div>
                      <p className="text-xs text-slate-400 mb-1">
                        Appointments
                      </p>
                      <p className="font-semibold text-slate-800">
                        {patient.total_appointments || 0}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400 mb-1">
                        Completed
                      </p>
                      <p className="font-semibold text-emerald-600">
                        {patient.completed_appointments || 0}
                      </p>
                    </div>

                    <div className="col-span-2 sm:col-span-1">
                      <p className="text-xs text-slate-400 mb-1">
                        Last Appointment
                      </p>
                      <p className="font-semibold text-slate-700 flex items-center gap-1.5">
                        <Clock3 size={14} className="text-slate-400" />
                        {formatDate(patient.last_appointment)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedPatient && createPortal((
        <div
          className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-950/50 backdrop-blur-md p-4 animate-in fade-in duration-200"
          onClick={() => setSelectedPatient(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/70 animate-in zoom-in-95 slide-in-from-bottom-3 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white/95 backdrop-blur-xl border-b border-slate-100 p-6 flex items-start justify-between z-10">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <UserRound size={27} />
                </div>

                <div>
                  <p className="text-sm font-medium text-blue-600">
                    Patient Profile
                  </p>
                  <h2 className="text-2xl font-bold text-slate-800 mt-1">
                    {selectedPatient.name || 'Unnamed Patient'}
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Patient appointment details
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedPatient(null)}
                className="w-10 h-10 rounded-full bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-600 flex items-center justify-center transition-all"
                aria-label="Close patient details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-7">
              <div>
                <h3 className="font-bold text-slate-800 mb-3">
                  Contact Information
                </h3>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-2 text-slate-500 text-xs mb-2">
                      <Phone size={14} />
                      Phone Number
                    </div>
                    <p className="font-semibold text-slate-800 break-all">
                      {selectedPatient.phone || 'Not available'}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-2 text-slate-500 text-xs mb-2">
                      <Mail size={14} />
                      Email Address
                    </div>
                    <p className="font-semibold text-slate-800 break-all">
                      {selectedPatient.email || 'Not available'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Patient Health Information */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-slate-800">
                      Health Information
                    </h3>
                    <p className="text-sm text-slate-500 mt-1">
                      Details provided by the patient
                    </p>
                  </div>

                  <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                    <HeartPulse size={20} />
                  </div>
                </div>

                {hasHealthDetails ? (
                  <div className="grid sm:grid-cols-2 gap-3">
                    {healthDetails.map(([label, value]) => (
                      <div
                        key={label}
                        className="p-4 rounded-2xl bg-slate-50 border border-slate-100"
                      >
                        <p className="text-xs font-medium text-slate-500 mb-2">
                          {label}
                        </p>
                        <p className="font-semibold text-slate-800 break-words">
                          {value || 'Not provided'}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl bg-slate-50 border border-slate-100 p-5 text-center">
                    <HeartPulse className="mx-auto text-slate-300 mb-2" size={25} />
                    <p className="text-sm font-medium text-slate-600">
                      No health information available
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      The patient has not provided health details yet.
                    </p>
                  </div>
                )}
              </div>

              <div>
                <h3 className="font-bold text-slate-800 mb-3">
                  Appointment Overview
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100">
                    <div className="flex items-center gap-2 text-blue-600 text-xs mb-2">
                      <CalendarDays size={15} />
                      Total Appointments
                    </div>
                    <p className="text-3xl font-bold text-blue-700">
                      {selectedPatient.total_appointments || 0}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100">
                    <div className="flex items-center gap-2 text-emerald-600 text-xs mb-2">
                      <CheckCircle2 size={15} />
                      Completed
                    </div>
                    <p className="text-3xl font-bold text-emerald-700">
                      {selectedPatient.completed_appointments || 0}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-slate-800">
                      Appointment History
                    </h3>
                    <p className="text-sm text-slate-500 mt-1">
                      Complete record of patient visits
                    </p>
                  </div>

                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <History size={20} />
                  </div>
                </div>

                <div className="space-y-3">
                  {(selectedPatient.appointment_history || []).length === 0 ? (
                    <div className="text-center py-8 rounded-2xl bg-slate-50 text-slate-500 text-sm">
                      No appointment history available.
                    </div>
                  ) : (
                    selectedPatient.appointment_history.map((appointment) => (
                      <div
                        key={appointment.id}
                        className="p-4 rounded-2xl border border-slate-200 hover:border-blue-200 hover:shadow-sm transition-all"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <p className="font-semibold text-slate-800">
                              Appointment #{appointment.id}
                            </p>

                            <p className="text-sm text-slate-500 mt-2 flex items-center gap-2">
                              <CalendarDays size={14} />
                              {formatDateTime(appointment.date)}
                            </p>

                            {appointment.created_at && (
                              <p className="text-xs text-slate-400 mt-2">
                                Booked on {formatDate(appointment.created_at)}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-3">
                            <span className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize ${statusStyle(appointment.status)}`}>
                              {appointment.status}
                            </span>
                            <ArrowUpRight size={17} className="text-slate-300" />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 p-5 flex justify-end">
              <button
                onClick={() => setSelectedPatient(null)}
                className="px-6 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      ), document.body)}
    </div>
  );
}
