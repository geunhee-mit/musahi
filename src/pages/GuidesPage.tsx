import { CheckCircle2, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DISASTER_GUIDES } from '../data/guides';
import type { TranslationDict } from '../i18n/translations';
import type { DisasterCategory, Locale } from '../types/safety';

interface GuidesPageProps {
  t: TranslationDict;
  locale: Locale;
  selectedCategory: DisasterCategory;
  onSelectCategory: (cat: DisasterCategory) => void;
}

const SPEECH_LANG: Record<Locale, string> = {
  ko: 'ko-KR',
  en: 'en-US',
  zh: 'zh-CN',
  ja: 'ja-JP',
};

export function GuidesPage({ t, locale, selectedCategory, onSelectCategory }: GuidesPageProps) {
  const [speaking, setSpeaking] = useState(false);

  const activeGuide =
    DISASTER_GUIDES.find((g) => g.id === selectedCategory) ?? DISASTER_GUIDES[0];

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [activeGuide.id, locale]);

  const handleToggleSpeech = () => {
    if (!('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const lines = [
      activeGuide.title[locale],
      activeGuide.phases.immediate.title[locale],
      ...activeGuide.phases.immediate.steps.map((s) => s[locale]),
      activeGuide.phases.evacuating.title[locale],
      ...activeGuide.phases.evacuating.steps.map((s) => s[locale]),
      activeGuide.phases.after.title[locale],
      ...activeGuide.phases.after.steps.map((s) => s[locale]),
    ];

    const utterance = new SpeechSynthesisUtterance(lines.join('. '));
    utterance.lang = SPEECH_LANG[locale];
    utterance.rate = 0.95;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  };

  const phases = [
    { key: 'immediate', label: t.guides.phase1, accent: 'bg-rose-600', data: activeGuide.phases.immediate },
    { key: 'evacuating', label: t.guides.phase2, accent: 'bg-orange-500', data: activeGuide.phases.evacuating },
    { key: 'after', label: t.guides.phase3, accent: 'bg-emerald-600', data: activeGuide.phases.after },
  ] as const;

  return (
    <section aria-labelledby="guides-heading" className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id="guides-heading" className="text-xl font-extrabold text-slate-900">
            {t.guides.title}
          </h2>
          <p className="text-xs text-slate-500">{t.guides.subtitle}</p>
        </div>

        {'speechSynthesis' in window && (
          <button
            type="button"
            onClick={handleToggleSpeech}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition ${
              speaking
                ? 'bg-rose-600 text-white'
                : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            {speaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            {speaking ? t.guides.stopReading : t.guides.readAloud}
          </button>
        )}
      </div>

      {/* Disaster Category Pills */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {DISASTER_GUIDES.map((guide) => {
          const active = guide.id === activeGuide.id;
          return (
            <button
              key={guide.id}
              type="button"
              onClick={() => onSelectCategory(guide.id)}
              className={`rounded-2xl border p-3 text-left transition ${
                active
                  ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-800 hover:border-slate-400'
              }`}
            >
              <div className="text-sm font-extrabold">{guide.title[locale]}</div>
              <div className={`mt-1 line-clamp-2 text-[11px] ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                {guide.subtitle[locale]}
              </div>
            </button>
          );
        })}
      </div>

      {/* 3-Phase Action Cards */}
      <div className="space-y-3">
        {phases.map((phase) => (
          <div
            key={phase.key}
            className="a11y-card overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
          >
            <div className={`flex items-center justify-between px-4 py-2.5 text-white ${phase.accent}`}>
              <span className="text-xs font-bold uppercase tracking-wide">{phase.label}</span>
              <span className="text-xs font-semibold opacity-95">{phase.data.title[locale]}</span>
            </div>
            <ul className="divide-y divide-slate-100 p-4">
              {phase.data.steps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2.5 py-2.5 first:pt-0 last:pb-0">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-700" aria-hidden="true" />
                  <span className="text-sm leading-relaxed font-medium text-slate-900">{step[locale]}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
