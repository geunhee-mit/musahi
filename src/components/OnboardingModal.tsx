import { AlertTriangle, Check, Crosshair, Eye, Globe, MessageSquareWarning, ShieldCheck, X } from 'lucide-react';
import { USER_PROFILE_TAGS } from '../data/survivalKit';
import { LOCALE_LABELS } from '../i18n/translations';
import type { Locale, LocalizedText, UserProfileTag } from '../types/safety';

interface OnboardingModalProps {
  open: boolean;
  isFirstVisit: boolean;
  locale: Locale;
  onChangeLocale: (loc: Locale) => void;
  a11yMode: boolean;
  onToggleA11y: () => void;
  preferShowCard: boolean;
  onTogglePreferShowCard: () => void;
  subscribedRegions: string[];
  onToggleRegion: (regionKey: string) => void;
  profileTags: UserProfileTag[];
  onToggleProfileTag: (tag: UserProfileTag) => void;
  onRequestGPS: () => void;
  onEmergencyBypass: () => void;
  onComplete: () => void;
}

const LOCALES: Locale[] = ['ko', 'en', 'zh', 'ja'];
const REGIONS: { key: string; label: LocalizedText }[] = [
  { key: '서울', label: { ko: '서울', en: 'Seoul', zh: '首尔', ja: 'ソウル' } },
  { key: '경기', label: { ko: '경기', en: 'Gyeonggi', zh: '京畿', ja: '京畿' } },
  { key: '부산', label: { ko: '부산', en: 'Busan', zh: '釜山', ja: '釜山' } },
  { key: '제주', label: { ko: '제주', en: 'Jeju', zh: '济州', ja: '済州' } },
];

export function OnboardingModal({
  open,
  isFirstVisit,
  locale,
  onChangeLocale,
  a11yMode,
  onToggleA11y,
  preferShowCard,
  onTogglePreferShowCard,
  subscribedRegions,
  onToggleRegion,
  profileTags,
  onToggleProfileTag,
  onRequestGPS,
  onEmergencyBypass,
  onComplete,
}: OnboardingModalProps) {
  if (!open) return null;

  const txt = {
    ko: {
      bypass: '지금 긴급 상황이에요 → 바로 대피소·SOS 보기',
      title: '15초 만에 내 조건 맞추기',
      subtitle: '로그인 없이 기기에만 저장됩니다. 선택한 조건에 맞춰 첫 화면과 대피소를 골라드려요.',
      q1: '1. 언어 & 보기/소통 방식',
      largeText: '큰 글씨 · 고대비',
      preferShow: '문자·보여주기 카드 우선 (청각/외국인)',
      q2: '2. 내 생활권 + 가족 지역',
      gps: '내 현재 GPS 사용',
      q3: '3. 대피할 때 고려해야 할 조건 (해당 항목 모두 선택)',
      start: '무사히 시작하기',
      skip: '나중에 하기',
    },
    en: {
      bypass: 'Emergency Right Now → Skip to Shelter & SOS',
      title: 'Personalize in 15 Seconds',
      subtitle: 'No login required — saved on your device only. Tailors your home screen & shelters.',
      q1: '1. Language & Display / Communication',
      largeText: 'Large Text & High Contrast',
      preferShow: 'Prioritize Show & Speak Cards / SMS',
      q2: '2. My Area + Family Regions',
      gps: 'Use My Current GPS',
      q3: '3. Evacuation Conditions (Select all that apply)',
      start: 'Start Musahi',
      skip: 'Skip for now',
    },
    zh: {
      bypass: '现在处于紧急情况 → 立即查看避难所与SOS',
      title: '15秒定制您的防灾条件',
      subtitle: '无需登录，仅保存在本机。将为您自动定制首页与避难所推荐。',
      q1: '1. 语言与显示/沟通方式',
      largeText: '大字·高对比度模式',
      preferShow: '优先使用出示卡片与短信求助',
      q2: '2. 所在地区 + 家人地区',
      gps: '使用当前GPS定位',
      q3: '3. 避难时需考虑的条件 (可多选)',
      start: '开始使用 Musahi',
      skip: '稍后设置',
    },
    ja: {
      bypass: '今すぐ緊急事態 → 避難所・SOSへ直接移動',
      title: '15秒で自分の条件を設定',
      subtitle: 'ログイン不要・端末内のみ保存。ホーム画面と避難所を最適化します。',
      q1: '1. 言語・表示・コミュニケーション',
      largeText: '大きい文字・高コントラスト',
      preferShow: '見せるカード・SMS通報を優先',
      q2: '2. 生活圏 + 家族の地域',
      gps: '現在地(GPS)を使う',
      q3: '3. 避難時に配慮が必要な条件 (複数選択可)',
      start: 'Musahiをはじめる',
      skip: 'あとで設定',
    },
  }[locale];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-xs"
    >
      <div className="max-h-[94vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-5 text-slate-900 shadow-2xl">
        {/* Emergency Immediate Bypass Banner */}
        <button
          type="button"
          onClick={onEmergencyBypass}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-rose-600 px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-rose-700"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{txt.bypass}</span>
        </button>

        {/* Title */}
        <div className="mt-4 flex items-start justify-between gap-2">
          <div>
            <h2 id="onboarding-title" className="flex items-center gap-2 text-lg font-extrabold text-slate-950">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              {txt.title}
            </h2>
            <p className="mt-1 text-xs text-slate-600">{txt.subtitle}</p>
          </div>
          {!isFirstVisit && (
            <button
              type="button"
              onClick={onComplete}
              aria-label="Close"
              className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Q1: Language & Accessibility */}
        <div className="mt-5 space-y-2.5">
          <h3 className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
            <Globe className="h-4 w-4 text-slate-500" />
            {txt.q1}
          </h3>
          <div className="grid grid-cols-4 gap-2">
            {LOCALES.map((loc) => (
              <button
                key={loc}
                type="button"
                role="radio"
                aria-checked={locale === loc}
                onClick={() => onChangeLocale(loc)}
                className={`min-h-[44px] rounded-xl border text-xs font-bold transition focus:ring-2 focus:ring-slate-900 ${
                  locale === loc
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                {LOCALE_LABELS[loc]}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              role="checkbox"
              aria-checked={a11yMode}
              onClick={onToggleA11y}
              className={`flex min-h-[48px] items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-bold focus:ring-2 focus:ring-slate-900 ${
                a11yMode
                  ? 'border-amber-500 bg-amber-100 text-slate-950'
                  : 'border-slate-300 bg-white text-slate-700'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Eye className="h-4 w-4" />
                {txt.largeText}
              </span>
              {a11yMode && <Check className="h-4 w-4 text-amber-800" />}
            </button>
            <button
              type="button"
              role="checkbox"
              aria-checked={preferShowCard}
              onClick={onTogglePreferShowCard}
              className={`flex min-h-[48px] items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-bold focus:ring-2 focus:ring-slate-900 ${
                preferShowCard
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-950'
                  : 'border-slate-300 bg-white text-slate-700'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <MessageSquareWarning className="h-4 w-4" />
                {txt.preferShow}
              </span>
              {preferShowCard && <Check className="h-4 w-4 text-indigo-700" />}
            </button>
          </div>
        </div>

        {/* Q2: My Area + Family Regions */}
        <div className="mt-5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-extrabold text-slate-800">{txt.q2}</h3>
            <button
              type="button"
              onClick={onRequestGPS}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-blue-700"
            >
              <Crosshair className="h-3.5 w-3.5" />
              {txt.gps}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {REGIONS.map((r) => {
              const active = subscribedRegions.includes(r.key);
              return (
                <button
                  key={r.key}
                  type="button"
                  role="checkbox"
                  aria-checked={active}
                  onClick={() => onToggleRegion(r.key)}
                  className={`min-h-[44px] rounded-xl border px-4 text-xs font-bold transition focus:ring-2 focus:ring-slate-900 ${
                    active
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {r.label[locale]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Q3: Evacuation Conditions */}
        <div className="mt-5 space-y-2.5">
          <h3 className="text-xs font-extrabold text-slate-800">{txt.q3}</h3>
          <div className="flex flex-wrap gap-2">
            {USER_PROFILE_TAGS.map((tag) => {
              const active = profileTags.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  type="button"
                  role="checkbox"
                  aria-checked={active}
                  onClick={() => onToggleProfileTag(tag.id)}
                  className={`min-h-[44px] rounded-xl border px-3 text-xs font-bold transition focus:ring-2 focus:ring-slate-900 ${
                    active
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                      : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {tag.label[locale]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex gap-2 border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={onComplete}
            className="min-h-[48px] flex-1 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-extrabold text-white hover:bg-slate-800"
          >
            {txt.start}
          </button>
          {isFirstVisit && (
            <button
              type="button"
              onClick={onComplete}
              className="min-h-[48px] rounded-2xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              {txt.skip}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
