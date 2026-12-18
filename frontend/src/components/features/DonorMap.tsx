import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { DonorProfile, Location } from '../../types';

interface DonorMapProps {
  donors: DonorProfile[];
  userLocation?: Location | null;
}

export function DonorMap({ donors, userLocation }: DonorMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const centerLat = userLocation?.lat ?? 28.6692;
    const centerLng = userLocation?.lng ?? 77.4538;

    if (!mapRef.current) {
      mapRef.current = L.map(containerRef.current).setView([centerLat, centerLng], 11);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(mapRef.current);
    } else {
      mapRef.current.setView([centerLat, centerLng], 11);
    }

    const map = mapRef.current;

    // Clear existing layers except base tile layer
    map.eachLayer((layer) => {
      if (!(layer instanceof L.TileLayer)) {
        map.removeLayer(layer);
      }
    });

    // User / search center marker
    if (userLocation) {
      L.circleMarker([userLocation.lat, userLocation.lng], {
        radius: 9,
        color: '#1d4ed8',
        fillColor: '#3b82f6',
        fillOpacity: 0.9,
        weight: 2,
      })
        .addTo(map)
        .bindPopup(`<strong>Search Location</strong><br/>${userLocation.city || 'Current Area'}`);
    }

    // Approximate donor area circles & markers (privacy-aware: never exact home address)
    donors.forEach((donor) => {
      if (!donor.location) return;
      const lat = Math.round(donor.location.lat * 100) / 100;
      const lng = Math.round(donor.location.lng * 100) / 100;

      L.circle([lat, lng], {
        radius: 900,
        color: donor.isAvailable ? '#dc2626' : '#9ca3af',
        fillColor: donor.isAvailable ? '#ef4444' : '#d1d5db',
        fillOpacity: 0.18,
        weight: 1.5,
      })
        .addTo(map)
        .bindPopup(
          `<div style="min-width:160px">
            <strong>${donor.name}</strong><br/>
            Blood Group: <strong style="color:#dc2626">${donor.bloodType}</strong><br/>
            Area: ${donor.location.city || 'Nearby'}<br/>
            Status: ${donor.isAvailable ? 'Available' : 'Unavailable'}<br/>
            <small style="color:#6b7280">Approximate area only</small>
          </div>`
        );
    });
  }, [donors, userLocation]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-gray-500 px-1">
        <span>Showing approximate donor areas on OpenStreetMap (exact addresses hidden for privacy)</span>
        <span>{donors.length} donor{donors.length === 1 ? '' : 's'} plotted</span>
      </div>
      <div ref={containerRef} className="h-96 w-full rounded-2xl border border-gray-200 z-0" />
    </div>
  );
}
