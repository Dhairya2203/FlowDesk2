
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  LocateFixed,
  SlidersHorizontal,
  Search as SearchIcon,
} from 'lucide-react';

import DoctorCard from '../components/DoctorCard.jsx';
import MapView from '../components/MapView.jsx';
import BookingModal from '../components/BookingModal.jsx';
import { api } from '../api.js';

function getDistanceKm(lat1, lng1, lat2, lng2) {
  const toRad = (value) => (value * Math.PI) / 180;
  const earthRadius = 6371;

  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) ** 2;

  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getSavedSearchState() {
  try {
    return JSON.parse(
      sessionStorage.getItem('flowdeskSearchReturn') || 'null'
    ) || {};
  } catch {
    return {};
  }
}

export default function Search() {
  const [sp, setSp] = useSearchParams();
  const [savedSearch] = useState(getSavedSearchState);
  const scrollRestored = useRef(false);
  const [list, setList] = useState(null);
  const [specs, setSpecs] = useState([]);
  const [err, setErr] = useState('');
  const [sel, setSel] = useState(savedSearch.sel ?? null);
  const [book, setBook] = useState(null);

  const [userLocation, setUserLocation] = useState(
      savedSearch.userLocation ?? null
      );
  const [locationStatus, setLocationStatus] = useState(
      savedSearch.locationStatus ?? 'idle'
      );
  const [locationError, setLocationError] = useState(
      savedSearch.locationError ?? ''
      );

  const [showRoute, setShowRoute] = useState(
      savedSearch.showRoute ?? false
      );
  const [routeStatus, setRouteStatus] = useState(
      savedSearch.routeStatus ?? ''
      );

  const [distanceFilter, setDistanceFilter] = useState(
      savedSearch.distanceFilter ?? ''
      );
  const [sortBy, setSortBy] = useState(
      savedSearch.sortBy ?? 'rating'
      );

  const [queryInput, setQueryInput] = useState(sp.get('q') || '');
  const [locationInput, setLocationInput] = useState(sp.get('location') || '');

    useEffect(() => {
  if (
    !list ||
    savedSearch.scrollY == null ||
    scrollRestored.current
  ) {
    return;
  }

  window.scrollTo({
    top: savedSearch.scrollY,
    behavior: 'auto',
  });

  scrollRestored.current = true;
  sessionStorage.removeItem('flowdeskSearchReturn');
}, [list, savedSearch]);

  useEffect(() => {
    api('/doctors/specialties').then(setSpecs).catch(() => {});
  }, []);

  useEffect(() => {
    setList(null);
    setErr('');

    api('/doctors?' + sp.toString())
      .then(setList)
      .catch((e) => setErr(e.message));
  }, [sp.toString()]);

  useEffect(() => {
    setQueryInput(sp.get('q') || '');
    setLocationInput(sp.get('location') || '');
  }, [sp]);

  const set = (key, value) => {
    const next = new URLSearchParams(sp);
    value ? next.set(key, value) : next.delete(key);
    setSp(next);
  };

  const hasActiveFilters =
    [...sp.keys()].length > 0 || distanceFilter !== '';

  const clearAllFilters = () => {
    setSp(new URLSearchParams());
    setQueryInput('');
    setLocationInput('');
    setDistanceFilter('');
    setSel(null);
    setShowRoute(false);
    setRouteStatus('');
  };
  const removeFilter = (key) => {
     if (key === 'distance') {
        setDistanceFilter('');
        return;
     }

     set(key, '');
  };
 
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
         setSortBy('nearest');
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

  const displayList = useMemo(() => {
    if (!list) return list;

    let doctors = list.map((doctor) => {
      const hasCoordinates =
        doctor.lat != null &&
        doctor.lng != null &&
        Number.isFinite(Number(doctor.lat)) &&
        Number.isFinite(Number(doctor.lng));

      return {
        ...doctor,
        distanceKm:
          userLocation && hasCoordinates
            ? getDistanceKm(
                userLocation.lat,
                userLocation.lng,
                Number(doctor.lat),
                Number(doctor.lng)
              )
            : null,
      };
    });

    if (distanceFilter && userLocation) {
      doctors = doctors.filter(
        (doctor) =>
          doctor.distanceKm !== null &&
          doctor.distanceKm <= Number(distanceFilter)
      );
    }

    doctors.sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return Number(b.rating || 0) - Number(a.rating || 0);

        case 'fee':
          return Number(a.fee || 0) - Number(b.fee || 0);

        case 'experience':
          return (
            Number(b.experience_years || 0) -
            Number(a.experience_years || 0)
          );

        case 'nearest':
        default:
          if (!userLocation) return 0;
          if (a.distanceKm === null) return 1;
          if (b.distanceKm === null) return -1;
          return a.distanceKm - b.distanceKm;
      }
    });

    return doctors;
  }, [list, userLocation, distanceFilter, sortBy]);

  const selectedDoctor = displayList?.find((doctor) => doctor.id === sel);

  const handleSelectDoctor = (doctor, source = 'list') => {
  if (source === 'map') {
    document
      .getElementById(`doctor-card-${doctor.id}`)
      ?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
  }

  if (sel === doctor.id) {
    setSel(null);
    setShowRoute(false);
    setRouteStatus('');
    return;
  }

  setSel(doctor.id);
  setShowRoute(false);
  setRouteStatus('');
};
  const activeFilters = [
  sp.get('q') && {
    key: 'q',
    label: sp.get('q'),
  },
  sp.get('location') && {
    key: 'location',
    label: sp.get('location'),
  },
  sp.get('specialty') && {
    key: 'specialty',
    label: sp.get('specialty'),
  },
  sp.get('minRating') && {
    key: 'minRating',
    label: `${sp.get('minRating')}+ stars`,
  },
  sp.get('maxFee') && {
    key: 'maxFee',
    label: `Up to ₹${sp.get('maxFee')}`,
  },
  sp.get('minExp') && {
    key: 'minExp',
    label: `${sp.get('minExp')}+ years experience`,
  },
  sp.get('verified') === 'true' && {
    key: 'verified',
    label: 'Verified only',
  },
  distanceFilter && {
    key: 'distance',
    label: `Within ${distanceFilter} km`,
  },
].filter(Boolean);

  return (
    <div className="min-h-screen bg-transparent">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        <div className="mb-7">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-flow-blue">
            Discover healthcare
          </p>

          <h1 className="text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
            Find the right doctor.
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-navy/60 sm:text-base">
            Explore doctors, compare their experience and find the right care
            for your needs.
          </p>
        </div>

        <section className="glass mb-6 rounded-3xl p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <SlidersHorizontal size={19} className="text-flow-blue" />
            <h2 className="font-bold text-navy">Find your doctor</h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="relative">
              <SearchIcon
                 size={17}
                 className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy/40"
              />
              <input
                aria-label="Doctor, clinic or specialty"
                className="input !pl-12"
                placeholder="Doctor, clinic or specialty"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                onBlur={() => set('q', queryInput)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') set('q', queryInput);
                }}
              />
            </div>

            <input
              className="input"
              placeholder="City or area"
              value={locationInput}
              onChange={(e) => setLocationInput(e.target.value)}
              onBlur={() => set('location', locationInput)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') set('location', locationInput);
              }}
            />

            <select
              className="input"
              value={sp.get('specialty') || ''}
              onChange={(e) => set('specialty', e.target.value)}
            >
              <option value="">All specialties</option>
              {specs.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>

            <select
              className="input"
              value={sp.get('minRating') || ''}
              onChange={(e) => set('minRating', e.target.value)}
            >
              <option value="">Any rating</option>
              <option value="4">4+ stars</option>
              <option value="4.5">4.5+ stars</option>
            </select>

            <select
              className="input"
              value={sp.get('maxFee') || ''}
              onChange={(e) => set('maxFee', e.target.value)}
            >
              <option value="">Any fee</option>
              <option value="500">Up to ₹500</option>
              <option value="800">Up to ₹800</option>
            </select>

            <select
              className="input"
              value={sp.get('minExp') || ''}
              onChange={(e) => set('minExp', e.target.value)}
            >
              <option value="">Any experience</option>
              <option value="5">5+ years</option>
              <option value="10">10+ years</option>
            </select>

            <select
              className="input"
              value={distanceFilter}
              onChange={(e) => setDistanceFilter(e.target.value)}
              disabled={!userLocation}
            >
              <option value="">Any distance</option>
              <option value="2">Within 2 km</option>
              <option value="5">Within 5 km</option>
              <option value="10">Within 10 km</option>
              <option value="25">Within 25 km</option>
            </select>

            <select
              className="input"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              {userLocation && (
              <option value="nearest">Nearest first</option>
              )}
              <option value="rating">Highest rated first</option>
              <option value="fee">Lowest consultation fee first</option>
              <option value="experience">Most experienced first</option>
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-navy/10 pt-4">
            <label className="flex w-fit cursor-pointer items-center gap-2 text-sm font-medium text-navy/80">
              <input
                type="checkbox"
                checked={sp.get('verified') === 'true'}
                onChange={(e) =>
                  set('verified', e.target.checked ? 'true' : '')
                }
                className="accent-flow-blue"
              />
              Verified doctors only
            </label>

            <button
              type="button"
              onClick={clearAllFilters}
              disabled={!hasActiveFilters}
              className="text-sm font-semibold text-flow-blue transition hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Clear all filters
            </button>
          </div>

          {userLocation && (
            <p className="mt-3 text-xs font-medium text-flow-blue">
              <LocateFixed size={14} className="mr-1 inline" />
              {distanceFilter
                ? `Showing doctors within ${distanceFilter} km of your location.`
                : 'Location detected. Doctors can be sorted by distance.'}
            </p>
          )}

          {locationError && (
            <p role="alert" className="mt-2 text-sm text-red-600">
              {locationError}
            </p>
          )}
        </section>
	{activeFilters.length > 0 && (
  <div className="mb-5 flex flex-wrap items-center gap-2">
    <span className="mr-1 text-sm font-semibold text-navy/60">
      Active filters:
    </span>

    {activeFilters.map((filter) => (
      <button
        key={filter.key}
        type="button"
        onClick={() => removeFilter(filter.key)}
        className="inline-flex items-center gap-2 rounded-full border border-flow-blue/20 bg-white/80 px-3 py-1.5 text-xs font-semibold text-flow-blue shadow-sm transition hover:border-flow-blue hover:bg-flow-blue hover:text-white"
      >
        {filter.label}
        <span className="text-sm leading-none">×</span>
      </button>
    ))}
  </div>
)}

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_minmax(0,1fr)]">
          <section>
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-navy">
                  Available doctors
                </h2>
                <p className="mt-1 text-sm text-navy/55">
                  {displayList
                    ? `${displayList.length} doctor${displayList.length === 1 ? '' : 's'} found`
                    : 'Finding doctors for you...'}
                </p>
              </div>
            </div>

            {err && (
              <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-600">
                {err}
              </p>
            )}

            {displayList === null &&
              !err &&
              [1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="mb-3 h-32 animate-pulse rounded-2xl bg-white shadow-sm"
                />
              ))}

            {displayList?.length === 0 && (
              <div className="rounded-3xl border border-navy/10 bg-white p-8 text-center shadow-sm">
                <h3 className="font-bold text-navy">No doctors found</h3>
                <p className="mt-2 text-sm leading-relaxed text-navy/60">
                  {distanceFilter
                    ? `No doctors found within ${distanceFilter} km with the applied filters. Try increasing the distance or adjusting other filters.`
                    : 'No doctors match the applied filters. Try adjusting your filters.'}
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="btn-primary mt-5"
                >
                  Clear all filters
                </button>
              </div>
            )}

            <div className="space-y-3">
              {displayList?.map((doctor) => (
                <DoctorCard
  key={doctor.id}
  d={doctor}
  active={sel === doctor.id}
  onSelect={handleSelectDoctor}
  onBook={setBook}
  profileState={{
    sel,
    userLocation,
    locationStatus,
    locationError,
    showRoute,
    routeStatus,
    distanceFilter,
    sortBy,
  }}
/>
              ))}
            </div>
          </section>

          <section className="relative h-[420px] overflow-hidden rounded-3xl border border-navy/10 bg-white shadow-sm lg:sticky lg:top-24 lg:h-[calc(100vh-8rem)]">
            <MapView
              doctors={displayList || []}
              selectedId={sel}
              onSelect={handleSelectDoctor}
              userLocation={userLocation}
              routeTarget={showRoute ? selectedDoctor : null}
              onRouteStatus={setRouteStatus}
            />

            <button
              className="btn-ghost absolute right-3 top-3 z-[500] !py-1.5 text-sm shadow-sm"
              onClick={findMyLocation}
              disabled={locationStatus === 'loading'}
            >
              <LocateFixed size={16} />
              {locationStatus === 'loading'
                ? 'Locating...'
                : locationStatus === 'success'
                  ? 'Update location'
                  : 'Use my location'}
            </button>

            <button
              className="btn-primary absolute right-3 top-14 z-[500] !py-1.5 text-sm shadow-sm"
              onClick={() => {
                setShowRoute(true);
                setRouteStatus('');
              }}
              disabled={
                !userLocation ||
                !selectedDoctor ||
                selectedDoctor.lat == null ||
                selectedDoctor.lng == null
              }
            >
              Show Route
            </button>

            {routeStatus && (
              <p className="absolute bottom-3 left-3 right-3 z-[500] rounded-xl bg-white/95 p-3 text-sm shadow-md">
                {routeStatus}
              </p>
            )}
          </section>
        </div>

        {book && (
          <BookingModal doctor={book} onClose={() => setBook(null)} />
        )}
      </div>
    </div>
  );
}
