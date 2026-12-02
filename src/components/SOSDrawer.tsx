import { Check, Copy, HandHelping, MessageSquareWarning, PhoneCall, ShieldCheck, Volume2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { TranslationDict } from '../i18n/translations';
import type { GeoPoint, Locale, LocalizedText, Shelter } from '../types/safety';

interface SOSDrawerProps {
  open: boolean;
  onClose: () => void;
  t: TranslationDict;
  locale: Locale;
  userLocation: GeoPoint;
  nearestShelter?: Shelter;
  medicalNotes: string;
  defaultShowTab?: boolean;
}

type SituationKey = 'fire' | 'medical' | 'trapped' | 'earthquake';

const SITUATION_KO_TEXT: Record<SituationKey, string> = {
  fire: '화재 발생! 즉시 소방차 출동 바랍니다.',
  medical: '응급 환자/부상자 발생! 구급차 출동 바랍니다.',
  trapped: '고립되어 움직일 수 없습니다. 구조 바랍니다.',
  earthquake: '지진 피해로 긴급 구조가 필요합니다.',
};

interface ShowCard {
  id: string;
  ko: string;
  sub: LocalizedText;
}

const SHOW_CARDS: ShowCard[] = [
  {
    id: 'no-korean',
    ko: '도와주세요! 저는 한국어를 잘 못합니다.',
    sub: {
      ko: '외국인·여행객 도움 요청',
      en: 'Please help me! I do not speak Korean well.',
      zh: '请帮帮我！我不太会说韩语。',
      ja: '助けてください！韓国語があまり話せません。',
    },
  },
  {
    id: 'nearest-shelter',
    ko: '가장 가까운 대피소가 어디인가요?',
    sub: {
      ko: '주변 대피소 길 묻기',
      en: 'Where is the nearest emergency shelter?',
      zh: '请问最近的避难所在哪里？',
      ja: '一番近い避難所はどこですか？',
    },
  },
  {
    id: 'hearing',
    ko: '청각장애가 있습니다. 글로 써서 알려주세요.',
    sub: {
      ko: '청각·언어장애인 의사소통 요청',
      en: 'I am deaf / hard of hearing. Please write it down.',
      zh: '我有听力障碍，请写字告诉我。',
      ja: '聴覚障害があります。文字で書いて教えてください。',
    },
  },
  {
    id: 'medical-help',
    ko: '응급 상황입니다. 119 구급차를 불러주세요!',
    sub: {
      ko: '응급 환자 발생 시 주변에 보여주기',
      en: 'Medical emergency! Please call a 119 ambulance!',
      zh: '紧急医疗情况！请帮我拨打119叫救护车！',
      ja: '救急です。119番で救急車を呼んでください！',
    },
  },
  {
    id: 'pet-shelter',
    ko: '반려동물과 함께 대피할 수 있는 곳을 찾고 있습니다.',
    sub: {
      ko: '반려동물 동반 대피 문의',
      en: 'I am looking for a shelter that allows pets.',
      zh: '我正在寻找可以携带宠物的避难所。',
      ja: 'ペットと一緒に避難できる場所を探しています。',
    },
  },
];

export function SOSDrawer({
  open,
  onClose,
  t,
  locale,
  userLocation,
  nearestShelter,
  medicalNotes,
  defaultShowTab = false,
}: SOSDrawerProps) {
  const [tab, setTab] = useState<'sos' | 'show'>(defaultShowTab ? 'show' : 'sos');
  const [situation, setSituation] = useState<SituationKey>('medical');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setTab(defaultShowTab ? 'show' : 'sos');
    }
  }, [open, defaultShowTab]);

  if (!open) return null;

  const latStr = userLocation.lat.toFixed(5);
  const lngStr = userLocation.lng.toFixed(5);
  const landmarkPart = nearestShelter ? `인근 기준: ${nearestShelter.name.ko} (${nearestShelter.addressKo}) 부근 / ` : '';
  const smsBody = `[119 긴급문자신고] ${SITUATION_KO_TEXT[situation]} ${landmarkPart}GPS: 위도 ${latStr}, 경도 ${lngStr} (https://maps.google.com/?q=${latStr},${lngStr}) / 통화가 어렵습니다.`;
  const smsHref = `sms:119?body=${encodeURIComponent(smsBody)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(smsBody);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const speakKorean = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  };

  const situations: { id: SituationKey; label: string }[] = [
    { id: 'medical', label: t.sos.sitMedical },
    { id: 'fire', label: t.sos.sitFire },
    { id: 'trapped', label: t.sos.sitTrapped },
    { id: 'earthquake', label: t.sos.sitEarthquake },
  ];

  const showTabLabel: LocalizedText = {
    ko: '보여주기 카드 (소통)',
    en: 'Show & Speak Cards',
    zh: '出示沟通卡片',
    ja: '見せる会話カード',
  };

  const sosTabLabel: LocalizedText = {
    ko: '119/112 신고 · SMS',
    en: '119/112 Call & SMS',
    zh: '119/112 报警与短信',
    ja: '119/112 通報・SMS',
  };

  const legalReassurance: LocalizedText = {
    ko: '',
    en: '119 emergency rescue & disaster shelters are free regardless of visa/immigration status (exempt from immigration reporting under Immigration Act Enforcement Decree Art. 92-2).',
    zh: '无论签证或居留身份如何，韩国119急救救援与灾害避难所均免费提供保护，且免除出入境通报义务（出入境管理法施行令第92条之2）。',
    ja: '在留資格・ビザの有無にかかわらず、119救急救助・災害避難所は無料で保護され、出入国通報義務の対象外です（出入国管理法施行令第92条の2）。',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.sos.title}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/75 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 text-slate-900 shadow-2xl sm:rounded-3xl">
        {/* Foreigner Legal Reassurance */}
        {locale !== 'ko' && (
          <div className="mb-3 rounded-xl border border-emerald-300 bg-emerald-50 p-2.5 text-xs font-semibold text-emerald-950">
            <ShieldCheck className="mr-1 inline h-4 w-4 text-emerald-600" />
            {legalReassurance[locale]}
          </div>
        )}

        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-rose-700">
              <PhoneCall className="h-5 w-5" />
              {t.sos.title}
            </h2>
            <p className="mt-1 text-xs text-slate-600">{t.sos.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.sos.close}
            className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setTab('sos')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
              tab === 'sos' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <PhoneCall className="h-3.5 w-3.5" />
            {sosTabLabel[locale]}
          </button>
          <button
            type="button"
            onClick={() => setTab('show')}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
              tab === 'show' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <HandHelping className="h-3.5 w-3.5" />
            {showTabLabel[locale]}
          </button>
        </div>

        {tab === 'sos' ? (
          <>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <a
                href="tel:119"
                className="flex flex-col items-center justify-center rounded-2xl bg-rose-600 px-3 py-4 text-center text-white shadow-sm transition hover:bg-rose-700"
              >
                <span className="text-2xl font-black tracking-tight">119</span>
                <span className="mt-0.5 text-xs font-medium text-rose-100">{t.sos.call119}</span>
              </a>
              <a
                href="tel:112"
                className="flex flex-col items-center justify-center rounded-2xl bg-blue-700 px-3 py-4 text-center text-white shadow-sm transition hover:bg-blue-800"
              >
                <span className="text-2xl font-black tracking-tight">112</span>
                <span className="mt-0.5 text-xs font-medium text-blue-100">{t.sos.call112}</span>
              </a>
              <a
                href="tel:110"
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100"
              >
                <PhoneCall className="h-4 w-4 text-slate-500" />
                {t.sos.call110}
              </a>
              <a
                href="tel:1577-1366"
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100"
              >
                <PhoneCall className="h-4 w-4 text-emerald-600" />
                {t.sos.callDanuri}
              </a>
            </div>

            <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50/70 p-4">
              <div className="flex items-center gap-2 font-bold text-rose-900">
                <MessageSquareWarning className="h-4 w-4 text-rose-600" />
                <h3 className="text-sm">{t.sos.smsTitle}</h3>
              </div>
              <p className="mt-1 text-xs text-rose-900/80">{t.sos.smsDesc}</p>

              <p className="mt-3 text-xs font-semibold text-slate-700">{t.sos.situationLabel}</p>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {situations.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSituation(s.id)}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                      situation === s.id
                        ? 'border-rose-600 bg-rose-600 text-white'
                        : 'border-rose-200 bg-white text-slate-700 hover:bg-rose-100/60'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3 font-mono text-xs leading-relaxed text-slate-800">
                {smsBody}
              </div>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <a
                  href={smsHref}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-xs font-bold text-white hover:bg-slate-800"
                >
                  <MessageSquareWarning className="h-4 w-4" />
                  {t.sos.sendSms119}
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold text-slate-800 hover:bg-slate-50"
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                  {copied ? t.sos.copied : t.sos.copyLocation}
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="mt-4 space-y-2.5">
            {medicalNotes.trim() && (
              <div className="rounded-2xl border-2 border-rose-500 bg-rose-50 p-3.5">
                <div className="text-[11px] font-extrabold uppercase text-rose-700">
                  {locale === 'ko' ? '내 의료·감각 메모 (구급대원에게 보여주세요)' : 'My Medical / Sensory Notes'}
                </div>
                <div className="mt-1 text-base font-black text-slate-950">{medicalNotes}</div>
              </div>
            )}

            {SHOW_CARDS.map((card) => (
              <div
                key={card.id}
                className="flex items-center justify-between gap-3 rounded-2xl border-2 border-slate-900 bg-slate-50 p-3.5"
              >
                <div className="min-w-0">
                  <div className="text-base font-black leading-snug text-slate-950">{card.ko}</div>
                  <div className="mt-1 text-xs font-medium text-slate-600">{card.sub[locale]}</div>
                </div>
                {'speechSynthesis' in window && (
                  <button
                    type="button"
                    onClick={() => speakKorean(card.ko)}
                    aria-label="Speak in Korean"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white hover:bg-slate-700"
                  >
                    <Volume2 className="h-5 w-5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
