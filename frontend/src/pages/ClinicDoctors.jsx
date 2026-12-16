
import { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Stethoscope,
  Users,
  IndianRupee,
  BriefcaseMedical,
  Pencil,
  Trash2,
  UserRound,
  LoaderCircle,
  AlertTriangle
} from 'lucide-react';
import { api } from '../api.js';
import { PasswordInput } from './AuthPages.jsx';
import { Modal, Field, Empty, readFile } from '../components/ui.jsx';

export default function ClinicDoctors({ doctors, specs, reload, flash }) {
  const blank = {
    fullName: '',
    qualifications: '',
    experienceYears: 5,
    fee: 500,
    bio: '',
    photoUrl: '',
    specialties: [],
    loginEmail: '',
    loginPassword: ''
  };

  const [form, setForm] = useState(null);
  const [id, setId] = useState(null);
  const [search, setSearch] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('all');
  const [saving, setSaving] = useState(false);
  const [deletingDoctor, setDeletingDoctor] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const specialtyCount = new Set(
    doctors.flatMap((d) => d.specialties || [])
  ).size;

  const filteredDoctors = useMemo(() => {
    const query = search.trim().toLowerCase();

    return doctors.filter((d) => {
      const matchesSearch =
        !query ||
        d.full_name?.toLowerCase().includes(query) ||
        d.qualifications?.toLowerCase().includes(query) ||
        (d.specialties || []).some((s) =>
          s.toLowerCase().includes(query)
        );

      const matchesSpecialty =
        specialtyFilter === 'all' ||
        (d.specialties || []).includes(specialtyFilter);

      return matchesSearch && matchesSpecialty;
    });
  }, [doctors, search, specialtyFilter]);

  const edit = (doctor = null) => {
    setId(doctor?.id || null);

    setForm(doctor ? {
      fullName: doctor.full_name || '',
      qualifications: doctor.qualifications || '',
      experienceYears: doctor.experience_years ?? 0,
      fee: doctor.fee ?? 0,
      bio: doctor.bio || '',
      photoUrl: '',
      specialties: doctor.specialties || [],
      loginEmail: '',
      loginPassword: ''
    } : { ...blank });
  };

  const update = (key, value) => {
    setForm((current) => ({
      ...current,
      [key]: value
    }));
  };

  const toggleSpecialty = (specialty) => {
    setForm((current) => ({
      ...current,
      specialties: current.specialties.includes(specialty)
        ? current.specialties.filter((s) => s !== specialty)
        : [...current.specialties, specialty]
    }));
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      await api(id ? `/clinic/doctors/${id}` : '/clinic/doctors', {
        method: id ? 'PUT' : 'POST',
        body: {
          ...form,
          photoUrl: form.photoUrl || undefined
        }
      });

      flash(id ? 'Doctor updated successfully.' : 'Doctor added successfully.');
      setForm(null);
      reload();
    } catch (error) {
      flash(error.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = (doctor) => {
    setDeletingDoctor(doctor);
  };

  const confirmRemove = async () => {
    if (!deletingDoctor || deleting) return;

    setDeleting(true);

    try {
      await api(`/clinic/doctors/${deletingDoctor.id}`, {
        method: 'DELETE'
      });

      flash('Doctor removed successfully.');
      setDeletingDoctor(null);
      reload();
    } catch (error) {
      flash(error.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-3xl border border-navy/10 bg-white p-6 shadow-sm sm:p-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-flow-blue">
              Team management
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-navy">
              Your doctors
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-navy/55">
              Manage your clinic's doctors, their professional details
              and the services they provide.
            </p>
          </div>

          <button
            type="button"
            onClick={() => edit()}
            className="btn-primary flex items-center justify-center gap-2"
          >
            <Plus size={18} />
            Add doctor
          </button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-navy/10 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-navy/55">Total doctors</p>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Users size={20} />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-navy">
            {doctors.length}
          </p>
          <p className="mt-1 text-xs text-navy/45">Doctors in your clinic</p>
        </div>

        <div className="rounded-2xl border border-navy/10 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-navy/55">Specialties</p>
            <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
              <Stethoscope size={20} />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-navy">
            {specialtyCount}
          </p>
          <p className="mt-1 text-xs text-navy/45">Areas of expertise</p>
        </div>

        <div className="rounded-2xl border border-navy/10 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-navy/55">Average fee</p>
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <IndianRupee size={20} />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-navy">
            ₹{doctors.length
              ? Math.round(
                  doctors.reduce((sum, d) => sum + Number(d.fee || 0), 0) /
                  doctors.length
                ).toLocaleString('en-IN')
              : 0}
          </p>
          <p className="mt-1 text-xs text-navy/45">Consultation fee</p>
        </div>
      </section>

      <section className="rounded-2xl border border-navy/10 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy/40"
            />
            <input
              className="input !pl-12"
              placeholder="Search doctors, qualifications or specialties..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="input sm:w-56"
            value={specialtyFilter}
            onChange={(e) => setSpecialtyFilter(e.target.value)}
            aria-label="Filter by specialty"
          >
            <option value="all">All specialties</option>
            {specs.map((s) => (
              <option key={s.id} value={s.name}>{s.name}</option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-navy/50">
          <span>
            Showing {filteredDoctors.length} of {doctors.length} doctors
          </span>
          {(search || specialtyFilter !== 'all') && (
            <button
              type="button"
              className="font-semibold text-flow-blue hover:underline"
              onClick={() => {
                setSearch('');
                setSpecialtyFilter('all');
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {doctors.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-navy/20 bg-white p-10 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Stethoscope size={28} />
          </div>
          <h3 className="mt-4 text-lg font-bold text-navy">
            No doctors added yet
          </h3>
          <p className="mx-auto mt-2 max-w-sm text-sm text-navy/55">
            Add your first doctor to start managing your clinic's team
            and accepting appointments.
          </p>
          <button
            type="button"
            className="btn-primary mt-5"
            onClick={() => edit()}
          >
            <Plus size={17} className="mr-2 inline" />
            Add your first doctor
          </button>
        </div>
      ) : filteredDoctors.length === 0 ? (
        <Empty>No doctors match your search or selected specialty.</Empty>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredDoctors.map((doctor) => (
            <article
              key={doctor.id}
              className="group overflow-hidden rounded-2xl border border-navy/10 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
            >
              <div className="h-1.5 bg-gradient-to-r from-blue-600 via-indigo-500 to-violet-500" />

              <div className="p-5">
                <div className="flex items-start gap-4">
                  {doctor.photo_url ? (
                    <img
                      src={doctor.photo_url}
                      alt={doctor.full_name}
                      className="h-16 w-16 shrink-0 rounded-2xl border border-navy/10 object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                      <UserRound size={28} />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <h3 className="break-words font-extrabold text-navy">
                      {doctor.full_name}
                    </h3>
                    <p className="mt-1 text-sm text-navy/55">
                      {doctor.qualifications || 'Qualifications not provided'}
                    </p>
                    <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <BriefcaseMedical size={14} />
                      {doctor.experience_years ?? 0} years experience
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                  <span className="text-xs font-medium text-navy/55">
                    Consultation fee
                  </span>
                  <span className="font-extrabold text-navy">
                    ₹{Number(doctor.fee || 0).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="mt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-navy/45">
                    Specialties
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {(doctor.specialties || []).length ? (
                      doctor.specialties.map((specialty) => (
                        <span
                          key={specialty}
                          className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700"
                        >
                          {specialty}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-navy/40">
                        No specialties added
                      </span>
                    )}
                  </div>
                </div>

                {doctor.bio && (
                  <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-navy/55">
                    {doctor.bio}
                  </p>
                )}

                <div className="mt-5 flex gap-2 border-t border-navy/10 pt-4">
                  <button
                    type="button"
                    onClick={() => edit(doctor)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-3 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => remove(doctor)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-100 bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                  >
                    <Trash2 size={15} />
                    Remove
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {form && (
        <Modal
          title={id ? 'Edit doctor details' : 'Add a new doctor'}
          onClose={() => !saving && setForm(null)}
        >
          <form onSubmit={save} className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
            <div className="rounded-xl bg-blue-50 p-3">
              <p className="text-sm font-semibold text-blue-800">
                Professional information
              </p>
              <p className="mt-1 text-xs text-blue-700/75">
                Enter the doctor's details as they should appear to patients.
              </p>
            </div>

            <Field
              label="Full name"
              required
              value={form.fullName}
              onChange={(e) => update('fullName', e.target.value)}
            />

            <Field
              label="Qualifications"
              value={form.qualifications}
              placeholder="e.g. MBBS, MD"
              onChange={(e) => update('qualifications', e.target.value)}
            />

            <div className="grid grid-cols-2 gap-3">
              <Field
                label="Experience (years)"
                type="number"
                min="0"
                value={form.experienceYears}
                onChange={(e) => update('experienceYears', e.target.value)}
              />
              <Field
                label="Consultation fee (₹)"
                type="number"
                min="0"
                value={form.fee}
                onChange={(e) => update('fee', e.target.value)}
              />
            </div>

            <label className="block text-sm font-semibold">
              Biography
              <textarea
                rows={3}
                className="input mt-1 font-normal"
                placeholder="A short introduction about the doctor..."
                value={form.bio}
                onChange={(e) => update('bio', e.target.value)}
              />
            </label>

            <div>
              <p className="text-sm font-semibold text-navy">Specialties</p>
              <p className="mt-1 text-xs text-navy/50">
                Select all specialties that apply.
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {specs.map((specialty) => {
                  const selected = form.specialties.includes(specialty.name);

                  return (
                    <button
                      type="button"
                      key={specialty.id}
                      onClick={() => toggleSpecialty(specialty.name)}
                      className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${
                        selected
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-navy/15 bg-white text-navy/65 hover:border-blue-300 hover:bg-blue-50'
                      }`}
                    >
                      {selected ? '✓ ' : '+ '}
                      {specialty.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {!id && (
              <>
                <div className="border-t border-navy/10 pt-4">
                  <p className="text-sm font-semibold text-navy">
                    Doctor login credentials
                  </p>
                  <p className="mt-1 text-xs text-navy/50">
                    These credentials will allow the doctor to access their dashboard.
                  </p>
                </div>

                <Field
                  label="Doctor login email"
                  type="email"
                  required
                  value={form.loginEmail}
                  onChange={(e) => update('loginEmail', e.target.value)}
                />

                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Initial password
                  </label>
                  <PasswordInput
                    placeholder="Minimum 8 characters"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    value={form.loginPassword}
                    onChange={(e) => update('loginPassword', e.target.value)}
                  />
                </div>
              </>
            )}

            <div className="border-t border-navy/10 pt-4">
              <label className="block text-sm font-semibold">
                Profile photo
                <span className="mt-1 block text-xs font-normal text-navy/50">
                  JPG, PNG or WebP · Maximum 250 KB
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="mt-2 block w-full text-sm font-normal"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;

                    try {
                      update('photoUrl', await readFile(file, 250 * 1024));
                    } catch (error) {
                      flash(error.message);
                    }
                  }}
                />
              </label>

              {form.photoUrl && (
                <img
                  src={form.photoUrl}
                  alt="New doctor profile preview"
                  className="mt-3 h-16 w-16 rounded-xl object-cover"
                />
              )}
            </div>

            <div className="flex gap-3 border-t border-navy/10 pt-4">
              <button
                type="button"
                onClick={() => setForm(null)}
                disabled={saving}
                className="btn-ghost flex-1"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving || !form.specialties.length}
                className="btn-primary flex flex-1 items-center justify-center gap-2"
              >
                {saving && <LoaderCircle size={16} className="animate-spin" />}
                {saving ? 'Saving...' : id ? 'Save changes' : 'Add doctor'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deletingDoctor && (
        <Modal
          title="Remove doctor?"
          onClose={() => !deleting && setDeletingDoctor(null)}
        >
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <AlertTriangle size={30} />
            </div>

            <h3 className="mt-4 text-lg font-extrabold text-navy">
              Are you sure?
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-navy/60">
              You are about to remove{' '}
              <span className="font-bold text-navy">
                {deletingDoctor.full_name}
              </span>{' '}
              from your clinic.
            </p>

            <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3 text-left text-sm text-red-700">
              Their upcoming appointments will also be cancelled.
              This action cannot be undone.
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeletingDoctor(null)}
                className="btn-ghost flex-1"
              >
                Keep doctor
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={confirmRemove}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    Removing...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Remove doctor
                  </>
                )}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
