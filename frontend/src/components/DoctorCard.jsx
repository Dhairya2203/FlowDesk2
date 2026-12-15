
import { Link } from 'react-router-dom';
import { Star, BadgeCheck, MapPin, UserRound } from 'lucide-react';

export default function DoctorCard({
  d,
  active,
  onSelect,
  onBook,
  profileState,
}) {
  const initials = (d.full_name || 'Doctor')
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <article
      id={`doctor-card-${d.id}`}
      onClick={() => onSelect?.(d)}
      className={`cursor-pointer rounded-2xl border bg-white p-4 shadow-sm transition ${
        active
          ? 'border-flow-blue ring-2 ring-flow-blue/20'
          : 'border-navy/10'
      }`}
    >
      <div className="flex gap-4">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-sky-100">
          {d.photo_url ? (
            <img
              src={d.photo_url}
              alt={d.full_name}
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-700">
              {initials ? (
                <span className="text-xl font-bold tracking-wide">
                  {initials}
                </span>
              ) : (
                <UserRound size={27} />
              )}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="flex items-center gap-1 font-bold">
            {d.full_name}
            {d.verified && (
              <BadgeCheck size={16} className="text-flow-blue" />
            )}
          </h3>

          <p className="text-sm text-navy/70">
            {d.specialties.join(', ')} · {d.qualifications}
          </p>

          <p className="mt-1 flex items-center gap-3 text-sm">
            <span className="flex items-center gap-1">
              <Star size={14} className="fill-amber-400 text-amber-400" />
              {d.rating} ({d.review_count})
            </span>
            <span>{d.experience_years} yrs</span>
            <span>₹{d.fee}</span>
          </p>

          <p className="mt-1 flex items-center gap-1 text-sm text-navy/70">
            <MapPin size={14} />
            {d.clinic_name}, {d.city}
          </p>

          {d.distanceKm != null && (
            <p className="mt-1 text-xs font-semibold text-flow-blue">
              {d.distanceKm < 1
                ? `${Math.round(d.distanceKm * 1000)} m away`
                : `${d.distanceKm.toFixed(1)} km away`}
            </p>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs text-navy/50">
          {d.is_demo ? 'Demo profile – fictional' : ''}
        </span>

        <div className="flex gap-2">
          <Link
            to={`/doctors/${d.id}`}
            className="btn-ghost !py-1.5 text-sm"
            onClick={(e) => {
              e.stopPropagation();

              sessionStorage.setItem(
                'flowdeskSearchReturn',
                JSON.stringify({
                  ...profileState,
                  scrollY: window.scrollY,
                  search: window.location.search,
                })
              );
            }}
          >
            View profile
          </Link>

          <button
            className="btn-primary !py-1.5 text-sm"
            onClick={(e) => {
              e.stopPropagation();
              onBook(d);
            }}
          >
            Book appointment
          </button>
        </div>
      </div>
    </article>
  );
}
