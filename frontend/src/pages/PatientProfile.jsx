
import { useEffect, useState } from 'react';
import {
  UserRound,
  Mail,
  Phone,
  Save,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Pencil,
  ShieldCheck,
  HeartPulse,
  MapPin,
  UserRoundPlus
} from 'lucide-react';
import { api } from '../api.js';

const emptyProfile = {
  fullName: '',
  email: '',
  phone: '',
  dateOfBirth: '',
  gender: '',
  bloodGroup: '',
  heightCm: '',
  weightKg: '',
  allergies: '',
  medicalConditions: '',
  currentMedications: '',
  emergencyContactName: '',
  emergencyContactRelationship: '',
  emergencyContactPhone: '',
  address: '',
  city: '',
  state: '',
  pincode: ''
};

const getInitials = (name) =>
  (name || 'Patient')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-medium text-slate-800 outline-none transition focus:border-blue-400 focus:bg-white disabled:opacity-75';

function Field({ label, value, onChange, disabled, type = 'text', placeholder, min, max, step }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      <input
        type={type}
        value={value ?? ''}
        onChange={onChange}
        disabled={disabled}
        placeholder={placeholder}
        min={min}
        max={max}
        step={step}
        className={inputClass}
      />
    </div>
  );
}

function TextAreaField({ label, value, onChange, disabled, placeholder }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      <textarea
        value={value ?? ''}
        onChange={onChange}
        disabled={disabled}
        placeholder={placeholder}
        rows={3}
        className={`${inputClass} resize-y`}
      />
    </div>
  );
}

function SelectField({ label, value, onChange, disabled, options }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      <select
        value={value ?? ''}
        onChange={onChange}
        disabled={disabled}
        className={inputClass}
      >
        <option value="">Select {label.toLowerCase()}</option>
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </div>
  );
}

export default function PatientProfile() {
  const [profile, setProfile] = useState(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);

  const loadProfile = async () => {
    const data = await api('/patient/profile');
    setProfile({
      ...emptyProfile,
      ...data,
      dateOfBirth: data.dateOfBirth
        ? String(data.dateOfBirth).slice(0, 10)
        : '',
      heightCm: data.heightCm ?? '',
      weightKg: data.weightKg ?? ''
    });
  };

  useEffect(() => {
    const load = async () => {
      try {
        await loadProfile();
      } catch (e) {
        setError(e.message || 'Unable to load your profile.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const updateField = (field, value) => {
    setProfile((current) => ({
      ...current,
      [field]: value
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');

    try {
      const updated = await api('/patient/profile', {
        method: 'PUT',
        body: {
          ...profile,
          heightCm: profile.heightCm === '' ? null : Number(profile.heightCm),
          weightKg: profile.weightKg === '' ? null : Number(profile.weightKg)
        }
      });

      setProfile((current) => ({
        ...current,
        ...updated,
        dateOfBirth: updated.dateOfBirth
          ? String(updated.dateOfBirth).slice(0, 10)
          : '',
        heightCm: updated.heightCm ?? '',
        weightKg: updated.weightKg ?? ''
      }));

      setEditing(false);
      setMessage('Your profile has been updated successfully.');
    } catch (e) {
      setError(e.message || 'Unable to save your profile.');
    } finally {
      setSaving(false);
    }
  };

  const cancelEditing = async () => {
    setEditing(false);
    setError('');
    setMessage('');

    try {
      await loadProfile();
    } catch (e) {
      setError(e.message || 'Unable to reload your profile.');
    }
  };

  const importantFields = [
    profile.dateOfBirth,
    profile.gender,
    profile.bloodGroup,
    profile.heightCm,
    profile.weightKg,
    profile.allergies,
    profile.medicalConditions,
    profile.currentMedications
  ];

  const completedFields = importantFields.filter(
    (value) => value !== '' && value !== null && value !== undefined
  ).length;

  const completion = Math.round(
    (completedFields / importantFields.length) * 100
  );

  if (loading) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center">
        <LoaderCircle className="animate-spin text-blue-600" size={32} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-8 sm:px-6">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-wider text-blue-600">
          Account settings
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
          My Profile
        </h1>
        <p className="mt-2 text-slate-500">
          Manage your personal information and health details.
        </p>
      </div>

      <div className="mb-6 overflow-hidden rounded-2xl border border-blue-100 bg-blue-50 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900">
              Complete your health profile
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Keeping these details updated helps doctors understand your health needs.
            </p>
          </div>
          <span className="text-lg font-extrabold text-blue-700">
            {completion}%
          </span>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-blue-100">
          <div
            className="h-full rounded-full bg-blue-600 transition-all"
            style={{ width: `${completion}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-slate-500">
          {completedFields} of {importantFields.length} important health details completed.
          These details are optional and can be updated anytime.
        </p>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-700 to-indigo-600 px-6 py-9 sm:px-9">
          <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />

          <div className="relative flex flex-wrap items-center gap-5">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-white/30 bg-white/20 text-2xl font-extrabold text-white shadow-lg backdrop-blur">
              {getInitials(profile.fullName)}
            </div>

            <div className="text-white">
              <h2 className="text-2xl font-extrabold">
                {profile.fullName || 'Patient'}
              </h2>
              <p className="mt-1 text-sm text-blue-100">
                FlowDesk Patient Account
              </p>
            </div>

            <div className="ml-auto flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white">
              <ShieldCheck size={16} />
              Patient account
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="p-6 sm:p-9">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Profile details
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Keep your information accurate and up to date.
              </p>
            </div>

            {!editing && (
              <button
                type="button"
                onClick={() => {
                  setMessage('');
                  setError('');
                  setEditing(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-blue-200 px-4 py-2.5 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
              >
                <Pencil size={15} />
                Edit profile
              </button>
            )}
          </div>

          {message && (
            <div className="mb-5 flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
              <CheckCircle2 size={18} />
              {message}
            </div>
          )}

          {error && (
            <div className="mb-5 flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm font-medium text-red-700">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          <section className="mb-10">
            <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
              <UserRound className="text-blue-600" size={21} />
              <div>
                <h3 className="font-bold text-slate-900">Personal information</h3>
                <p className="text-xs text-slate-500">Your basic identity and contact details</p>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Full name" value={profile.fullName} disabled={!editing}
                onChange={(e) => updateField('fullName', e.target.value)} />
              <Field label="Email address" value={profile.email} disabled
                onChange={() => {}} />
              <Field label="Phone number" value={profile.phone} disabled={!editing}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="Enter your phone number" />
              <Field label="Date of birth" type="date" value={profile.dateOfBirth}
                disabled={!editing}
                onChange={(e) => updateField('dateOfBirth', e.target.value)} />
              <SelectField label="Gender" value={profile.gender} disabled={!editing}
                onChange={(e) => updateField('gender', e.target.value)}
                options={['Male', 'Female', 'Other', 'Prefer not to say']} />
            </div>
          </section>

          <section className="mb-10">
            <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
              <HeartPulse className="text-rose-500" size={21} />
              <div>
                <h3 className="font-bold text-slate-900">Health information</h3>
                <p className="text-xs text-slate-500">Important details that can help your doctor</p>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <SelectField label="Blood group" value={profile.bloodGroup} disabled={!editing}
                onChange={(e) => updateField('bloodGroup', e.target.value)}
                options={['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']} />
              <Field label="Height (cm)" type="number" min="1" max="300" step="0.1"
                value={profile.heightCm} disabled={!editing}
                onChange={(e) => updateField('heightCm', e.target.value)}
                placeholder="e.g. 170" />
              <Field label="Weight (kg)" type="number" min="1" max="500" step="0.1"
                value={profile.weightKg} disabled={!editing}
                onChange={(e) => updateField('weightKg', e.target.value)}
                placeholder="e.g. 65" />
              <div className="sm:col-span-2">
                <TextAreaField label="Allergies" value={profile.allergies}
                  disabled={!editing}
                  onChange={(e) => updateField('allergies', e.target.value)}
                  placeholder="Mention any known allergies, or write 'None'." />
              </div>
              <div className="sm:col-span-2">
                <TextAreaField label="Existing medical conditions" value={profile.medicalConditions}
                  disabled={!editing}
                  onChange={(e) => updateField('medicalConditions', e.target.value)}
                  placeholder="Mention conditions such as diabetes, asthma, etc." />
              </div>
              <div className="sm:col-span-2">
                <TextAreaField label="Current medications" value={profile.currentMedications}
                  disabled={!editing}
                  onChange={(e) => updateField('currentMedications', e.target.value)}
                  placeholder="List medicines you currently take, if any." />
              </div>
            </div>
          </section>

          <section className="mb-10">
            <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
              <UserRoundPlus className="text-blue-600" size={21} />
              <div>
                <h3 className="font-bold text-slate-900">Emergency contact</h3>
                <p className="text-xs text-slate-500">Someone who can be contacted in an emergency</p>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Contact person's name" value={profile.emergencyContactName}
                disabled={!editing}
                onChange={(e) => updateField('emergencyContactName', e.target.value)}
                placeholder="Full name" />
              <Field label="Relationship" value={profile.emergencyContactRelationship}
                disabled={!editing}
                onChange={(e) => updateField('emergencyContactRelationship', e.target.value)}
                placeholder="e.g. Parent, spouse, sibling" />
              <Field label="Emergency contact phone" type="tel"
                value={profile.emergencyContactPhone} disabled={!editing}
                onChange={(e) => updateField('emergencyContactPhone', e.target.value)}
                placeholder="Phone number" />
            </div>
          </section>

          <section>
            <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
              <MapPin className="text-blue-600" size={21} />
              <div>
                <h3 className="font-bold text-slate-900">Address</h3>
                <p className="text-xs text-slate-500">Your residential address</p>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="Street address" value={profile.address} disabled={!editing}
                  onChange={(e) => updateField('address', e.target.value)}
                  placeholder="House number, street, area" />
              </div>
              <Field label="City" value={profile.city} disabled={!editing}
                onChange={(e) => updateField('city', e.target.value)} />
              <Field label="State" value={profile.state} disabled={!editing}
                onChange={(e) => updateField('state', e.target.value)} />
              <Field label="PIN code" value={profile.pincode} disabled={!editing}
                onChange={(e) => updateField('pincode', e.target.value)}
                placeholder="e.g. 390001" />
            </div>
          </section>

          {editing && (
            <div className="mt-9 flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-6">
              <button
                type="button"
                disabled={saving}
                onClick={cancelEditing}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-60"
              >
                {saving
                  ? <LoaderCircle size={17} className="animate-spin" />
                  : <Save size={17} />}
                {saving ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
