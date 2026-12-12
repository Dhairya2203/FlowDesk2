
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LocateFixed } from 'lucide-react';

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

export default function Search() {
  const [sp, setSp] = useSearchParams();
  const [list, setList] = useState(null);
  const [specs, setSpecs] = useState([]);
  const [err, setErr] = useState('');
  const [sel, setSel] = useState(null);
  const [book, setBook] = useState(null);

  const [userLocation, setUserLocation] = useState(null);
  const [locationStatus, setLocationStatus] = useState('idle');
  const [locationError, setLocationError] = useState('');

  const [showRoute, setShowRoute] = useState(false);
  const [routeStatus, setRouteStatus] = useState('');

  const [distanceFilter, setDistanceFilter] = useState('');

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

  const set = (k, v) => {
    const n = new URLSearchParams(sp);
    v ? n.set(k, v) : n.delete(k);
    setSp(n);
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

    if (!userLocation) return list;

    const sortedDoctors = list
      .map((doctor) => {
        const hasCoordinates =
          Number.isFinite(Number(doctor.lat)) &&
          Number.isFinite(Number(doctor.lng)) &&
          doctor.lat !== null &&
          doctor.lng !== null;

        return {
          ...doctor,
          distanceKm: hasCoordinates
            ? getDistanceKm(
                userLocation.lat,
                userLocation.lng,
                Number(doctor.lat),
                Number(doctor.lng)
              )
            : null,
        };
      })
      .sort((a, b) => {
        if (a.distanceKm === null) return 1;
        if (b.distanceKm === null) return -1;
        return a.distanceKm - b.distanceKm;
      });

    if (!distanceFilter) return sortedDoctors;

    return sortedDoctors.filter(
      (doctor) =>
        doctor.distanceKm !== null &&
        doctor.distanceKm <= Number(distanceFilter)
    );
  }, [list, userLocation, distanceFilter]);

  const selectedDoctor = displayList?.find((d) => d.id === sel);

  const handleSelectDoctor = (doctor) => {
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

  return (
    <div className="mx-auto grid max-w-7xl gap-4 px-4 py-6 lg:grid-cols-[1fr_minmax(0,1fr)]">
      <div>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
          <input
            className="input"
            placeholder="Doctor or specialty"
            defaultValue={sp.get('q') || ''}
            onBlur={(e) => set('q', e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && set('q', e.target.value)}
          />

          <input
            className="input"
            placeholder="City or area"
            defaultValue={sp.get('location') || ''}
            onBlur={(e) => set('location', e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && set('location', e.target.value)}
          />

          <select
            className="input"
            value={sp.get('specialty') || ''}
            onChange={(e) => set('specialty', e.target.value)}
          >
            <option value="">All specialties</option>
            {specs.map((s) => (
              <option key={s.id}>{s.name}</option>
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
        </div>

        <label className="mt-3 flex w-fit cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={sp.get('verified') === 'true'}
            onChange={(e) => set('verified', e.target.checked ? 'true' : '')}
          />
          Verified doctors only
        </label>

        {userLocation && (
          <p className="mt-3 text-sm text-flow-blue">
            <LocateFixed size={14} className="mr-1 inline" />
            {distanceFilter
              ? `Showing doctors within ${distanceFilter} km of your location.`
              : 'Showing doctors sorted by distance from your location.'}
          </p>
        )}

        {locationError && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {locationError}
          </p>
        )}

        <div className="mt-4 space-y-3">
          {err && <p role="alert" className="text-red-600">{err}</p>}

          {displayList === null &&
            !err &&
            [1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-32 animate-pulse rounded-2xl bg-slate-100"
              />
            ))}

          {displayList?.length === 0 && (
            <p className="rounded-2xl bg-slate-50 p-6 text-center">
              {distanceFilter
  	         ? `No doctors found within ${distanceFilter} km with the applied filters. Try increasing the distance or adjusting other filters.`
                 : 'No doctors match the applied filters. Try adjusting your filters.'}
            </p>
          )}

          {displayList?.map((d) => (
            <DoctorCard
              key={d.id}
              d={d}
              active={sel === d.id}
              onSelect={handleSelectDoctor}
              onBook={setBook}
            />
          ))}
        </div>
      </div>

      <div className="relative h-[420px] overflow-hidden rounded-3xl border border-navy/10 lg:sticky lg:top-24 lg:h-[calc(100vh-8rem)]">
        <MapView
          doctors={displayList || []}
          selectedId={sel}
          onSelect={handleSelectDoctor}
          userLocation={userLocation}
          routeTarget={showRoute ? selectedDoctor : null}
          onRouteStatus={setRouteStatus}
        />

        <button
          className="btn-ghost absolute right-3 top-3 z-[500] !py-1.5 text-sm"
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
          className="btn-primary absolute right-3 top-14 z-[500] !py-1.5 text-sm"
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
      </div>

      {book && (
        <BookingModal doctor={book} onClose={() => setBook(null)} />
      )}
    </div>
  );
}
