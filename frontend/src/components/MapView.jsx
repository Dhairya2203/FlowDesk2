
import { useEffect, useRef } from 'react';
import L from 'leaflet';

export default function MapView({
  doctors,
  selectedId,
  onSelect,
  userLocation,
  routeTarget,
  onRouteStatus,
  showZoomControls = true,
  className = 'h-full w-full',
}) {
  const el = useRef();
  const map = useRef();
  const layer = useRef();
  const routeLayer = useRef();
  const markers = useRef({});
  const userMarker = useRef(null);

  useEffect(() => {
    map.current = L.map(el.current, {
  zoomControl: showZoomControls,
  scrollWheelZoom: true,
}).setView([23.03, 72.57], 10);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map.current);

    layer.current = L.layerGroup().addTo(map.current);
    routeLayer.current = L.layerGroup().addTo(map.current);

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
           radius: 8,
           color: '#FFFFFF',
  	   fillColor: '#17B8E8',
           fillOpacity: 1,
           weight: 3,
        }
      ).addTo(layer.current);

      const popupContent = document.createElement('div');
popupContent.className = 'flowdesk-map-popup';

const clinicName = document.createElement('div');
clinicName.className = 'flowdesk-popup-title';
clinicName.textContent = d.clinic_name || 'Clinic';

const clinicAddress = document.createElement('div');
clinicAddress.className = 'flowdesk-popup-address';
clinicAddress.textContent = [d.address, d.city]
  .filter(Boolean)
  .join(', ');

const clinicTag = document.createElement('div');
clinicTag.className = 'flowdesk-popup-tag';
clinicTag.textContent = 'Healthcare provider';

popupContent.append(clinicName, clinicAddress, clinicTag);

m.bindPopup(popupContent);

      m.on('click', () => {
  onSelect?.(
    doctors.find((x) => x.clinic_id === cid),
    'map'
  );
});

      markers.current[cid] = m;
    });

    const pts = [...clinics.values()]
      .filter((d) => d.lat != null && d.lng != null)
      .map((d) => [Number(d.lat), Number(d.lng)]);

    if (pts.length > 1) {
      map.current.fitBounds(L.latLngBounds(pts), {
        padding: [30, 30],
      });
    } else if (pts.length === 1) {
      map.current.setView(pts[0], 13);
    }
  }, [doctors]);

  useEffect(() => {
  if (!map.current) return;

  // Reset all markers first
  Object.values(markers.current).forEach((m) => {
    m.setStyle({radius: 8,color: '#FFFFFF',fillColor: '#17B8E8',weight: 3,});
    m.closePopup();
  });

  // Stop here if no doctor is selected
  if (selectedId == null) return;

  const d = doctors.find((x) => x.id === selectedId);
  if (!d) return;

  const m = markers.current[d.clinic_id];

  if (m) {
    m.setStyle({radius: 13,color: '#FFFFFF',fillColor: '#2F6BFF',weight: 4,});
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

    const outerRing = L.circleMarker(position, {
  radius: 17,
  color: '#2F6BFF',
  fillColor: '#2F6BFF',
  fillOpacity: 0.12,
  weight: 1.5,
  opacity: 0.45,
});

const innerDot = L.circleMarker(position, {
  radius: 8,
  color: '#FFFFFF',
  fillColor: '#2F6BFF',
  fillOpacity: 1,
  weight: 3,
});

userMarker.current = L.featureGroup([outerRing, innerDot])
  .addTo(map.current)
  .bindPopup('Your current location');

    map.current.setView(position, 12);
  }, [userLocation]);

  useEffect(() => {
    if (!map.current || !routeLayer.current) return;

    routeLayer.current.clearLayers();

    if (
      !routeTarget ||
      !userLocation ||
      routeTarget.lat == null ||
      routeTarget.lng == null
    ) return;

    const startLat = Number(userLocation.lat);
    const startLng = Number(userLocation.lng);
    const endLat = Number(routeTarget.lat);
    const endLng = Number(routeTarget.lng);

    if (
      ![startLat, startLng, endLat, endLng].every(Number.isFinite)
    ) {
      onRouteStatus?.('Invalid location coordinates.');
      return;
    }

    const controller = new AbortController();

    const fetchRoute = async () => {
      onRouteStatus?.('Finding the driving route...');

      try {
        const url =
          `https://router.project-osrm.org/route/v1/driving/` +
          `${startLng},${startLat};${endLng},${endLat}` +
          `?overview=full&geometries=geojson`;

        const response = await fetch(url, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error('Route service unavailable.');
        }

        const data = await response.json();

        if (!data.routes || !data.routes.length) {
          throw new Error('No driving route found.');
        }

        const route = data.routes[0];

        const coordinates = route.geometry.coordinates.map(
          ([lng, lat]) => [lat, lng]
        );

        if (!map.current || !routeLayer.current) return;

        L.polyline(coordinates, {
  color: '#FFFFFF',
  weight: 9,
  opacity: 0.9,
}).addTo(routeLayer.current);

const line = L.polyline(coordinates, {
  color: '#2F6BFF',
  weight: 5,
  opacity: 1,
}).addTo(routeLayer.current);

L.circleMarker(coordinates[0], {
  radius: 7,
  color: '#FFFFFF',
  fillColor: '#16A34A',
  fillOpacity: 1,
  weight: 3,
}).addTo(routeLayer.current).bindPopup('Your starting location');

L.circleMarker(coordinates[coordinates.length - 1], {
  radius: 7,
  color: '#FFFFFF',
  fillColor: '#EF4444',
  fillOpacity: 1,
  weight: 3,
}).addTo(routeLayer.current).bindPopup('Destination clinic');

        map.current.fitBounds(line.getBounds(), {
          padding: [45, 45],
        });

        const distance = (route.distance / 1000).toFixed(1);
        const duration = Math.round(route.duration / 60);

        onRouteStatus?.(
          `Driving route: ${distance} km · Approximately ${duration} minutes`
        );
      } catch (error) {
        if (error.name === 'AbortError') return;

        onRouteStatus?.(
          error.message || 'Unable to find a route. Please try again.'
        );
      }
    };

    fetchRoute();

    return () => {
      controller.abort();
      routeLayer.current?.clearLayers();
    };
  }, [
    routeTarget?.lat,
    routeTarget?.lng,
    userLocation?.lat,
    userLocation?.lng,
    onRouteStatus,
  ]);

  return (
  <div
    ref={el}
    className={`flowdesk-map ${className}`}
  />
);
}
