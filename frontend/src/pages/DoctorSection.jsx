
import { useEffect, useState } from 'react';
import {
  UserRound,
  BriefcaseBusiness,
  IndianRupee,
  Star,
  MapPin,
  Building2,
  Stethoscope,
  LoaderCircle,
  AlertCircle,
  Award,
  Clock3,
  Pencil,
  X,
  Camera,
  Save,
  CheckCircle2,
  Upload,
  Plus,
  Trash2
} from 'lucide-react';
import { api } from '../api.js';

const emptyForm = {
  fullName: '',
  qualifications: '',
  experienceYears: '',
  fee: '',
  bio: '',
  photoUrl: '',
  specialties: []
};

export default function DoctorSection() {
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [specialtyOptions, setSpecialtyOptions] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');
  const [photoError, setPhotoError] = useState('');

  async function loadProfile() {
    const response = await api('/doctor/me');
    const data = response?.data ?? response;
    setDoctor(data);
  }

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        setLoading(true);
        setError('');

        const [profileResponse, specialtyResponse] = await Promise.all([
          api('/doctor/me'),
          api('/doctors/specialties')
        ]);

        if (!active) return;

        setDoctor(profileResponse?.data ?? profileResponse);

        const options = specialtyResponse?.data ?? specialtyResponse;
        setSpecialtyOptions(Array.isArray(options) ? options : []);
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load your profile.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  function openEditor() {
    setForm({
      fullName: doctor.fullName || '',
      qualifications: doctor.qualifications || '',
      experienceYears: doctor.experienceYears ?? 0,
      fee: doctor.fee ?? 0,
      bio: doctor.bio || '',
      photoUrl: doctor.photoUrl || '',
      specialties: doctor.specialties || []
    });

    setSaveError('');
    setSaveSuccess('');
    setPhotoError('');
    setEditing(true);
  }

  function closeEditor() {
    if (saving) return;
    setEditing(false);
    setSaveError('');
    setPhotoError('');
  }

  function updateField(field, value) {
    setForm(previous => ({
      ...previous,
      [field]: value
    }));
  }

  function toggleSpecialty(name) {
    setForm(previous => {
      const selected = previous.specialties.includes(name);

      if (selected) {
        return {
          ...previous,
          specialties: previous.specialties.filter(item => item !== name)
        };
      }

      if (previous.specialties.length >= 4) {
        return previous;
      }

      return {
        ...previous,
        specialties: [...previous.specialties, name]
      };
    });
  }

  async function handlePhotoChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    setPhotoError('');

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
  setPhotoError('Only JPG, PNG and WebP images are supported.');
  event.target.value = '';
  return;
}

    if (file.size > 200 * 1024) {
  setPhotoError('Image size must be below 200 KB.');
      event.target.value = '';
      return;
    }

    try {
      const reader = new FileReader();

      reader.onload = () => {
        updateField('photoUrl', reader.result);
      };

      reader.onerror = () => {
        setPhotoError('Unable to read this image.');
      };

      reader.readAsDataURL(file);
    } catch {
      setPhotoError('Unable to process this image.');
    }

    event.target.value = '';
  }

  async function saveProfile(event) {
    event.preventDefault();

    setSaveError('');
    setSaveSuccess('');

    if (form.fullName.trim().length < 2) {
      setSaveError('Please enter your full name.');
      return;
    }

    if (
      !Number.isInteger(Number(form.experienceYears)) ||
      Number(form.experienceYears) < 0 ||
      Number(form.experienceYears) > 70
    ) {
      setSaveError('Experience must be between 0 and 70 years.');
      return;
    }

    if (
      !Number.isInteger(Number(form.fee)) ||
      Number(form.fee) < 0 ||
      Number(form.fee) > 100000
    ) {
      setSaveError('Consultation fee must be between ₹0 and ₹1,00,000.');
      return;
    }

    if (!form.specialties.length) {
      setSaveError('Please select at least one specialty.');
      return;
    }

    if (form.specialties.length > 4) {
      setSaveError('You can select a maximum of 4 specialties.');
      return;
    }

    try {
      setSaving(true);

      await api('/doctor/profile', {
        method: 'PUT',
        body: {
          fullName: form.fullName.trim(),
          qualifications: form.qualifications,
          experienceYears: Number(form.experienceYears),
          fee: Number(form.fee),
          bio: form.bio,
          photoUrl: form.photoUrl,
          specialties: form.specialties
        }
      });

      await loadProfile();

      setSaveSuccess('Your profile has been updated successfully.');
      setEditing(false);
    } catch (err) {
      setSaveError(err.message || 'Unable to update your profile.');
    } finally {
      setSaving(false);
    }
  }

  const displayName = (doctor?.fullName || 'Doctor')
  .replace(/^Dr\.?\s*/i, '')
  .trim();

const initials = displayName
  .split(' ')
  .filter(Boolean)
  .map(word => word[0])
  .slice(0, 2)
  .join('')
  .toUpperCase();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex items-center gap-3 text-blue-600">
          <LoaderCircle size={25} className="animate-spin" />
          <span className="font-medium">Loading your profile...</span>
        </div>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8">
        <div className="bg-white border border-red-100 rounded-2xl p-7 flex items-center gap-4">
          <AlertCircle className="text-red-500 shrink-0" size={25} />
          <div>
            <h2 className="font-semibold text-slate-800">
              Couldn't load your profile
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {error || 'Please try again later.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const stats = [
    {
      label: 'Experience',
      value: `${doctor.experienceYears ?? 0} Years`,
      icon: BriefcaseBusiness,
      color: 'blue'
    },
    {
      label: 'Consultation Fee',
      value: `₹${Number(doctor.fee || 0).toLocaleString('en-IN')}`,
      icon: IndianRupee,
      color: 'emerald'
    },
    {
      label: 'Patient Rating',
      value: Number(doctor.rating || 0).toFixed(1),
      icon: Star,
      color: 'amber'
    },
    {
      label: 'Total Reviews',
      value: Number(doctor.reviewCount || 0).toLocaleString('en-IN'),
      icon: Award,
      color: 'violet'
    }
  ];

  const colorStyles = {
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    violet: 'bg-violet-50 text-violet-600'
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 space-y-7">

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">
            My Profile
          </h1>
          <p className="text-slate-500 mt-1">
            Manage your professional identity and clinic information.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-100 px-4 py-2 text-sm font-medium text-blue-700">
            <UserRound size={16} />
            Doctor Account
          </div>

          <button
            onClick={openEditor}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 text-sm font-semibold shadow-lg shadow-blue-200/60 transition-all hover:-translate-y-0.5"
          >
            <Pencil size={16} />
            Edit Profile
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-emerald-700">
          <CheckCircle2 size={20} />
          <p className="text-sm font-medium">{saveSuccess}</p>
          <button
            onClick={() => setSaveSuccess('')}
            className="ml-auto text-emerald-600 hover:text-emerald-800"
          >
            <X size={18} />
          </button>
        </div>
      )}

      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-7 sm:p-10 shadow-lg shadow-blue-200/50">
        <div className="absolute -right-16 -top-20 w-72 h-72 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute right-32 -bottom-32 w-64 h-64 rounded-full bg-indigo-300/20 blur-2xl" />

        <div className="relative flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="w-28 h-28 rounded-3xl bg-white/15 border border-white/30 shadow-xl flex items-center justify-center overflow-hidden shrink-0">
            {doctor.photoUrl ? (
              <img
                src={doctor.photoUrl}
                alt={doctor.fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-3xl font-bold text-white">
                {initials}
              </span>
            )}
          </div>

          <div className="text-center sm:text-left text-white min-w-0 pt-1">
            <p className="text-blue-100 text-sm font-medium mb-2">
              PROFESSIONAL PROFILE
            </p>

            <h2 className="text-2xl sm:text-3xl font-bold">
              {displayName}
            </h2>

            <p className="text-blue-100 mt-2">
              {doctor.qualifications || 'Medical Professional'}
            </p>

            <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-5">
              {(doctor.specialties || []).map(specialty => (
                <span
                  key={specialty}
                  className="px-3 py-1.5 rounded-full bg-white/15 border border-white/20 text-xs font-medium"
                >
                  {specialty}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(item => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500 font-medium">
                  {item.label}
                </p>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorStyles[item.color]}`}>
                  <Icon size={19} />
                </div>
              </div>

              <p className="text-2xl font-bold text-slate-800 mt-4">
                {item.value}
                {item.label === 'Patient Rating' && (
                  <Star size={16} className="inline ml-1 mb-1 fill-amber-400 text-amber-400" />
                )}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        <div className="xl:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <UserRound size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">
                Professional Information
              </h3>
              <p className="text-sm text-slate-500">
                Your medical background and introduction.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Full Name
              </p>
              <p className="font-semibold text-slate-800">
                {displayName}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Qualifications
              </p>
              <p className="font-semibold text-slate-800">
                {doctor.qualifications || 'Not provided'}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Experience
              </p>
              <p className="font-semibold text-slate-800">
                {doctor.experienceYears ?? 0} years
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Consultation Fee
              </p>
              <p className="font-semibold text-slate-800">
                ₹{Number(doctor.fee || 0).toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <div className="mt-7 pt-6 border-t border-slate-100">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              About Me
            </p>
            <p className="text-sm leading-7 text-slate-600 whitespace-pre-line">
              {doctor.bio || 'No professional introduction has been added yet.'}
            </p>
          </div>

          <div className="mt-7 pt-6 border-t border-slate-100">
            <div className="flex items-center gap-2 mb-4">
              <Stethoscope size={18} className="text-blue-600" />
              <h4 className="font-semibold text-slate-800">
                Specialties
              </h4>
            </div>

            <div className="flex flex-wrap gap-2">
              {doctor.specialties?.length ? (
                doctor.specialties.map(specialty => (
                  <span
                    key={specialty}
                    className="px-3 py-2 rounded-xl bg-blue-50 text-blue-700 text-sm font-medium border border-blue-100"
                  >
                    {specialty}
                  </span>
                ))
              ) : (
                <p className="text-sm text-slate-400">
                  No specialties added.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 shadow-sm h-fit">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Building2 size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">
                Clinic Details
              </h3>
              <p className="text-sm text-slate-500">
                Your associated clinic.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Clinic Name
              </p>
              <p className="font-semibold text-slate-800">
                {doctor.clinic?.name || 'Not provided'}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Address
              </p>
              <div className="flex items-start gap-2 text-sm text-slate-600">
                <MapPin size={17} className="text-blue-600 shrink-0 mt-0.5" />
                <span>
                  {doctor.clinic?.address || 'Address not provided'}
                </span>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                City
              </p>
              <p className="font-medium text-slate-700">
                {doctor.clinic?.city || 'Not provided'}
              </p>
            </div>

            <div className="pt-5 border-t border-slate-100">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Clock3 size={16} className="text-blue-600" />
                <span>Clinic association active</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-blue-50/70 border border-blue-100 rounded-2xl p-5 flex items-start gap-3">
        <AlertCircle size={19} className="text-blue-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-blue-900 text-sm">
            Profile information
          </p>
          <p className="text-sm text-blue-700 mt-1 leading-6">
            Your professional details can be edited here. Your ratings,
            reviews and clinic association remain protected.
          </p>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6">
          <button
            type="button"
            aria-label="Close editor"
            onClick={closeEditor}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
          />

          <div className="relative w-full max-w-3xl max-h-[92vh] overflow-hidden rounded-3xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 sm:px-8 py-5 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Edit Professional Profile
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Update the information displayed to patients.
                </p>
              </div>

              <button
                type="button"
                onClick={closeEditor}
                disabled={saving}
                className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={saveProfile} className="flex flex-col max-h-[calc(92vh-85px)]">
              <div className="overflow-y-auto px-6 sm:px-8 py-6 space-y-6">

                <div className="flex flex-col sm:flex-row items-center gap-5 rounded-2xl bg-slate-50 border border-slate-200 p-5">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden bg-blue-100 flex items-center justify-center shrink-0">
                    {form.photoUrl ? (
                      <img
                        src={form.photoUrl}
                        alt="Profile preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <UserRound size={35} className="text-blue-600" />
                    )}
                  </div>

                  <div className="text-center sm:text-left">
                    <h3 className="font-semibold text-slate-800">
                      Profile Photograph
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      JPG, PNG or other image formats. Maximum 5 MB.
                    </p>

                    <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-3">
                      <label className="cursor-pointer inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-sm font-medium transition">
                        <Camera size={15} />
                        Upload Photo
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={handlePhotoChange}
                        />
                      </label>

                      {form.photoUrl && (
                        <button
                          type="button"
                          onClick={() => updateField('photoUrl', '')}
                          className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-600 px-4 py-2 text-sm font-medium transition"
                        >
                          <Trash2 size={15} />
                          Remove
                        </button>
                      )}
                    </div>

                    {photoError && (
                      <p className="text-xs text-red-600 mt-2">{photoError}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Full Name
                    </label>
                    <input
                      required
                      minLength={2}
                      maxLength={100}
                      value={form.fullName}
                      onChange={e => updateField('fullName', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Qualifications
                    </label>
                    <input
                      maxLength={200}
                      value={form.qualifications}
                      onChange={e => updateField('qualifications', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                      placeholder="e.g. MBBS, MD"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Experience (Years)
                    </label>
                    <input
                      required
                      type="number"
                      min="0"
                      max="70"
                      step="1"
                      value={form.experienceYears}
                      onChange={e => updateField('experienceYears', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Consultation Fee (₹)
                    </label>
                    <input
                      required
                      type="number"
                      min="0"
                      max="100000"
                      step="1"
                      value={form.fee}
                      onChange={e => updateField('fee', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                      placeholder="Enter consultation fee"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Professional Bio
                  </label>
                  <textarea
                    rows={5}
                    maxLength={1000}
                    value={form.bio}
                    onChange={e => updateField('bio', e.target.value)}
                    className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition"
                    placeholder="Tell patients about your experience, approach and professional background..."
                  />
                  <p className="text-xs text-slate-400 text-right mt-1">
                    {form.bio.length}/1000 characters
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700">
                        Specialties
                      </label>
                      <p className="text-xs text-slate-500 mt-1">
                        Select between 1 and 4 specialties.
                      </p>
                    </div>

                    <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-full">
                      {form.specialties.length}/4 selected
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {specialtyOptions.map(item => {
                      const selected = form.specialties.includes(item.name);

                      return (
                        <button
                          type="button"
                          key={item.id}
                          onClick={() => toggleSpecialty(item.name)}
                          className={`flex items-center gap-3 text-left rounded-xl border px-4 py-3 text-sm font-medium transition ${
                            selected
                              ? 'bg-blue-50 border-blue-300 text-blue-700'
                              : 'bg-white border-slate-200 text-slate-600 hover:border-blue-200 hover:bg-slate-50'
                          }`}
                        >
                          <span className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                            selected
                              ? 'bg-blue-600 border-blue-600 text-white'
                              : 'border-slate-300'
                          }`}>
                            {selected && <CheckCircle2 size={14} />}
                          </span>
                          {item.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {saveError && (
                  <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">
                    <AlertCircle size={18} className="shrink-0 mt-0.5" />
                    <p className="text-sm">{saveError}</p>
                  </div>
                )}

              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 px-6 sm:px-8 py-5 border-t border-slate-100 bg-slate-50">
                <button
                  type="button"
                  onClick={closeEditor}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 px-5 py-3 text-sm font-semibold transition disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 text-sm font-semibold shadow-lg shadow-blue-200/60 transition disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Saving Changes...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
