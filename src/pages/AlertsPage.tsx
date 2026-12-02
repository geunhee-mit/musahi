import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  BookOpen,
  Clock,
  MapPin,
  PhoneCall,
  RefreshCw,
  Search,
  ShieldAlert,
  UserSearch,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { TranslationDict } from '../i18n/translations';
import type { AlertUrgency, DisasterCategory, GeoPoint, Locale, LocalizedText, SafetyAlert } from '../types/safety';

interface AlertsPageProps {
  t: TranslationDict;
  locale: Locale;
  alerts: SafetyAlert[];
  dataMode: 'live' | 'cached' | 'sample';
  subscribedRegions: string[];
  onToggleRegion: (regionKey: string) => void;
  onRefresh: () => void;
  onBackToHome: () => void;
  onJumpToShelters: (point: GeoPoint) => void;
  onJumpToGuide: (category: DisasterCategory) => void;
}

const REGION_OPTIONS: { key: string; label: LocalizedText }[] = [
  { key: '서울', label: { ko: '서울', en: 'Seoul', zh: '首尔', ja: 'ソウル' } },
  { key: '경기', label: { ko: '경기', en: 'Gyeonggi', zh: '京畿', ja: '京畿' } },
  { key: '부산', label: { ko: '부산', en: 'Busan', zh: '釜山', ja: '釜山' } },
  { key: '제주', label: { ko: '제주', en: 'Jeju', zh: '济州', ja: '済州' } },
];

const URGENCY_STYLES: Record<AlertUrgency, { badge: string; border: string; label: LocalizedText }> = {
  L1: {
    badge: 'bg-rose-600 text-white',
    border: 'border-l-4 border-l-rose-600',
    label: { ko: 'L1 즉시대피', en: 'L1 Evacuate', zh: 'L1 立即撤离', ja: 'L1 即時避難' },
  },
  L2: {
    badge: 'bg-orange-500 text-white',
    border: 'border-l-4 border-l-orange-500',
    label: { ko: 'L2 위험주의', en: 'L2 Warning', zh: 'L2 危险预警', ja: 'L2 危険注意' },
  },
  L3: {
    badge: 'bg-slate-600 text-white',
    border: 'border-l-4 border-l-slate-400',
    label: { ko: 'L3 생활·교통', en: 'L3 Traffic/Info', zh: 'L3 交通/生活', ja: 'L3 交通・生活' },
  },
  L4: {
    badge: 'bg-purple-700 text-white',
    border: 'border-l-4 border-l-purple-600',
    label: { ko: 'L4 실종경보', en: 'L4 Missing', zh: 'L4 失踪警报', ja: 'L4 行方不明' },
  },
};

export function AlertsPage({
  t,
  locale,
  alerts,
  dataMode,
  subscribedRegions,
  onToggleRegion,
  onRefresh,
  onBackToHome,
  onJumpToShelters,
  onJumpToGuide,
}: AlertsPageProps) {
  const [urgencyFilter, setUrgencyFilter] = useState<'all' | AlertUrgency>('all');
  const [myRegionsOnly, setMyRegionsOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [expandedOriginals, setExpandedOriginals] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return alerts.filter((a) => {
      if (urgencyFilter !== 'all' && a.urgency !== urgencyFilter) return false;
      if (myRegionsOnly && subscribedRegions.length > 0) {
        if (!subscribedRegions.some((r) => a.regionKo.includes(r))) return false;
      }
      if (!q) return true;
      return (
        a.region[locale].toLowerCase().includes(q) ||
        a.regionKo.toLowerCase().includes(q) ||
        a.message[locale].toLowerCase().includes(q) ||
        a.originalMessageKo.toLowerCase().includes(q)
      );
    });
  }, [alerts, urgencyFilter, myRegionsOnly, subscribedRegions, query, locale]);

  const toggleOriginal = (id: string) => {
    setExpandedOriginals((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section aria-labelledby="alerts-heading" className="space-y-4">
      {/* Back to Home + Title */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <button
            type="button"
            onClick={onBackToHome}
            className="mb-1 inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {locale === 'ko' ? '홈으로 돌아가기' : 'Back to Home'}
          </button>
          <h2 id="alerts-heading" className="text-xl font-extrabold text-slate-900">
            {t.alerts.title}
          </h2>
          <p className="text-xs text-slate-500">
            {locale === 'ko'
              ? '실질 긴급성 4단계(Fail-Safe) · 실종경보·교통안내 자동 분리'
              : '4-Tier Fail-Safe Urgency · Separates Missing Person & Traffic Alerts'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
            {dataMode === 'live' ? t.alerts.liveBadge : t.alerts.sampleBadge}
          </span>
          <button
            type="button"
            onClick={onRefresh}
            className="flex items-center gap-1 rounded-full border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {t.alerts.refresh}
          </button>
        </div>
      </div>

      {/* Multi-Region Subscription Bar */}
      <div className="surface-card rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Bell className="h-3.5 w-3.5 text-indigo-600" />
            {locale === 'ko' ? '관심 지역 (내 위치 + 가족 지역)' : 'My Monitored Regions'}
          </span>
          <button
            type="button"
            onClick={() => setMyRegionsOnly((v) => !v)}
            className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
              myRegionsOnly
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-300 bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {locale === 'ko' ? '관심 지역만' : 'My Regions Only'}
          </button>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {REGION_OPTIONS.map((reg) => {
            const active = subscribedRegions.includes(reg.key);
            return (
              <button
                key={reg.key}
                type="button"
                onClick={() => onToggleRegion(reg.key)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  active
                    ? 'bg-indigo-100 text-indigo-900 ring-1 ring-indigo-400'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
              >
                {active ? '✓ ' : '+ '}
                {reg.label[locale]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search + 4-Tier Urgency Filter */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.alerts.searchPlaceholder}
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'L1', 'L2', 'L3', 'L4'] as const).map((tier) => {
            const active = urgencyFilter === tier;
            const label = tier === 'all' ? t.alerts.all : URGENCY_STYLES[tier].label[locale];
            return (
              <button
                key={tier}
                type="button"
                onClick={() => setUrgencyFilter(tier)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Alert Feed */}
      <div aria-live="polite" className="space-y-3">
        {filtered.length === 0 ? (
          <div className="surface-card rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            {t.alerts.noResults}
          </div>
        ) : (
          filtered.map((alert) => {
            const style = URGENCY_STYLES[alert.urgency];
            const showOrig = !!expandedOriginals[alert.id];
            return (
              <article
                key={alert.id}
                className={`a11y-card rounded-2xl border border-slate-200 bg-white p-4 shadow-xs ${style.border}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${style.badge}`}
                    >
                      {alert.urgency === 'L1' ? (
                        <ShieldAlert className="h-3.5 w-3.5" />
                      ) : alert.urgency === 'L4' ? (
                        <UserSearch className="h-3.5 w-3.5" />
                      ) : (
                        <AlertTriangle className="h-3.5 w-3.5" />
                      )}
                      {style.label[locale]}
                    </span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                      {alert.rawStepKo}
                    </span>
                    <span className="text-xs font-bold text-slate-800">{alert.region[locale]}</span>
                  </div>
                  <span className="flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="h-3.5 w-3.5" />
                    {alert.createdAt}
                  </span>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed font-medium text-slate-900">
                  {alert.message[locale]}
                </p>

                {locale !== 'ko' && (
                  <div className="mt-2">
                    <button
                      type="button"
                      onClick={() => toggleOriginal(alert.id)}
                      className="text-xs font-semibold text-slate-500 underline hover:text-slate-800"
                    >
                      {showOrig ? t.alerts.hideOriginal : t.alerts.showOriginal}
                    </button>
                    {showOrig && (
                      <p className="mt-1.5 rounded-xl bg-slate-100 p-2.5 text-xs text-slate-700">
                        {alert.originalMessageKo}
                      </p>
                    )}
                  </div>
                )}

                <div className="mt-3.5 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                  {alert.urgency === 'L4' ? (
                    <a
                      href="tel:182"
                      className="flex items-center gap-1.5 rounded-xl bg-purple-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-purple-800"
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                      {locale === 'ko' ? '182 실종신고 제보' : 'Call 182 Missing Person Report'}
                    </a>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onJumpToShelters({ lat: alert.lat, lng: alert.lng, label: alert.region[locale] })}
                        className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        {t.alerts.findNearestShelter}
                      </button>
                      <button
                        type="button"
                        onClick={() => onJumpToGuide(alert.category)}
                        className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        {t.alerts.viewGuide}
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
