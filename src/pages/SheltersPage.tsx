import {
  Accessibility,
  Building2,
  Clock,
  Compass,
  Crosshair,
  ExternalLink,
  List,
  Map as MapIcon,
  PawPrint,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ShelterMap } from '../components/ShelterMap';
import type { TranslationDict } from '../i18n/translations';
import {
  PRESET_LOCATIONS,
  buildExternalMapLinks,
  formatDistance,
  getBearingDeg,
  getCompassLabel,
  getDistanceKm,
} from '../services/geo';
import type { GeoPoint, Locale, LocalizedText, Shelter, ShelterType } from '../types/safety';

interface SheltersPageProps {
  t: TranslationDict;
  locale: Locale;
  shelters: Shelter[];
  userLocation: GeoPoint;
  onChangeLocation: (point: GeoPoint) => void;
  onRequestGPS: () => void;
  isOffline: boolean;
}

const TYPE_BADGE: Record<ShelterType, string> = {
  civil_defense: 'bg-slate-900 text-white',
  earthquake: 'bg-emerald-600 text-white',
  climate: 'bg-blue-600 text-white',
  medical: 'bg-rose-600 text-white',
};

const PET_LABEL: LocalizedText = {
  ko: '반려동물 동반',
  en: 'Pet-Friendly',
  zh: '可带宠物',
  ja: 'ペット同伴可',
};

export function SheltersPage({
  t,
  locale,
  shelters,
  userLocation,
  onChangeLocation,
  onRequestGPS,
  isOffline,
}: SheltersPageProps) {
  const [typeFilter, setTypeFilter] = useState<'all' | ShelterType>('all');
  const [petOnly, setPetOnly] = useState(false);
  const [wheelchairOnly, setWheelchairOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const sortedShelters = useMemo(() => {
    return shelters
      .filter((s) => (typeFilter === 'all' ? true : s.type === typeFilter))
      .filter((s) => (petOnly ? s.petFriendly : true))
      .filter((s) => (wheelchairOnly ? s.wheelchairAccessible : true))
      .map((s) => ({
        shelter: s,
        distanceKm: getDistanceKm(userLocation, s),
        bearingDeg: getBearingDeg(userLocation, s),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [shelters, typeFilter, petOnly, wheelchairOnly, userLocation]);

  const typeLabel = (type: ShelterType) => {
    if (type === 'civil_defense') return t.shelters.civil_defense;
    if (type === 'earthquake') return t.shelters.earthquake;
    if (type === 'climate') return t.shelters.climate;
    return t.shelters.medical;
  };

  return (
    <section aria-labelledby="shelters-heading" className="space-y-4">
      {/* Header + View Switcher */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id="shelters-heading" className="text-xl font-extrabold text-slate-900">
            {t.shelters.title}
          </h2>
          <p className="text-xs text-slate-500">{t.shelters.subtitle}</p>
        </div>

        <div className="surface-card inline-flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              viewMode === 'map' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" />
            {t.shelters.mapView}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              viewMode === 'list' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            {t.shelters.listView}
          </button>
        </div>
      </div>

      {/* Location Controls */}
      <div className="surface-card flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-2.5">
        <button
          type="button"
          onClick={onRequestGPS}
          className="flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
        >
          <Crosshair className="h-3.5 w-3.5" />
          {t.shelters.locateMe}
        </button>
        <span className="ml-1 text-[11px] font-semibold text-slate-500">{t.shelters.presetCity}</span>
        {PRESET_LOCATIONS.map((loc) => (
          <button
            key={loc.id}
            type="button"
            onClick={() => onChangeLocation({ lat: loc.lat, lng: loc.lng, label: loc.labels[locale] })}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {loc.labels[locale]}
          </button>
        ))}
      </div>

      {/* Shelter Type + Inclusive Accessibility/Pet Filters (Readiness TW + Ansimi Sheet) */}
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'civil_defense', 'earthquake', 'climate', 'medical'] as const).map((type) => {
            const active = typeFilter === type;
            const label = type === 'all' ? t.shelters.all : typeLabel(type);
            return (
              <button
                key={type}
                type="button"
                onClick={() => setTypeFilter(type)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setPetOnly((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition ${
              petOnly
                ? 'bg-amber-500 text-slate-950 shadow-xs'
                : 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
            }`}
          >
            <PawPrint className="h-3.5 w-3.5" />
            {PET_LABEL[locale]}
          </button>
          <button
            type="button"
            onClick={() => setWheelchairOnly((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition ${
              wheelchairOnly
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'border border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
            }`}
          >
            <Accessibility className="h-3.5 w-3.5" />
            {t.shelters.wheelchair}
          </button>
        </div>
      </div>

      {/* Interactive Map */}
      {viewMode === 'map' && (
        <ShelterMap
          shelters={sortedShelters.map((x) => x.shelter)}
          userLocation={userLocation}
          locale={locale}
          t={t}
          selectedShelterId={selectedId}
          onSelectShelter={setSelectedId}
          isOffline={isOffline}
        />
      )}

      {/* Ranked Nearest Shelters List */}
      <div className="space-y-3">
        {sortedShelters.map(({ shelter, distanceKm, bearingDeg }) => {
          const links = buildExternalMapLinks(shelter.lat, shelter.lng, shelter.name.ko);
          const compass = getCompassLabel(bearingDeg, locale);
          const isSelected = selectedId === shelter.id;

          return (
            <article
              key={shelter.id}
              onClick={() => setSelectedId(shelter.id)}
              className={`a11y-card cursor-pointer rounded-2xl border bg-white p-4 shadow-xs transition ${
                isSelected ? 'border-slate-900 ring-2 ring-slate-900/15' : 'border-slate-200 hover:border-slate-400'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${TYPE_BADGE[shelter.type]}`}
                  >
                    {typeLabel(shelter.type)}
                  </span>
                  <h3 className="mt-1.5 text-base font-extrabold text-slate-900">{shelter.name[locale]}</h3>
                  <p className="text-xs text-slate-600">{shelter.address[locale]}</p>
                </div>

                {/* Offline-resilient Compass & Distance Pill */}
                <div className="shrink-0 rounded-xl bg-slate-100 px-3 py-2 text-right">
                  <div className="text-base font-black text-slate-900">{formatDistance(distanceKm)}</div>
                  <div className="mt-0.5 flex items-center justify-end gap-1 text-[11px] font-bold text-rose-700">
                    <Compass
                      className="h-3.5 w-3.5"
                      style={{ transform: `rotate(${Math.round(bearingDeg)}deg)` }}
                    />
                    <span>{compass}</span>
                  </div>
                </div>
              </div>

              {/* Metadata Tags */}
              <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold text-slate-600">
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1">
                  <Users className="h-3.5 w-3.5" />
                  {t.shelters.capacity} {shelter.capacity.toLocaleString()}
                  {t.shelters.people}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1">
                  <Building2 className="h-3.5 w-3.5" />
                  {shelter.isUnderground ? t.shelters.underground : t.shelters.outdoor}
                </span>
                {shelter.petFriendly && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2 py-1 text-amber-900">
                    <PawPrint className="h-3.5 w-3.5" />
                    {PET_LABEL[locale]}
                  </span>
                )}
                {shelter.wheelchairAccessible && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-emerald-800">
                    <Accessibility className="h-3.5 w-3.5" />
                    {t.shelters.wheelchair}
                  </span>
                )}
                {shelter.open24h && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2 py-1 text-blue-800">
                    <Clock className="h-3.5 w-3.5" />
                    {t.shelters.open24h}
                  </span>
                )}
              </div>

              {/* External Map App Deep-Links */}
              <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                <a
                  href={links.naver}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#03c75a] px-2.5 py-1.5 text-xs font-bold text-white hover:opacity-90"
                >
                  {t.shelters.naverMap}
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={links.kakao}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#fee500] px-2.5 py-1.5 text-xs font-bold text-slate-900 hover:opacity-90"
                >
                  {t.shelters.kakaoMap}
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={links.google}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-bold text-white hover:opacity-90"
                >
                  {t.shelters.googleMap}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
