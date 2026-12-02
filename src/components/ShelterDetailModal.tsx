import {
  AlertCircle,
  CheckCircle2,
  Compass,
  ExternalLink,
  HelpCircle,
  MapPin,
  Moon,
  PhoneCall,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import { buildExternalMapLinks, formatDistance, getBearingDeg, getCompassLabel, getDistanceKm } from '../services/geo';
import type { GeoPoint, Locale, LocalizedText, Shelter, VerifyState } from '../types/safety';

interface ShelterDetailModalProps {
  shelter: Shelter | null;
  onClose: () => void;
  userLocation: GeoPoint;
  locale: Locale;
  t: TranslationDict;
}

function StateBadge({ state, locale }: { state: VerifyState; locale: Locale }) {
  const labels: Record<VerifyState, LocalizedText> = {
    yes: { ko: '확인됨 · 있음', en: 'Verified: Yes', zh: '已确认：有', ja: '確認済：あり' },
    no: { ko: '확인됨 · 없음(불가)', en: 'Verified: None/No', zh: '已确认：无/不可', ja: '確認済：なし/不可' },
    unknown: { ko: '미확인 (공공데이터 없음)', en: 'Unverified (Not in gov data)', zh: '未确认（公共数据缺失）', ja: '未確認（公共データなし）' },
  };

  if (state === 'yes') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
        <CheckCircle2 className="h-3.5 w-3.5" />
        {labels.yes[locale]}
      </span>
    );
  }
  if (state === 'no') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-900">
        <XCircle className="h-3.5 w-3.5" />
        {labels.no[locale]}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-700">
      <HelpCircle className="h-3.5 w-3.5" />
      {labels.unknown[locale]}
    </span>
  );
}

export function ShelterDetailModal({
  shelter,
  onClose,
  userLocation,
  locale,
  t,
}: ShelterDetailModalProps) {
  if (!shelter) return null;

  const dist = formatDistance(getDistanceKm(userLocation, shelter));
  const bearingDeg = getBearingDeg(userLocation, shelter);
  const compass = getCompassLabel(bearingDeg, locale);
  const links = buildExternalMapLinks(shelter.lat, shelter.lng, shelter.name.ko);

  const stayLabel: LocalizedText =
    shelter.stayType === 'overnight'
      ? { ko: '숙박·거주형 (유형 기준)', en: 'Overnight Type', zh: '过夜型', ja: '宿泊型' }
      : { ko: '단기 피난형 (유형 기준)', en: 'Short-Term Type', zh: '短期避难型', ja: '一時避難型' };

  const legalReassurance: LocalizedText = {
    ko: '',
    en: 'Emergency shelters in Korea are free and open to everyone regardless of visa/immigration status (Enforcement Decree of Immigration Act Art. 92-2).',
    zh: '韩国灾害避难所对所有人免费开放，不受签证或居留身份限制（依据韩国出入境管理法施行令第92条之2）。',
    ja: '韓国の災害避難所は在留資格・ビザの有無にかかわらず誰でも無料で利用できます（出入国管理法施行令第92条の2）。',
  };

  const rows: { label: LocalizedText; state: VerifyState }[] = [
    { label: { ko: '휠체어 접근', en: 'Wheelchair Access', zh: '轮椅通道', ja: '車椅子アクセス' }, state: shelter.wheelchairAccessible },
    { label: { ko: '경사로 유무', en: 'Ramp', zh: '无障碍坡道', ja: 'スロープ' }, state: shelter.ramp },
    { label: { ko: '대피소 표지판(사인)', en: 'Shelter Signage', zh: '避难所标识牌', ja: '避難所標識' }, state: shelter.signage },
    { label: { ko: '장애인 화장실', en: 'Accessible Restroom', zh: '无障碍卫生间', ja: '多目的トイレ' }, state: shelter.accessibleRestroom },
    { label: { ko: '반려동물 동반', en: 'Pet-Friendly', zh: '可带宠物', ja: 'ペット同伴' }, state: shelter.petFriendly },
    { label: { ko: '샤워시설', en: 'Shower Facility', zh: '淋浴设施', ja: 'シャワー設備' }, state: shelter.shower },
    { label: { ko: '24시간 개방 여부', en: 'Open 24h', zh: '24小时开放', ja: '24時間開放' }, state: shelter.open24h },
  ];

  const unverifiedText: LocalizedText = {
    ko: '현장 미확인 (현행 공공데이터에 미기재)',
    en: 'Unverified (Not provided in government open data)',
    zh: '现场未确认（现行公共数据未提供）',
    ja: '現地未確認（現行公共データに記載なし）',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={shelter.name[locale]}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/75 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 text-slate-900 shadow-2xl sm:rounded-3xl">
        {/* Foreigner Legal Reassurance Banner */}
        {locale !== 'ko' && (
          <div className="mb-3 rounded-xl border border-emerald-300 bg-emerald-50 p-2.5 text-xs font-semibold text-emerald-950">
            <ShieldCheck className="mr-1 inline h-4 w-4 text-emerald-600" />
            {legalReassurance[locale]}
          </div>
        )}

        {/* Honesty of Absence Notice for Unverified Shelters */}
        {shelter.verifiedSource === 'gov_only' && (
          <div className="mb-3 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-950">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>
              {locale === 'ko'
                ? '이 대피소는 아직 현장 검증 전입니다. 현행 공공데이터는 주소·수용인원만 제공하므로, 확인되지 않은 접근성·생활시설 정보는 모두 "미확인"으로 표시합니다.'
                : 'Not yet field-verified. Government open data only provides address & capacity; unverified accessibility and facility details are honestly marked "Unverified".'}
            </span>
          </div>
        )}

        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <span className="inline-block rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold text-white">
              {stayLabel[locale]}
            </span>
            <h2 className="mt-1.5 text-lg font-extrabold text-slate-950">{shelter.name[locale]}</h2>
            <p className="text-xs text-slate-600">{shelter.address[locale]}</p>
            <div className="mt-1.5 flex items-center gap-2 text-xs font-bold text-rose-700">
              <Compass className="h-4 w-4" style={{ transform: `rotate(${Math.round(bearingDeg)}deg)` }} />
              <span>
                {compass} · {dist}
              </span>
              <span className="text-slate-500">
                · {t.shelters.capacity} {shelter.capacity.toLocaleString()}
                {t.shelters.people}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* P1: Managing Department (Only show verified phones, never fabricated ones) */}
        <div className="mt-4 rounded-2xl border border-blue-200 bg-blue-50/70 p-3.5">
          <div className="text-xs font-extrabold text-blue-950">
            {locale === 'ko' ? '관리 담당부서 & 비상 연락처' : 'Managing Office & Emergency Contact'}
          </div>
          {shelter.weekdayPhone || shelter.nightPhone ? (
            <>
              {shelter.departmentKo && (
                <div className="mt-1 text-xs font-semibold text-slate-700">{shelter.departmentKo}</div>
              )}
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {shelter.weekdayPhone && (
                  <a
                    href={`tel:${shelter.weekdayPhone}`}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-3 py-2.5 text-xs font-bold text-white hover:bg-blue-800"
                  >
                    <PhoneCall className="h-3.5 w-3.5" />
                    <span>{locale === 'ko' ? `평일 ${shelter.weekdayPhone}` : `Weekday ${shelter.weekdayPhone}`}</span>
                  </a>
                )}
                {shelter.nightPhone && (
                  <a
                    href={`tel:${shelter.nightPhone}`}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    <Moon className="h-3.5 w-3.5" />
                    <span>{locale === 'ko' ? `야간·주말 ${shelter.nightPhone}` : `Night/Wknd ${shelter.nightPhone}`}</span>
                  </a>
                )}
              </div>
            </>
          ) : (
            <div className="mt-1.5 space-y-2">
              <p className="text-xs text-slate-700">
                {locale === 'ko'
                  ? '공공데이터에 담당부서 연락처가 기재되어 있지 않습니다. 긴급 시 119 또는 정부민원안내(110)로 문의하세요.'
                  : 'Managing office phone is not listed in open data. In emergencies, call 119 or Gov Helpline 110.'}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href="tel:119"
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-700"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  119
                </a>
                <a
                  href="tel:110"
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  110
                </a>
              </div>
            </div>
          )}
        </div>

        {/* P1: Entrance & Elevator Notes (Honest fallback) */}
        <div className="mt-4 space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div>
              <div className="font-extrabold text-slate-900">
                {locale === 'ko' ? '접근 가능 출입구 안내' : 'Accessible Entrance Note'}
              </div>
              <div className="mt-0.5 text-slate-600">
                {shelter.entranceNote ? shelter.entranceNote[locale] : unverifiedText[locale]}
              </div>
            </div>
          </div>
          <div className="flex items-start gap-2 border-t border-slate-200 pt-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
            <div>
              <div className="font-extrabold text-slate-900">
                {locale === 'ko' ? '엘리베이터 운행 층 범위' : 'Elevator Coverage'}
              </div>
              <div className="mt-0.5 text-slate-600">
                {shelter.elevatorNote ? shelter.elevatorNote[locale] : unverifiedText[locale]}
              </div>
            </div>
          </div>
        </div>

        {/* P1: Honesty of Absence (3-State Verification Table) */}
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-extrabold text-slate-900">
              {locale === 'ko' ? '접근성 · 생활시설 (결손정보 명시)' : 'Accessibility & Facilities (Honesty of Absence)'}
            </h3>
            <span className="text-[11px] font-semibold text-slate-500">
              {shelter.verifiedSource === 'civic_audit' && shelter.verifiedAt
                ? `${locale === 'ko' ? '시민탐방 검증' : 'Civic Audit'} (${shelter.verifiedAt})`
                : locale === 'ko'
                  ? '행정 기본정보만 존재'
                  : 'Gov Basic Data Only'}
            </span>
          </div>
          <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
            {rows.map((row, idx) => (
              <div key={idx} className="flex items-center justify-between px-3.5 py-2.5 text-xs">
                <span className="font-bold text-slate-800">{row.label[locale]}</span>
                <StateBadge state={row.state} locale={locale} />
              </div>
            ))}
          </div>
        </div>

        {/* External Map Links */}
        <div className="mt-4 flex flex-wrap gap-2">
          <a
            href={links.naver}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#03c75a] px-3 py-2.5 text-xs font-bold text-white"
          >
            {t.shelters.naverMap}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href={links.kakao}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#fee500] px-3 py-2.5 text-xs font-bold text-slate-900"
          >
            {t.shelters.kakaoMap}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href={links.google}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-blue-600 px-3 py-2.5 text-xs font-bold text-white"
          >
            {t.shelters.googleMap}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
