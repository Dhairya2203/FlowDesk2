
import { useEffect, useState } from 'react';
import {
  Building2,
  MapPin,
  Phone,
  Mail,
  Globe,
  Camera,
  Save,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  X,
  ImagePlus,
  FileText
} from 'lucide-react';
import { api } from '../api.js';
import { Badge, Field, readFile } from '../components/ui.jsx';

export default function ClinicProfile({ flash, reload }) {
  const [clinic, setClinic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [photoLoading, setPhotoLoading] = useState(false);

  useEffect(() => {
    let active = true;

    api('/clinic/profile')
      .then((p) => {
        if (!active) return;

        setClinic({
          ...p,
          facilities: Array.isArray(p.facilities)
            ? p.facilities.join(', ')
            : '',
          website: p.website || '',
          photos: Array.isArray(p.photos) ? p.photos : []
        });
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const update = (key, value) => {
    setClinic((current) => ({
      ...current,
      [key]: value
    }));
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const result = await api('/clinic/profile', {
        method: 'PUT',
        body: {
          name: clinic.name,
          category: clinic.category || 'General',
          address: clinic.address,
          city: clinic.city,
          state: clinic.state,
          pincode: clinic.pincode,
          phone: clinic.phone,
          email: clinic.email,
          website: clinic.website,
          description: clinic.description,
          facilities: clinic.facilities
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean),
          photos: clinic.photos,
          lat: Number(clinic.lat),
          lng: Number(clinic.lng)
        }
      });

      flash(
        result.resubmitted
          ? 'Clinic profile saved and resubmitted for review.'
          : 'Clinic profile updated successfully.'
      );

      reload();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const uploadPhotos = async (e) => {
    const files = [...(e.target.files || [])];

    if (!files.length) return;

    setPhotoLoading(true);
    setError('');

    try {
      const remaining = 3 - clinic.photos.length;

      if (remaining <= 0) {
        throw new Error('You can upload a maximum of 3 photographs.');
      }

      const selected = files.slice(0, remaining);
      const uploaded = await Promise.all(
        selected.map((file) => readFile(file, 250 * 1024))
      );

      update('photos', [...clinic.photos, ...uploaded]);
    } catch (e) {
      setError(e.message);
    } finally {
      setPhotoLoading(false);
      e.target.value = '';
    }
  };

  const removePhoto = (index) => {
    update(
      'photos',
      clinic.photos.filter((_, i) => i !== index)
    );
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-36 animate-pulse rounded-3xl bg-slate-100" />
        <div className="h-64 animate-pulse rounded-3xl bg-slate-100" />
        <div className="h-64 animate-pulse rounded-3xl bg-slate-100" />
      </div>
    );
  }

  if (!clinic) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-sm text-red-700">
        {error || 'Unable to load your clinic profile.'}
      </div>
    );
  }

  const inputClass = 'input mt-1 font-normal';

  return (
    <form onSubmit={save} className="space-y-6">

      {/* Profile header */}
      <section className="relative overflow-hidden rounded-3xl border border-blue-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-blue-100/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/3 h-44 w-44 rounded-full bg-violet-100/40 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/20 sm:h-20 sm:w-20">
              <Building2 size={34} />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-flow-blue">
                Clinic settings
              </p>

              <h2 className="mt-1 break-words text-xl font-extrabold text-navy sm:text-2xl">
                {clinic.name}
              </h2>

              <p className="mt-1 text-sm text-navy/50">
                Manage your clinic's public information.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:items-end">
            <span className="text-xs font-semibold text-navy/45">
              Application status
            </span>
            <Badge s={clinic.status} />
          </div>
        </div>
      </section>

      {clinic.status === 'pending' && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <p>
            Your clinic application is pending review. Your profile
            information can still be updated.
          </p>
        </div>
      )}

      {clinic.status === 'rejected' && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <p>
            Your application was rejected.
            {clinic.rejection_reason
              ? ` Reason: ${clinic.rejection_reason}.`
              : ''}
            {' '}Saving your updated profile will resubmit it for review.
          </p>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {/* Basic information */}
      <section className="overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-navy/10 p-5 sm:p-6">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <Building2 size={21} />
          </div>
          <div>
            <h3 className="font-extrabold text-navy">Basic information</h3>
            <p className="mt-1 text-xs text-navy/50">
              Your clinic's name and professional details.
            </p>
          </div>
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
          <Field
            label="Clinic name"
            required
            value={clinic.name || ''}
            onChange={(e) => update('name', e.target.value)}
          />

          <Field
            label="Category"
            required
            placeholder="e.g. General, Dental, Eye Care"
            value={clinic.category || ''}
            onChange={(e) => update('category', e.target.value)}
          />

          <label className="block text-sm font-semibold sm:col-span-2">
            Clinic description
            <textarea
              rows={4}
              maxLength={1000}
              required
              className={inputClass}
              placeholder="Tell patients about your clinic, services and approach to care..."
              value={clinic.description || ''}
              onChange={(e) => update('description', e.target.value)}
            />
            <span className="mt-1 block text-right text-xs font-normal text-navy/40">
              {(clinic.description || '').length}/1000
            </span>
          </label>
        </div>
      </section>

      {/* Contact information */}
      <section className="overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-navy/10 p-5 sm:p-6">
          <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
            <Phone size={21} />
          </div>
          <div>
            <h3 className="font-extrabold text-navy">Contact information</h3>
            <p className="mt-1 text-xs text-navy/50">
              How patients can reach your clinic.
            </p>
          </div>
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
          <Field
            label="Contact phone"
            type="tel"
            required
            value={clinic.phone || ''}
            onChange={(e) => update('phone', e.target.value)}
          />

          <Field
            label="Contact email"
            type="email"
            required
            value={clinic.email || ''}
            onChange={(e) => update('email', e.target.value)}
          />

          <div className="sm:col-span-2">
            <Field
              label="Website (optional)"
              type="url"
              placeholder="https://yourclinic.com"
              value={clinic.website || ''}
              onChange={(e) => update('website', e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Address */}
      <section className="overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-navy/10 p-5 sm:p-6">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <MapPin size={21} />
          </div>
          <div>
            <h3 className="font-extrabold text-navy">Clinic address</h3>
            <p className="mt-1 text-xs text-navy/50">
              Your clinic's physical location.
            </p>
          </div>
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
          <div className="sm:col-span-2">
            <Field
              label="Street address"
              required
              value={clinic.address || ''}
              onChange={(e) => update('address', e.target.value)}
            />
          </div>

          <Field
            label="City"
            required
            value={clinic.city || ''}
            onChange={(e) => update('city', e.target.value)}
          />

          <Field
            label="State"
            required
            value={clinic.state || ''}
            onChange={(e) => update('state', e.target.value)}
          />

          <Field
            label="PIN code"
            required
            maxLength={6}
            value={clinic.pincode || ''}
            onChange={(e) => update('pincode', e.target.value)}
          />

          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Latitude"
              type="number"
              step="any"
              required
              value={clinic.lat ?? ''}
              onChange={(e) => update('lat', e.target.value)}
            />
            <Field
              label="Longitude"
              type="number"
              step="any"
              required
              value={clinic.lng ?? ''}
              onChange={(e) => update('lng', e.target.value)}
            />
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-sky-50 p-3 text-xs leading-relaxed text-sky-800 sm:col-span-2">
            <MapPin size={16} className="mt-0.5 shrink-0" />
            Location coordinates are used to identify your clinic's
            position for location-based discovery.
          </div>
        </div>
      </section>

      {/* Facilities */}
      <section className="overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-navy/10 p-5 sm:p-6">
          <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <h3 className="font-extrabold text-navy">Clinic facilities</h3>
            <p className="mt-1 text-xs text-navy/50">
              Let patients know what facilities are available.
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <label className="block text-sm font-semibold text-navy">
            Facilities
            <textarea
              rows={3}
              className={inputClass}
              placeholder="e.g. Parking, Pharmacy, Wheelchair access, Waiting room"
              value={clinic.facilities}
              onChange={(e) => update('facilities', e.target.value)}
            />
            <span className="mt-2 block text-xs font-normal text-navy/45">
              Separate each facility with a comma. You can add up to 20.
            </span>
          </label>

          <div className="mt-3 flex flex-wrap gap-2">
            {clinic.facilities
              .split(',')
              .map((item) => item.trim())
              .filter(Boolean)
              .map((item, index) => (
                <span
                  key={`${item}-${index}`}
                  className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"
                >
                  {item}
                </span>
              ))}
          </div>
        </div>
      </section>

      {/* Photographs */}
      <section className="overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-navy/10 p-5 sm:p-6">
          <div className="rounded-xl bg-pink-50 p-3 text-pink-600">
            <Camera size={21} />
          </div>
          <div>
            <h3 className="font-extrabold text-navy">Clinic photographs</h3>
            <p className="mt-1 text-xs text-navy/50">
              Show patients what your clinic looks like.
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {clinic.photos.map((photo, index) => (
              <div
                key={index}
                className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-navy/10 bg-slate-50"
              >
                <img
                  src={photo}
                  alt={`Clinic photograph ${index + 1}`}
                  className="h-full w-full object-cover"
                />

                <button
                  type="button"
                  onClick={() => removePhoto(index)}
                  className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-red-600 shadow transition hover:bg-red-50"
                  aria-label={`Remove photograph ${index + 1}`}
                >
                  <X size={16} />
                </button>
              </div>
            ))}

            {clinic.photos.length < 3 && (
              <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/50 text-blue-600 transition hover:border-blue-400 hover:bg-blue-50">
                {photoLoading ? (
                  <LoaderCircle size={25} className="animate-spin" />
                ) : (
                  <ImagePlus size={27} />
                )}
                <span className="mt-2 text-sm font-bold">
                  {photoLoading ? 'Uploading...' : 'Add photograph'}
                </span>
                <span className="mt-1 text-xs text-blue-600/60">
                  {clinic.photos.length}/3 added
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={photoLoading}
                  className="hidden"
                  onChange={uploadPhotos}
                />
              </label>
            )}
          </div>

          <p className="mt-3 text-xs text-navy/45">
            JPG, PNG or WebP. Maximum 250 KB per image and 3 images total.
            Changes are applied when you save your profile.
          </p>
        </div>
      </section>

      {/* Save */}
      <div className="sticky bottom-4 z-10 flex flex-col justify-between gap-3 rounded-2xl border border-navy/10 bg-white/95 p-4 shadow-lg backdrop-blur sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-bold text-navy">Ready to update?</p>
          <p className="mt-1 text-xs text-navy/50">
            Save your changes to update your clinic profile.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving || photoLoading}
          className="btn-primary flex items-center justify-center gap-2"
        >
          {saving ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}
          {saving ? 'Saving profile...' : 'Save changes'}
        </button>
      </div>
    </form>
  );
}
