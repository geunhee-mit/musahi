import { AlertTriangle, Bell, BookOpen, Clock, MapPin, RefreshCw, Search, ShieldAlert } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { TranslationDict } from '../i18n/translations';
import type { AlertSeverity, DisasterCategory, GeoPoint, Locale, LocalizedText, SafetyAlert } from '../types/safety';

interface AlertsPageProps {
  t: TranslationDict;
  locale: Locale;
  alerts: SafetyAlert[];
  dataMode: 'live' | 'cached' | 'sample';
  subscribedRegions: string[];
  onToggleRegion: (regionKey: string) => void;
  onRefresh: () => void;
  onJumpToShelters: (point: GeoPoint) => void;
  onJumpToGuide: (category: DisasterCategory) => void;
}

const REGION_OPTIONS: { key: string; label: LocalizedText }[] = [
  { key: '서울', label: { ko: '서울', en: 'Seoul', zh: '首尔', ja: 'ソウル' } },
  { key: '경기', label: { ko: '경기', en: 'Gyeonggi', zh: '京畿', ja: '京畿' } },
  { key: '부산', label: { ko: '부산', en: 'Busan', zh: '釜山', ja: '釜山' } },
  { key: '제주', label: { ko: '제주', en: 'Jeju', zh: '济州', ja: '済州' } },
];

const SEVERITY_STYLES: Record<AlertSeverity, { badge: string; border: string }> = {
  emergency: {
    badge: 'bg-rose-600 text-white',
    border: 'border-l-4 border-l-rose-600',
  },
  urgent: {
    badge: 'bg-orange-500 text-white',
    border: 'border-l-4 border-l-orange-500',
  },
  advisory: {
    badge: 'bg-blue-600 text-white',
    border: 'border-l-4 border-l-blue-600',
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
  onJumpToShelters,
  onJumpToGuide,
}: AlertsPageProps) {
  const [filter, setFilter] = useState<'all' | AlertSeverity>('all');
  const [myRegionsOnly, setMyRegionsOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [expandedOriginals, setExpandedOriginals] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return alerts.filter((a) => {
      if (filter !== 'all' && a.severity !== filter) return false;
      if (myRegionsOnly && subscribedRegions.length > 0) {
        const matched = subscribedRegions.some((r) => a.regionKo.includes(r));
        if (!matched) return false;
      }
      if (!q) return true;
      return (
        a.region[locale].toLowerCase().includes(q) ||
        a.regionKo.toLowerCase().includes(q) ||
        a.message[locale].toLowerCase().includes(q) ||
        a.originalMessageKo.toLowerCase().includes(q)
      );
    });
  }, [alerts, filter, myRegionsOnly, subscribedRegions, query, locale]);

  const toggleOriginal = (id: string) => {
    setExpandedOriginals((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const severityLabel = (s: AlertSeverity) => {
    if (s === 'emergency') return t.alerts.emergency;
    if (s === 'urgent') return t.alerts.urgent;
    return t.alerts.advisory;
  };

  const regionBarTitle: LocalizedText = {
    ko: '관심 지역 (내 위치 + 가족 지역)',
    en: 'My Monitored Regions (Me + Family)',
    zh: '关注地区 (本人 + 家人所在地)',
    ja: '登録地域 (現在地 + 家族の地域)',
  };

  const myRegionsOnlyLabel: LocalizedText = {
    ko: '관심 지역만',
    en: 'My Regions Only',
    zh: '仅看关注地区',
    ja: '登録地域のみ',
  };

  return (
    <section aria-labelledby="alerts-heading" className="space-y-4">
      {/* Page Title & Mode Badge */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id="alerts-heading" className="text-xl font-extrabold text-slate-900">
            {t.alerts.title}
          </h2>
          <p className="text-xs text-slate-500">{t.alerts.subtitle}</p>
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

      {/* NERV-style Multi-Region Subscription Bar */}
      <div className="surface-card rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Bell className="h-3.5 w-3.5 text-indigo-600" />
            {regionBarTitle[locale]}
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
            {myRegionsOnlyLabel[locale]}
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

      {/* Search + Severity Filter Chips */}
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
          {(['all', 'emergency', 'urgent', 'advisory'] as const).map((level) => {
            const active = filter === level;
            const label =
              level === 'all'
                ? t.alerts.all
                : level === 'emergency'
                  ? t.alerts.emergency
                  : level === 'urgent'
                    ? t.alerts.urgent
                    : t.alerts.advisory;
            return (
              <button
                key={level}
                type="button"
                onClick={() => setFilter(level)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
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
            const style = SEVERITY_STYLES[alert.severity];
            const showOrig = !!expandedOriginals[alert.id];
            return (
              <article
                key={alert.id}
                className={`a11y-card rounded-2xl border border-slate-200 bg-white p-4 shadow-xs ${style.border}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${style.badge}`}
                    >
                      {alert.severity === 'emergency' ? (
                        <ShieldAlert className="h-3.5 w-3.5" />
                      ) : (
                        <AlertTriangle className="h-3.5 w-3.5" />
                      )}
                      {severityLabel(alert.severity)}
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
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
