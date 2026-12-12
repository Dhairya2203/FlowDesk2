
import { useEffect, useRef } from 'react';
import L from 'leaflet';

export default function MapView({
  doctors,
  selectedId,
  onSelect,
  userLocation,
  className = 'h-full w-full',
}) {
  const el = useRef();
  const map = useRef();
  const layer = useRef();
  const markers = useRef({});
  const userMarker = useRef(null);

  useEffect(() => {
    map.current = L.map(el.current).setView([23.03, 72.57], 10);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map.current);

    layer.current = L.layerGroup().addTo(map.current);

    return () => map.current.remove();
  }, []);

  useEffect(() => {
    if (!map.current || !layer.current) return;

    layer.current.clearLayers();
    markers.current = {};

    const clinics = new Map(
      doctors.map((d) => [d.clinic_id, d])
    );

    clinics.forEach((d, cid) => {
      if (
        d.lat == null ||
        d.lng == null ||
        !Number.isFinite(Number(d.lat)) ||
        !Number.isFinite(Number(d.lng))
      ) return;

      const m = L.circleMarker(
        [Number(d.lat), Number(d.lng)],
        {
          radius: 9,
          color: '#2F6BFF',
          fillColor: '#17B8E8',
          fillOpacity: 0.9,
          weight: 2,
        }
      ).addTo(layer.current);

      m.bindPopup(
        `<strong>${d.clinic_name}</strong><br>${d.address}, ${d.city}<br><em>Demo clinic</em>`
      );

      m.on('click', () => {
        onSelect?.(doctors.find((x) => x.clinic_id === cid));
      });

      markers.current[cid] = m;
    });

    const pts = [...clinics.values()]
      .filter((d) => d.lat != null && d.lng != null)
      .map((d) => [Number(d.lat), Number(d.lng)]);

    if (pts.length > 1) {
      map.current.fitBounds(L.latLngBounds(pts), { padding: [30, 30] });
    } else if (pts.length === 1) {
      map.current.setView(pts[0], 13);
    }
  }, [doctors]);

  useEffect(() => {
    if (!map.current) return;

    const d = doctors.find((x) => x.id === selectedId);
    if (!d) return;

    Object.values(markers.current).forEach((m) => {
      m.setStyle({ radius: 9, fillColor: '#17B8E8' });
    });

    const m = markers.current[d.clinic_id];

    if (m) {
      m.setStyle({ radius: 14, fillColor: '#2F6BFF' });
      m.openPopup();
      map.current.panTo(m.getLatLng());
    }
  }, [selectedId, doctors]);

  useEffect(() => {
    if (!map.current) return;

    if (userMarker.current) {
      map.current.removeLayer(userMarker.current);
      userMarker.current = null;
    }

    if (!userLocation) return;

    const position = [userLocation.lat, userLocation.lng];

    userMarker.current = L.circleMarker(position, {
      radius: 8,
      color: '#0B2545',
      fillColor: '#2F6BFF',
      fillOpacity: 1,
      weight: 3,
    })
      .addTo(map.current)
      .bindPopup('Your current location');

    map.current.setView(position, 12);
  }, [userLocation]);

  return <div ref={el} className={className} />;
}
