import {
  AlertTriangle,
  ArrowRight,
  Backpack,
  BellRing,
  BookOpen,
  Compass,
  HandHelping,
  Home as HomeIcon,
  MapPin,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { SURVIVAL_KIT_ITEMS } from '../data/survivalKit';
import type { TranslationDict } from '../i18n/translations';
import { formatDistance, getBearingDeg, getCompassLabel, getDistanceKm } from '../services/geo';
import type {
  DisasterCategory,
  GeoPoint,
  Locale,
  SafetyAlert,
  Shelter,
  UserProfileTag,
} from '../types/safety';

interface HomePageProps {
  t: TranslationDict;
  locale: Locale;
  alerts: SafetyAlert[];
  shelters: Shelter[];
  userLocation: GeoPoint;
  subscribedRegions: string[];
  profileTags: UserProfileTag[];
  checkedKitIds: string[];
  preferShowCard: boolean;
  forceEmergencyMode: boolean;
  onToggleForceEmergency: () => void;
  onOpenAlertFeed: () => void;
  onOpenShelterDetail: (shelter: Shelter) => void;
  onJumpToMap: () => void;
  onJumpToGuide: (cat: DisasterCategory) => void;
  onJumpToPlan: () => void;
  onOpenOnboarding: () => void;
  onOpenSOS: (showCardTab?: boolean) => void;
}

export function HomePage({
  t,
  locale,
  alerts,
  shelters,
  userLocation,
  subscribedRegions,
  profileTags,
  checkedKitIds,
  preferShowCard,
  forceEmergencyMode,
  onToggleForceEmergency,
  onOpenAlertFeed,
  onOpenShelterDetail,
  onJumpToMap,
  onJumpToGuide,
  onJumpToPlan,
  onOpenOnboarding,
  onOpenSOS,
}: HomePageProps) {
  const [selectedL1Idx, setSelectedL1Idx] = useState(0);

  const isCalmSensory = profileTags.includes('developmental');
  const isSemiBasement = profileTags.includes('semibasement');
  const needsWheelchair = profileTags.includes('wheelchair');
  const needsPet = profileTags.includes('pet');
  const needsShowCardPriority =
    preferShowCard || profileTags.includes('hearing') || profileTags.includes('foreigner') || locale !== 'ko';

  // Filter alerts in user's subscribed regions
  const regionalAlerts = useMemo(() => {
    if (subscribedRegions.length === 0) return alerts;
    const matched = alerts.filter((a) => subscribedRegions.some((r) => a.regionKo.includes(r)));
    return matched.length > 0 ? matched : alerts;
  }, [alerts, subscribedRegions]);

  // L1 critical alerts sorted: evacuate (life escape) > shelter_in_place
  const l1Alerts = useMemo(() => {
    return regionalAlerts
      .filter((a) => a.urgency === 'L1')
      .sort((a, b) => (a.evacuationAction === 'evacuate' ? -1 : 1) - (b.evacuationAction === 'evacuate' ? -1 : 1));
  }, [regionalAlerts]);

  const activeEmergency = forceEmergencyMode || l1Alerts.length > 0;
  const activeL1 = l1Alerts[selectedL1Idx] ?? l1Alerts[0] ?? regionalAlerts[0];
  const latestAlert = regionalAlerts.find((a) => a.urgency === 'L1' || a.urgency === 'L2') ?? regionalAlerts[0];

  // Determine Shelter-in-Place vs Evacuate (semi-basement overrides flood shelter_in_place!)
  const shouldShelterInPlace =
    activeL1 &&
    activeL1.evacuationAction === 'shelter_in_place' &&
    !(isSemiBasement && activeL1.category === 'flood');

  // Rank shelters by Q3 Spatial Equity (exact match first, then partial match, then distance)
  const rankedShelters = useMemo(() => {
    return shelters
      .map((s) => {
        const distKm = getDistanceKm(userLocation, s);
        const bearingDeg = getBearingDeg(userLocation, s);
        const wheelchairOk = !needsWheelchair || s.wheelchairAccessible === 'yes';
        const petOk = !needsPet || s.petFriendly === 'yes';
        const exactMatch = wheelchairOk && petOk;
        const matchScore = (wheelchairOk ? 1 : 0) + (petOk ? 1 : 0);
        return { shelter: s, distKm, bearingDeg, exactMatch, matchScore, wheelchairOk, petOk };
      })
      .sort((a, b) => {
        if (a.exactMatch !== b.exactMatch) return a.exactMatch ? -1 : 1;
        if (a.matchScore !== b.matchScore) return b.matchScore - a.matchScore;
        return a.distKm - b.distKm;
      });
  }, [shelters, userLocation, needsWheelchair, needsPet]);

  const topShelter = rankedShelters[0];
  const kitProgress = Math.round((checkedKitIds.length / SURVIVAL_KIT_ITEMS.length) * 100);

  // =========================================================
  // EMERGENCY MODE (3-Action Rule + Calm-Emergency Support)
  // =========================================================
  if (activeEmergency && activeL1) {
    const heroBg = isCalmSensory
      ? 'border-2 border-teal-800 bg-slate-900 text-white'
      : 'border-2 border-rose-600 bg-rose-700 text-white';

    return (
      <section aria-labelledby="home-emergency-heading" className="space-y-4">
        {/* Mode Switch Pill */}
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${
              isCalmSensory ? 'bg-teal-900 text-teal-100' : 'bg-rose-100 text-rose-800'
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            {isCalmSensory
              ? locale === 'ko'
                ? '저자극 긴급 안내 모드'
                : 'Calm-Emergency Mode'
              : locale === 'ko'
                ? '긴급 대응 모드 (L1)'
                : 'Emergency Response Mode (L1)'}
          </span>
          <button
            type="button"
            onClick={onToggleForceEmergency}
            className="text-xs font-semibold text-slate-500 underline hover:text-slate-800"
          >
            {locale === 'ko' ? '평시 화면 보기' : 'View Calm Home'}
          </button>
        </div>

        {/* Composite Alert Switcher (if multiple L1 alerts exist) */}
        {l1Alerts.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            {l1Alerts.map((a, idx) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setSelectedL1Idx(idx)}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  idx === selectedL1Idx
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-300 bg-white text-slate-700'
                }`}
              >
                {locale === 'ko' ? `복합 경보 ${idx + 1}: ${a.region[locale]}` : `Alert ${idx + 1}: ${a.region[locale]}`}
              </button>
            ))}
          </div>
        )}

        {/* ACTION 1: Alert Summary + Shelter-in-Place vs Evacuate Decision */}
        <div className={`rounded-3xl p-5 shadow-md ${heroBg}`}>
          <div className="flex items-center justify-between gap-2 text-xs font-bold opacity-90">
            <span>
              1 · {activeL1.region[locale]} ({activeL1.rawStepKo})
            </span>
            <span>{activeL1.createdAt}</span>
          </div>
          <h2 id="home-emergency-heading" className="mt-2 text-lg font-black leading-snug">
            {shouldShelterInPlace
              ? locale === 'ko'
                ? '지금은 무리하게 나가지 말고 실내 고층에서 대기하세요'
                : 'Shelter in Place — Stay indoors on a higher floor'
              : locale === 'ko'
                ? '즉시 안전한 대피소로 이동하세요'
                : 'Evacuate to a safe shelter immediately'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed opacity-95">{activeL1.message[locale]}</p>
        </div>

        {/* ACTION 2: Best Matched Shelter #1 (with Partial Match Warning) */}
        {topShelter && (
          <div
            onClick={() => onOpenShelterDetail(topShelter.shelter)}
            className="a11y-card cursor-pointer rounded-3xl border-2 border-slate-900 bg-white p-4 shadow-xs transition hover:bg-slate-50"
          >
            <div className="flex items-center justify-between text-xs font-extrabold text-slate-500">
              <span>
                2 · {locale === 'ko' ? '내 조건 맞춤 최단 대피소' : 'Best Matched Nearest Shelter'}
              </span>
              {!topShelter.exactMatch && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] text-amber-900">
                  {locale === 'ko' ? '부분 충족 (결손 확인)' : 'Partial Match'}
                </span>
              )}
            </div>
            <div className="mt-2 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-slate-950">{topShelter.shelter.name[locale]}</h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  {topShelter.shelter.entranceNote
                    ? topShelter.shelter.entranceNote[locale]
                    : topShelter.shelter.address[locale]}
                </p>
                <p className="mt-1 text-xs font-bold text-slate-500">
                  {topShelter.shelter.departmentKo && topShelter.shelter.weekdayPhone
                    ? `${topShelter.shelter.departmentKo} · ${topShelter.shelter.weekdayPhone}`
                    : locale === 'ko'
                      ? '접근성·담당부서 현장 미확인 (탭하여 상세 확인)'
                      : 'Accessibility & office unverified (tap for details)'}
                </p>
              </div>
              <div className="shrink-0 rounded-2xl bg-slate-100 px-3 py-2 text-right">
                <div className="text-base font-black text-slate-950">{formatDistance(topShelter.distKm)}</div>
                <div className="flex items-center justify-end gap-1 text-xs font-bold text-rose-700">
                  <Compass
                    className="h-3.5 w-3.5"
                    style={{ transform: `rotate(${Math.round(topShelter.bearingDeg)}deg)` }}
                  />
                  {getCompassLabel(topShelter.bearingDeg, locale)}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ACTION 3: 1-Tap Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onJumpToGuide(activeL1.category)}
            className="flex min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-extrabold text-white hover:bg-slate-800"
          >
            <BookOpen className="h-4 w-4" />
            <span>3 · {t.alerts.viewGuide}</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenSOS(needsShowCardPriority)}
            className={`flex min-h-[54px] items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold text-white ${
              isCalmSensory ? 'bg-teal-700 hover:bg-teal-800' : 'bg-rose-600 hover:bg-rose-700'
            }`}
          >
            {needsShowCardPriority ? <HandHelping className="h-4 w-4" /> : <PhoneCall className="h-4 w-4" />}
            <span>
              {needsShowCardPriority
                ? locale === 'ko'
                  ? '보여주기 카드 · SOS'
                  : 'Show Card · SOS'
                : t.header.sos}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenAlertFeed}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <BellRing className="h-3.5 w-3.5" />
          {locale === 'ko'
            ? `전체 재난문자·실종경보 보기 (${alerts.length}건)`
            : `View All Alerts & Missing Persons (${alerts.length})`}
        </button>
      </section>
    );
  }

  // =========================================================
  // CALM MODE (평시 맞춤 대비 대시보드)
  // =========================================================
  return (
    <section aria-labelledby="home-calm-heading" className="space-y-4">
      {/* Top Status + Profile Button */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="home-calm-heading" className="flex items-center gap-1.5 text-xl font-extrabold text-slate-900">
            <HomeIcon className="h-5 w-5 text-emerald-600" />
            {locale === 'ko' ? '무사히 맞춤 홈' : 'My Musahi Home'}
          </h2>
          <p className="text-xs text-slate-500">
            {locale === 'ko'
              ? '현재 내 생활권에 즉시대피(L1) 경보가 없습니다.'
              : 'No active L1 evacuation alerts in your regions.'}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {locale === 'ko' ? '내 조건' : 'My Profile'}
          </button>
          <button
            type="button"
            onClick={onToggleForceEmergency}
            className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            {locale === 'ko' ? '긴급모드 체험' : 'Test Emergency'}
          </button>
        </div>
      </div>

      {/* 0-Tap Latest Regional Alert Card + Drill-down to Full Feed */}
      {latestAlert && (
        <div className="a11y-card rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
              <BellRing className="h-4 w-4 text-orange-500" />
              {locale === 'ko' ? '내 지역 최신 재난문자' : 'Latest Alert in Your Area'}
              <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-black text-orange-800">
                {latestAlert.urgency} · {latestAlert.rawStepKo}
              </span>
            </span>
            <button
              type="button"
              onClick={onOpenAlertFeed}
              className="inline-flex items-center gap-0.5 text-xs font-bold text-blue-700 hover:underline"
            >
              {locale === 'ko' ? `전체 보기 (${alerts.length})` : `All (${alerts.length})`}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-2 line-clamp-2 text-sm font-medium text-slate-800">{latestAlert.message[locale]}</p>
          <div className="mt-1.5 text-[11px] text-slate-500">
            {latestAlert.region[locale]} · {latestAlert.createdAt}
          </div>
        </div>
      )}

      {/* Priority Show & Speak Shortcut for Foreigners / Deaf users */}
      {needsShowCardPriority && (
        <button
          type="button"
          onClick={() => onOpenSOS(true)}
          className="flex w-full items-center justify-between rounded-2xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-left transition hover:bg-indigo-100"
        >
          <div className="flex items-center gap-2.5">
            <HandHelping className="h-5 w-5 text-indigo-700" />
            <div>
              <div className="text-sm font-extrabold text-indigo-950">
                {locale === 'ko' ? '한국어 보여주기 카드 · 119 문자신고' : 'Korean Show & Speak Cards · 119 SMS'}
              </div>
              <div className="text-xs text-indigo-800">
                {locale === 'ko'
                  ? '통화가 어렵거나 한국어가 서툴 때 1탭으로 열어보세요'
                  : '1-tap offline Korean emergency cards for rescuers'}
              </div>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-indigo-700" />
        </button>
      )}

      {/* Q3 Tailored Top 2 Nearby Shelters */}
      <div className="a11y-card rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
            <MapPin className="h-4 w-4 text-emerald-600" />
            {locale === 'ko' ? '내 조건으로 미리 보는 대피소 Top 2' : 'Top 2 Shelters for My Profile'}
          </h3>
          <button
            type="button"
            onClick={onJumpToMap}
            className="inline-flex items-center gap-0.5 text-xs font-bold text-slate-600 hover:text-slate-950"
          >
            {locale === 'ko' ? '지도 전체' : 'Full Map'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-3 space-y-2.5">
          {rankedShelters.slice(0, 2).map((item) => (
            <button
              key={item.shelter.id}
              type="button"
              onClick={() => onOpenShelterDetail(item.shelter)}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-left transition hover:border-slate-400"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="truncate text-sm font-extrabold text-slate-900">{item.shelter.name[locale]}</span>
                  {!item.exactMatch && (
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                      {locale === 'ko' ? '부분충족' : 'Partial'}
                    </span>
                  )}
                </div>
                <div className="mt-0.5 truncate text-xs text-slate-600">
                  {item.shelter.entranceNote
                    ? item.shelter.entranceNote[locale]
                    : item.shelter.address[locale]}
                </div>
              </div>
              <div className="shrink-0 text-right">
                <div className="text-sm font-black text-slate-900">{formatDistance(item.distKm)}</div>
                <div className="text-[11px] font-bold text-rose-700">
                  {getCompassLabel(item.bearingDeg, locale)}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Survival Kit Readiness + Quick Plan Link */}
      <button
        type="button"
        onClick={onJumpToPlan}
        className="a11y-card flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs hover:border-slate-400"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <Backpack className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-slate-900">
              {locale === 'ko' ? '내 맞춤 생존가방 & 가족 안부' : 'My Tailored Go-Bag & Safety Check-in'}
            </div>
            <div className="text-xs text-slate-500">
              {locale === 'ko'
                ? `현재 ${kitProgress}% 준비 완료 · 1탭 "나 안전해요" 공유`
                : `${kitProgress}% ready · 1-tap "I'm Safe" sharing`}
            </div>
          </div>
        </div>
        <ShieldCheck className="h-5 w-5 text-emerald-600" />
      </button>
    </section>
  );
}
