
import { Link, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  Star,
  BadgeCheck,
  MapPin,
  Clock3,
  Wallet,
  Building2,
  Phone,
  Mail,
  Globe,
  Stethoscope,
  CalendarCheck,
  ArrowLeft,
  LocateFixed,
  Route,
} from 'lucide-react';

import MapView from '../components/MapView.jsx';
import BookingModal from '../components/BookingModal.jsx';
import { api } from '../api.js';

export default function DoctorProfile() {
  const { id } = useParams();

  const [userLocation, setUserLocation] = useState(null);
  const [locationStatus, setLocationStatus] = useState('idle');
  const [locationError, setLocationError] = useState('');
  const [showRoute, setShowRoute] = useState(false);
  const [routeStatus, setRouteStatus] = useState('');

  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const [book, setBook] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);

  const findMyLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Your browser does not support location detection.');
      return;
    }

    setLocationStatus('loading');
    setLocationError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocationStatus('success');
        setShowRoute(false);
        setRouteStatus('');
      },
      (error) => {
        setLocationStatus('idle');

        if (error.code === error.PERMISSION_DENIED) {
          setLocationError(
            'Location permission was denied. Please allow location access in your browser.'
          );
        } else if (error.code === error.TIMEOUT) {
          setLocationError('Location request timed out. Please try again.');
        } else {
          setLocationError('Unable to detect your location. Please try again.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  useEffect(() => {
    let cancelled = false;

    setD(null);
    setErr('');
    setPhotoFailed(false);

    api(`/doctors/${id}`)
      .then((data) => {
        if (!cancelled) setD(data);
      })
      .catch((e) => {
        if (!cancelled) setErr(e.message || 'Unable to load doctor profile.');
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (err) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-navy">
          Unable to load this profile
        </h2>
        <p className="mt-2 text-navy/60">{err}</p>
      </div>
    );
  }

  if (!d) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
        <div className="h-64 animate-pulse rounded-3xl bg-slate-100" />
        <div className="h-48 animate-pulse rounded-3xl bg-slate-100" />
      </div>
    );
  }

  const clinic = d.clinic || {};
  const specialties = d.specialties || [];
  const reviews = d.reviews || [];
  const photos = Array.isArray(clinic.photos) ? clinic.photos : [];

  const initials = (d.full_name || 'Doctor')
    .replace(/^Dr\.?\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const rating = Number(d.rating || 0).toFixed(1);

  const clinicAddress = [
    clinic.address || d.address,
    clinic.city || d.city,
    clinic.state,
    clinic.pincode,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <Link
          to={`/search${
            (() => {
              try {
                return (
                  JSON.parse(
                    sessionStorage.getItem('flowdeskSearchReturn') || '{}'
                  ).search || ''
                );
              } catch {
                return '';
              }
            })()
          }`}
          className="inline-flex items-center gap-2 rounded-full border border-flow-blue/15 bg-white px-4 py-2.5 text-sm font-semibold text-flow-blue shadow-sm transition-all hover:-translate-x-1 hover:bg-sky-50"
        >
          <ArrowLeft size={17} />
          Back to search
        </Link>
      </div>

      {/* Doctor profile header */}
      <section className="px-4 pb-12 pt-10 sm:pb-16">
        <div className="mx-auto max-w-6xl">
          <div className="rounded-3xl border border-white/70 bg-white/85 p-5 shadow-lg shadow-blue-900/5 backdrop-blur-sm sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
              <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-sky-100 to-blue-200 text-3xl font-extrabold text-flow-blue shadow-sm sm:h-36 sm:w-36">
                {!photoFailed && d.photo_url ? (
                  <img
                    src={d.photo_url}
                    alt={d.full_name}
                    className="h-full w-full object-cover"
                    onError={() => setPhotoFailed(true)}
                  />
                ) : (
                  initials
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
                    {d.full_name}
                  </h1>

                  {d.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-flow-blue">
                      <BadgeCheck size={15} />
                      Verified
                    </span>
                  )}
                </div>

                <p className="mt-2 text-base font-medium text-navy/65">
                  {specialties.length
                    ? specialties.join(' · ')
                    : 'Medical professional'}
                </p>

                {d.qualifications && (
                  <p className="mt-1 text-sm text-navy/55">
                    {d.qualifications}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap gap-3">
                  <div className="inline-flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800">
                    <Star size={16} className="fill-amber-400 text-amber-400" />
                    {rating}
                    <span className="font-normal text-amber-700/70">
                      ({d.review_count || 0} reviews)
                    </span>
                  </div>

                  <div className="inline-flex items-center gap-2 rounded-xl bg-sky-50 px-3 py-2 text-sm font-semibold text-navy/75">
                    <Clock3 size={16} className="text-flow-blue" />
                    {d.experience_years} years experience
                  </div>

                  <div className="inline-flex items-center gap-2 rounded-xl bg-sky-50 px-3 py-2 text-sm font-semibold text-navy/75">
                    <Wallet size={16} className="text-flow-blue" />
                    ₹{d.fee} consultation
                  </div>
                </div>

                {d.is_demo && (
                  <p className="mt-3 text-xs text-navy/45">
                    Demonstration profile. This is not a real doctor.
                  </p>
                )}

                <button
                  className="btn-primary mt-6 inline-flex items-center gap-2"
                  onClick={() => setBook(true)}
                >
                  <CalendarCheck size={17} />
                  Book appointment
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main profile content */}
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* About doctor */}
          {d.bio && (
            <section className="rounded-3xl border border-navy/5 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-sky-50 p-2.5 text-flow-blue">
                  <Stethoscope size={21} />
                </div>
                <h2 className="text-xl font-extrabold text-navy">
                  About the doctor
                </h2>
              </div>

              <p className="mt-5 whitespace-pre-line leading-7 text-navy/70">
                {d.bio}
              </p>
            </section>
          )}

          {/* Clinic details */}
          <section className="rounded-3xl border border-navy/5 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-sky-50 p-2.5 text-flow-blue">
                <Building2 size={21} />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-navy">
                  Clinic information
                </h2>
                <p className="mt-0.5 text-sm text-navy/50">
                  Details about the healthcare facility
                </p>
              </div>
            </div>

            <h3 className="mt-6 text-lg font-bold text-navy">
              {clinic.name || d.clinic_name}
            </h3>

            {clinic.category && (
              <span className="mt-2 inline-block rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-flow-blue">
                {clinic.category}
              </span>
            )}

            {clinic.description && (
              <p className="mt-4 leading-7 text-navy/65">
                {clinic.description}
              </p>
            )}

            {clinicAddress && (
              <div className="mt-5 flex items-start gap-3 text-sm text-navy/70">
                <MapPin size={18} className="mt-0.5 shrink-0 text-flow-blue" />
                <span>{clinicAddress}</span>
              </div>
            )}

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {clinic.phone && (
                <a
                  href={`tel:${clinic.phone}`}
                  className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 transition-colors hover:bg-sky-50"
                >
                  <Phone size={18} className="shrink-0 text-flow-blue" />
                  <div className="min-w-0">
                    <p className="text-xs text-navy/45">Phone</p>
                    <p className="break-all text-sm font-semibold text-navy">
                      {clinic.phone}
                    </p>
                  </div>
                </a>
              )}

              {clinic.email && (
                <a
                  href={`mailto:${clinic.email}`}
                  className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 transition-colors hover:bg-sky-50"
                >
                  <Mail size={18} className="shrink-0 text-flow-blue" />
                  <div className="min-w-0">
                    <p className="text-xs text-navy/45">Email</p>
                    <p className="break-all text-sm font-semibold text-navy">
                      {clinic.email}
                    </p>
                  </div>
                </a>
              )}

              {clinic.website && (
                <a
                  href={clinic.website}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 transition-colors hover:bg-sky-50 sm:col-span-2"
                >
                  <Globe size={18} className="shrink-0 text-flow-blue" />
                  <div className="min-w-0">
                    <p className="text-xs text-navy/45">Website</p>
                    <p className="break-all text-sm font-semibold text-flow-blue">
                      {clinic.website}
                    </p>
                  </div>
                </a>
              )}
            </div>

            {Array.isArray(clinic.facilities) &&
              clinic.facilities.length > 0 && (
                <div className="mt-7">
                  <h3 className="text-sm font-bold text-navy">
                    Available facilities
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {clinic.facilities.map((facility, index) => (
                      <span
                        key={`${facility}-${index}`}
                        className="rounded-full border border-sky-100 bg-sky-50 px-3 py-2 text-sm font-medium text-navy/70"
                      >
                        {facility}
                      </span>
                    ))}
                  </div>
                </div>
              )}
          </section>

          {/* Clinic photos */}
          {photos.length > 0 && (
            <section className="rounded-3xl border border-navy/5 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-extrabold text-navy">
                Clinic gallery
              </h2>
              <p className="mt-1 text-sm text-navy/50">
                A look inside the clinic
              </p>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {photos.map((photo, index) => (
                  <img
                    key={`${photo}-${index}`}
                    src={photo}
                    alt={`${clinic.name || d.clinic_name} - photo ${index + 1}`}
                    loading="lazy"
                    className="h-52 w-full rounded-2xl bg-slate-100 object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Reviews */}
          <section className="rounded-3xl border border-navy/5 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-extrabold text-navy">
                Patient reviews
              </h2>

              <div className="flex items-center gap-1.5 text-sm font-bold text-navy">
                <Star size={16} className="fill-amber-400 text-amber-400" />
                {rating} / 5
              </div>
            </div>

            {reviews.length === 0 ? (
              <div className="mt-6 rounded-2xl bg-slate-50 px-4 py-8 text-center">
                <Star size={25} className="mx-auto text-slate-300" />
                <p className="mt-3 font-semibold text-navy/70">
                  No reviews yet
                </p>
                <p className="mt-1 text-sm text-navy/45">
                  Patient feedback will appear here.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {reviews.map((review, index) => (
                  <article
                    key={`${review.created_at || 'review'}-${index}`}
                    className="rounded-2xl bg-slate-50 p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-navy">
                        {review.patient_name || 'Patient'}
                      </p>

                      <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">
                        <Star
                          size={12}
                          className="fill-amber-400 text-amber-400"
                        />
                        {review.rating}/5
                      </span>
                    </div>

                    {review.comment && (
                      <p className="mt-3 leading-6 text-navy/65">
                        {review.comment}
                      </p>
                    )}

                    {review.created_at && (
                      <p className="mt-3 text-xs text-navy/40">
                        {new Date(review.created_at).toLocaleDateString(
                          'en-IN',
                          {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          }
                        )}
                      </p>
                    )}

                    {review.is_demo && (
                      <p className="mt-2 text-xs text-navy/40">
                        Demonstration review
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Location sidebar */}
        <aside className="space-y-5">
          <section className="overflow-hidden rounded-3xl border border-navy/5 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-xl bg-sky-50 p-2.5 text-flow-blue">
                <MapPin size={20} />
              </div>
              <div>
                <h2 className="font-extrabold text-navy">
                  Clinic location
                </h2>
                <p className="text-xs text-navy/50">
                  Find your way to the clinic
                </p>
              </div>
            </div>

            {d.lat != null && d.lng != null ? (
              <div className="doctor-profile-map relative h-72 overflow-hidden rounded-2xl border border-navy/10">
                <MapView
                   doctors={[d]}
                   selectedId={d.id}
                   userLocation={userLocation}
                   routeTarget={showRoute ? d : null}
                   onRouteStatus={setRouteStatus}
                   showZoomControls={false}
                   className="h-full w-full"
                 />

                <button
                  type="button"
                  className="btn-ghost absolute right-3 top-3 z-[500] !py-1.5 text-xs shadow-sm"
                  onClick={findMyLocation}
                  disabled={locationStatus === 'loading'}
                >
                  <LocateFixed size={15} />
                  {locationStatus === 'loading'
                    ? 'Locating...'
                    : locationStatus === 'success'
                      ? 'Update location'
                      : 'Use my location'}
                </button>

                <button
                  type="button"
                  className="btn-primary absolute right-3 top-14 z-[500] !py-1.5 text-xs shadow-sm"
                  onClick={() => {
                    setShowRoute(true);
                    setRouteStatus('');
                  }}
                  disabled={!userLocation}
                >
                  <Route size={15} />
                  Show Route
                </button>

                {routeStatus && (
                  <p className="absolute bottom-3 left-3 right-3 z-[500] rounded-xl bg-white/95 p-3 text-sm shadow-md">
                    {routeStatus}
                  </p>
                )}
              </div>
            ) : (
              <div className="flex h-48 items-center justify-center rounded-2xl bg-slate-50 px-5 text-center text-sm text-navy/50">
                Location information is not available for this clinic.
              </div>
            )}

            {locationError && (
              <p role="alert" className="mt-3 text-sm text-red-600">
                {locationError}
              </p>
            )}

            {clinicAddress && (
              <p className="mt-4 text-sm leading-6 text-navy/60">
                {clinicAddress}
              </p>
            )}
          </section>

          <section className="rounded-3xl bg-gradient-to-br from-[#174b83] to-[#2479ad] p-6 text-white shadow-lg shadow-blue-900/10">
            <CalendarCheck size={25} className="text-sky-200" />

            <h2 className="mt-4 text-xl font-extrabold">
              Ready to book?
            </h2>

            <p className="mt-2 text-sm leading-6 text-blue-100">
              Schedule an appointment with {d.full_name} through FlowDesk.
            </p>

            <button
              onClick={() => setBook(true)}
              className="mt-5 w-full rounded-full bg-white px-5 py-3 font-bold text-[#174b83] transition-all hover:-translate-y-0.5 hover:bg-sky-50"
            >
              Book appointment
            </button>
          </section>
        </aside>
      </div>

      {book && (
        <BookingModal
          doctor={d}
          onClose={() => setBook(false)}
        />
      )}
    </main>
  );
}
