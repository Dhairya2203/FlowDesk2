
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
  ShieldCheck
} from 'lucide-react';
import { api } from '../api.js';

const getInitials = (name) =>
  (name || 'Patient')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

export default function PatientProfile() {
  const [profile, setProfile] = useState({
    fullName: '',
    email: '',
    phone: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await api('/patient/profile');
        setProfile({
          fullName: data.fullName || '',
          email: data.email || '',
          phone: data.phone || ''
        });
      } catch (e) {
        setError(e.message || 'Unable to load your profile.');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');

    try {
      const updated = await api('/patient/profile', {
        method: 'PUT',
        body: {
          fullName: profile.fullName,
          phone: profile.phone
        }
      });

      setProfile((current) => ({
        ...current,
        fullName: updated.fullName,
        phone: updated.phone || ''
      }));

      setEditing(false);
      setMessage('Your profile has been updated successfully.');
    } catch (e) {
      setError(e.message || 'Unable to save your profile.');
    } finally {
      setSaving(false);
    }
  };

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
          Manage your personal information and account details.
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
          <div className="mb-7 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Personal information
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Keep your contact details up to date.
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

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Full name
              </label>
              <div className="relative">
                <UserRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  required
                  minLength={2}
                  maxLength={100}
                  disabled={!editing}
                  value={profile.fullName}
                  onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm font-medium text-slate-800 outline-none transition focus:border-blue-400 focus:bg-white disabled:opacity-75"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  disabled
                  value={profile.email}
                  className="w-full rounded-xl border border-slate-200 bg-slate-100 py-3.5 pl-12 pr-4 text-sm font-medium text-slate-500 outline-none"
                />
              </div>
              <p className="mt-2 text-xs text-slate-400">
                Email address cannot be changed here.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Phone number
              </label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  disabled={!editing}
                  type="tel"
                  maxLength={20}
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  placeholder="Enter your phone number"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm font-medium text-slate-800 outline-none transition focus:border-blue-400 focus:bg-white disabled:opacity-75"
                />
              </div>
            </div>
          </div>

          {editing && (
            <div className="mt-9 flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-6">
              <button
                type="button"
                disabled={saving}
                onClick={async () => {
                  setEditing(false);
                  setError('');
                  const data = await api('/patient/profile');
                  setProfile({
                    fullName: data.fullName || '',
                    email: data.email || '',
                    phone: data.phone || ''
                  });
                }}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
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
