import {
  Accessibility,
  AlertCircle,
  Building2,
  Clock,
  Compass,
  Crosshair,
  ExternalLink,
  Info,
  List,
  Map as MapIcon,
  PawPrint,
  Users,
} from 'lucide-react';
import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import type { TranslationDict } from '../i18n/translations';
import {
  PRESET_LOCATIONS,
  buildExternalMapLinks,
  formatDistance,
  getBearingDeg,
  getCompassLabel,
  getDistanceKm,
} from '../services/geo';
import type { GeoPoint, Locale, LocalizedText, Shelter, ShelterType, UserProfileTag } from '../types/safety';

// Lazy-load Leaflet map chunk so initial Home bundle stays ultra-lightweight
const LazyShelterMap = lazy(() =>
  import('../components/ShelterMap').then((m) => ({ default: m.ShelterMap })),
);

interface SheltersPageProps {
  t: TranslationDict;
  locale: Locale;
  shelters: Shelter[];
  userLocation: GeoPoint;
  profileTags: UserProfileTag[];
  onChangeLocation: (point: GeoPoint) => void;
  onRequestGPS: () => void;
  onOpenShelterDetail: (shelter: Shelter) => void;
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
  profileTags,
  onChangeLocation,
  onRequestGPS,
  onOpenShelterDetail,
  isOffline,
}: SheltersPageProps) {
  const isVisualImpaired = profileTags.includes('visual');

  const [typeFilter, setTypeFilter] = useState<'all' | ShelterType>('all');
  const [petOnly, setPetOnly] = useState<boolean>(() => profileTags.includes('pet'));
  const [wheelchairOnly, setWheelchairOnly] = useState<boolean>(() => profileTags.includes('wheelchair'));
  const [viewMode, setViewMode] = useState<'map' | 'list'>(() => (isVisualImpaired ? 'list' : 'map'));
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (isVisualImpaired) {
      setViewMode('list');
    }
  }, [isVisualImpaired]);

  const { displayedShelters, isPartialMatchFallback } = useMemo(() => {
    const byType = shelters.filter((s) => (typeFilter === 'all' ? true : s.type === typeFilter));
    const exact = byType
      .filter((s) => (petOnly ? s.petFriendly === 'yes' : true))
      .filter((s) => (wheelchairOnly ? s.wheelchairAccessible === 'yes' : true));

    const source = exact.length > 0 ? exact : byType;
    const isFallback = exact.length === 0 && (petOnly || wheelchairOnly) && byType.length > 0;

    const mapped = source
      .map((s) => ({
        shelter: s,
        distanceKm: getDistanceKm(userLocation, s),
        bearingDeg: getBearingDeg(userLocation, s),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm);

    return { displayedShelters: mapped, isPartialMatchFallback: isFallback };
  }, [shelters, typeFilter, petOnly, wheelchairOnly, userLocation]);

  const typeLabel = (type: ShelterType) => {
    if (type === 'civil_defense') return t.shelters.civil_defense;
    if (type === 'earthquake') return t.shelters.earthquake;
    if (type === 'climate') return t.shelters.climate;
    return t.shelters.medical;
  };

  return (
    <section aria-labelledby="shelters-heading" className="space-y-4">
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

      {/* Filters */}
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

      {/* Partial Match Fallback Notice */}
      {isPartialMatchFallback && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-950"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <span>
            {locale === 'ko'
              ? '선택한 모든 조건을 동시에 충족하는 대피소가 없어, 가장 가까운 부분 충족 대피소와 결손 항목을 표시합니다.'
              : 'No shelter matches all selected conditions simultaneously. Showing nearest partial matches with missing attributes clearly marked.'}
          </span>
        </div>
      )}

      {/* Lazy-Loaded Interactive Map */}
      {viewMode === 'map' && (
        <Suspense
          fallback={
            <div className="flex h-[340px] items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 text-xs font-bold text-slate-500">
              {locale === 'ko' ? '지도 불러오는 중...' : 'Loading map...'}
            </div>
          }
        >
          <LazyShelterMap
            shelters={displayedShelters.map((x) => x.shelter)}
            userLocation={userLocation}
            locale={locale}
            t={t}
            selectedShelterId={selectedId}
            onSelectShelter={setSelectedId}
            isOffline={isOffline}
          />
        </Suspense>
      )}

      {/* Ranked Nearest Shelters List */}
      <div className="space-y-3">
        {displayedShelters.map(({ shelter, distanceKm, bearingDeg }) => {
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
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${TYPE_BADGE[shelter.type]}`}
                    >
                      {typeLabel(shelter.type)}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                      {shelter.stayType === 'overnight'
                        ? locale === 'ko'
                          ? '숙박 가능'
                          : 'Overnight'
                        : locale === 'ko'
                          ? '단기 피난'
                          : 'Short-term'}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-base font-extrabold text-slate-900">{shelter.name[locale]}</h3>
                  <p className="text-xs text-slate-600">
                    {shelter.entranceNote ? shelter.entranceNote[locale] : shelter.address[locale]}
                  </p>
                </div>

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

              <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold text-slate-600">
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1">
                  <Users className="h-3.5 w-3.5" />
                  {shelter.capacity.toLocaleString()}
                  {t.shelters.people}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1">
                  <Building2 className="h-3.5 w-3.5" />
                  {shelter.isUnderground ? t.shelters.underground : t.shelters.outdoor}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 ${
                    shelter.petFriendly === 'yes'
                      ? 'bg-amber-100 text-amber-900'
                      : shelter.petFriendly === 'no'
                        ? 'bg-rose-50 text-rose-800'
                        : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <PawPrint className="h-3.5 w-3.5" />
                  {shelter.petFriendly === 'yes'
                    ? PET_LABEL[locale]
                    : shelter.petFriendly === 'no'
                      ? locale === 'ko'
                        ? '반려동물 불가'
                        : 'No Pets'
                      : locale === 'ko'
                        ? '반려동물 미확인'
                        : 'Pets: Unverified'}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 ${
                    shelter.wheelchairAccessible === 'yes'
                      ? 'bg-emerald-50 text-emerald-800'
                      : shelter.wheelchairAccessible === 'no'
                        ? 'bg-rose-50 text-rose-800'
                        : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <Accessibility className="h-3.5 w-3.5" />
                  {shelter.wheelchairAccessible === 'yes'
                    ? t.shelters.wheelchair
                    : shelter.wheelchairAccessible === 'no'
                      ? locale === 'ko'
                        ? '휠체어 불가'
                        : 'No Wheelchair'
                      : locale === 'ko'
                        ? '휠체어 미확인'
                        : 'Wheelchair: Unverified'}
                </span>
                {shelter.open24h === 'yes' && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2 py-1 text-blue-800">
                    <Clock className="h-3.5 w-3.5" />
                    {t.shelters.open24h}
                  </span>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenShelterDetail(shelter);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                >
                  <Info className="h-3.5 w-3.5" />
                  {locale === 'ko' ? '상세·담당부서·결손정보' : 'Details & Contact'}
                </button>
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
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
