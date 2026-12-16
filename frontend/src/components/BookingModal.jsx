
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

const iso = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

export default function BookingModal({ doctor, onClose }) {
  const { user } = useAuth();

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const [date, setDate] = useState(iso(1));
  const [slots, setSlots] = useState(null);
  const [slot, setSlot] = useState(null);

  const [f, setF] = useState({
    patientName: '',
    phone: '',
    email: user?.email || '',
    patientDateOfBirth: '',
    patientGender: '',
    patientBloodGroup: '',
    patientHeightCm: '',
    patientWeightKg: '',
    patientAllergies: '',
    patientMedicalConditions: '',
    patientCurrentMedications: ''
  });

  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  const updateField = (field, value) => {
    setF((previous) => ({ ...previous, [field]: value }));
  };

  const load = () => {
    setSlots(null);
    setSlot(null);
    api(`/doctors/${doctor.id}/slots?date=${date}`)
      .then(setSlots)
      .catch((e) => setErr(e.message));
  };

  useEffect(load, [date]);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');

    if (!slot) {
      setErr('Please select an available time.');
      return;
    }

    setBusy(true);

    try {
      setDone(await api('/appointments', {
        method: 'POST',
        body: {
          slotId: slot.id,
          ...f
        }
      }));
    } catch (x) {
      setErr(x.message);
      load();
    } finally {
      setBusy(false);
    }
  };

  const t = (s) =>
    new Date(s).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });

  const inputClass = 'input mt-1 w-full';

  return (
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-navy/40 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-3xl bg-white p-6 shadow-xl">

        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-extrabold">
              Book with {doctor.full_name}
            </h2>
            <p className="text-sm text-navy/70">
              {doctor.clinic_name}, {doctor.city} · ₹{doctor.fee}
            </p>
          </div>

          <button onClick={onClose} aria-label="Close">
            <X />
          </button>
        </div>

        {done ? (
          <div className="mt-6 text-center">
            <h3 className="text-lg font-bold">Appointment requested</h3>
            <p className="mt-1 text-navy/70">
              Reference #{done.id}. Status: {done.status}. The clinic will confirm it.
            </p>

            {!user && (
              <p className="mt-3 text-sm">
                Want to track or reschedule it?{' '}
                <Link className="font-semibold text-flow-blue" to="/register">
                  Create an account
                </Link>{' '}
                and book while logged in.
              </p>
            )}

            <button className="btn-primary mt-5" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-5 space-y-4">

            <div>
              <label className="block text-sm font-semibold">
                Appointment date
                <input
                  type="date"
                  min={iso(0)}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={inputClass}
                />
              </label>
            </div>

            <div>
              <p className="text-sm font-semibold">Available times</p>

              {slots === null ? (
                <p className="mt-2 text-sm text-navy/60">
                  Loading times…
                </p>
              ) : slots.length === 0 ? (
                <p className="mt-2 text-sm text-navy/60">
                  No free times on this date. Try another day.
                </p>
              ) : (
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {slots.map((s) => (
                    <button
                      type="button"
                      key={s.id}
                      onClick={() => setSlot(s)}
                      className={`rounded-xl border px-2 py-2 text-sm ${
                        slot?.id === s.id
                          ? 'border-flow-blue bg-flow-blue text-white'
                          : 'border-navy/15'
                      }`}
                    >
                      {t(s.starts_at)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-navy/10 pt-4">
              <h3 className="font-bold text-navy">Your details</h3>

              <div className="mt-3 space-y-3">
                <input
                  required
                  className={inputClass}
                  placeholder="Full name"
                  value={f.patientName}
                  onChange={(e) => updateField('patientName', e.target.value)}
                />

                <input
                  required
                  className={inputClass}
                  placeholder="Contact number"
                  value={f.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                />

                <input
                  required
                  type="email"
                  className={inputClass}
                  placeholder="Email address"
                  value={f.email}
                  onChange={(e) => updateField('email', e.target.value)}
                />
              </div>
            </div>

            {!user && (
              <details className="group rounded-2xl border border-navy/10 p-4">
                <summary className="cursor-pointer list-none font-bold text-navy">
                  <div className="flex items-center justify-between gap-2">
                    <span>Health information</span>
                    <span className="text-xs font-medium text-navy/50">
                      Optional · Tap to expand
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-normal text-navy/60">
                    Help the doctor understand your health before your visit.
                  </p>
                </summary>

                <div className="mt-4 space-y-3">

                  <label className="block text-sm font-medium">
                    Date of birth
                    <input
                      type="date"
                      max={iso(0)}
                      className={inputClass}
                      value={f.patientDateOfBirth}
                      onChange={(e) => updateField('patientDateOfBirth', e.target.value)}
                    />
                  </label>

                  <label className="block text-sm font-medium">
                    Gender
                    <select
                      className={inputClass}
                      value={f.patientGender}
                      onChange={(e) => updateField('patientGender', e.target.value)}
                    >
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </label>

                  <label className="block text-sm font-medium">
                    Blood group
                    <select
                      className={inputClass}
                      value={f.patientBloodGroup}
                      onChange={(e) => updateField('patientBloodGroup', e.target.value)}
                    >
                      <option value="">Select blood group</option>
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => (
                        <option key={group} value={group}>{group}</option>
                      ))}
                      <option value="Unknown">Don't know</option>
                    </select>
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="block text-sm font-medium">
                      Height (cm)
                      <input
                        type="number"
                        min="1"
                        max="300"
                        step="0.1"
                        className={inputClass}
                        placeholder="e.g. 170"
                        value={f.patientHeightCm}
                        onChange={(e) => updateField('patientHeightCm', e.target.value)}
                      />
                    </label>

                    <label className="block text-sm font-medium">
                      Weight (kg)
                      <input
                        type="number"
                        min="1"
                        max="500"
                        step="0.1"
                        className={inputClass}
                        placeholder="e.g. 65"
                        value={f.patientWeightKg}
                        onChange={(e) => updateField('patientWeightKg', e.target.value)}
                      />
                    </label>
                  </div>

                  <label className="block text-sm font-medium">
                    Allergies
                    <textarea
                      rows="2"
                      className={inputClass}
                      placeholder="Mention any known allergies"
                      value={f.patientAllergies}
                      onChange={(e) => updateField('patientAllergies', e.target.value)}
                    />
                  </label>

                  <label className="block text-sm font-medium">
                    Existing medical conditions
                    <textarea
                      rows="2"
                      className={inputClass}
                      placeholder="e.g. Diabetes, asthma, hypertension"
                      value={f.patientMedicalConditions}
                      onChange={(e) => updateField('patientMedicalConditions', e.target.value)}
                    />
                  </label>

                  <label className="block text-sm font-medium">
                    Current medications
                    <textarea
                      rows="2"
                      className={inputClass}
                      placeholder="Mention medicines you currently take"
                      value={f.patientCurrentMedications}
                      onChange={(e) => updateField('patientCurrentMedications', e.target.value)}
                    />
                  </label>

                  <p className="text-xs text-navy/50">
                    These details are optional. Only share information you are comfortable providing to the doctor handling this appointment.
                  </p>
                </div>
              </details>
            )}

            {err && (
              <p role="alert" className="text-sm text-red-600">
                {err}
              </p>
            )}

            <button
              className="btn-primary w-full"
              disabled={!slot || busy}
            >
              {busy ? 'Booking…' : 'Confirm booking'}
            </button>

          </form>
        )}
      </div>
    </div>
  );
}
