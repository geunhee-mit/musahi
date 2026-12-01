import L from 'leaflet';
import { useEffect, useRef } from 'react';
import type { TranslationDict } from '../i18n/translations';
import { buildExternalMapLinks, formatDistance, getBearingDeg, getCompassLabel, getDistanceKm } from '../services/geo';
import type { GeoPoint, Locale, Shelter, ShelterType } from '../types/safety';

interface ShelterMapProps {
  shelters: Shelter[];
  userLocation: GeoPoint;
  locale: Locale;
  t: TranslationDict;
  selectedShelterId: string | null;
  onSelectShelter: (id: string) => void;
  isOffline: boolean;
}

const TYPE_COLORS: Record<ShelterType, string> = {
  civil_defense: '#0f172a',
  earthquake: '#059669',
  climate: '#2563eb',
  medical: '#dc2626',
};

export function ShelterMap({
  shelters,
  userLocation,
  locale,
  t,
  selectedShelterId,
  onSelectShelter,
  isOffline,
}: ShelterMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [userLocation.lat, userLocation.lng],
      zoom: 14,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Re-center when user location changes
  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.setView([userLocation.lat, userLocation.lng], 14, { animate: true });
  }, [userLocation.lat, userLocation.lng]);

  // Render markers when shelters / locale / selection change
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    // User location marker
    L.circleMarker([userLocation.lat, userLocation.lng], {
      radius: 9,
      fillColor: '#2563eb',
      color: '#ffffff',
      weight: 3,
      opacity: 1,
      fillOpacity: 1,
    })
      .bindPopup(`<strong>${t.shelters.locateMe}</strong>`)
      .addTo(layer);

    // Shelter markers
    shelters.forEach((shelter) => {
      const dist = formatDistance(getDistanceKm(userLocation, shelter));
      const bearing = getCompassLabel(getBearingDeg(userLocation, shelter), locale);
      const links = buildExternalMapLinks(shelter.lat, shelter.lng, shelter.name.ko);
      const isSelected = shelter.id === selectedShelterId;

      const marker = L.circleMarker([shelter.lat, shelter.lng], {
        radius: isSelected ? 12 : 9,
        fillColor: TYPE_COLORS[shelter.type],
        color: isSelected ? '#facc15' : '#ffffff',
        weight: isSelected ? 4 : 2.5,
        opacity: 1,
        fillOpacity: 0.95,
      });

      marker.on('click', () => onSelectShelter(shelter.id));

      marker.bindPopup(`
        <div style="min-width:190px;font-size:12px;line-height:1.45">
          <div style="font-weight:700;font-size:13px;margin-bottom:2px">${shelter.name[locale]}</div>
          <div style="color:#475569;margin-bottom:6px">${shelter.address[locale]}</div>
          <div style="font-weight:600;color:#0f172a;margin-bottom:8px">${bearing} · ${dist} · ${shelter.capacity.toLocaleString()}${t.shelters.people}</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <a href="${links.naver}" target="_blank" rel="noopener noreferrer" style="background:#03c75a;color:#fff;padding:4px 8px;border-radius:6px;text-decoration:none;font-weight:600">${t.shelters.naverMap}</a>
            <a href="${links.kakao}" target="_blank" rel="noopener noreferrer" style="background:#fee500;color:#111;padding:4px 8px;border-radius:6px;text-decoration:none;font-weight:600">${t.shelters.kakaoMap}</a>
            <a href="${links.google}" target="_blank" rel="noopener noreferrer" style="background:#2563eb;color:#fff;padding:4px 8px;border-radius:6px;text-decoration:none;font-weight:600">${t.shelters.googleMap}</a>
          </div>
        </div>
      `);

      marker.addTo(layer);

      if (isSelected && mapRef.current) {
        mapRef.current.panTo([shelter.lat, shelter.lng], { animate: true });
        marker.openPopup();
      }
    });
  }, [shelters, userLocation, locale, t, selectedShelterId, onSelectShelter]);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-xs">
      {isOffline && (
        <div className="bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 border-b border-amber-200">
          {t.shelters.offlineMapNotice}
        </div>
      )}
      <div ref={containerRef} className="h-[340px] w-full sm:h-[400px]" />
    </div>
  );
}
