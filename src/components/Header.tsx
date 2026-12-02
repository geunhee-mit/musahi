import { Compass, Eye, Globe, Moon, PhoneCall, SlidersHorizontal, Sun, Wifi, WifiOff } from 'lucide-react';
import { LOCALE_LABELS, type TranslationDict } from '../i18n/translations';
import type { Locale } from '../types/safety';

interface HeaderProps {
  t: TranslationDict;
  locale: Locale;
  onChangeLocale: (locale: Locale) => void;
  isOffline: boolean;
  simulatedOffline: boolean;
  onToggleSimulatedOffline: () => void;
  a11yMode: boolean;
  onToggleA11y: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenOnboarding: () => void;
  onOpenSOS: () => void;
}

const LOCALES: Locale[] = ['ko', 'en', 'zh', 'ja'];

export function Header({
  t,
  locale,
  onChangeLocale,
  isOffline,
  simulatedOffline,
  onToggleSimulatedOffline,
  a11yMode,
  onToggleA11y,
  darkMode,
  onToggleDarkMode,
  onOpenOnboarding,
  onOpenSOS,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-slate-900 text-white shadow-md">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-1.5 px-3 py-2.5 sm:px-4">
        {/* Brand */}
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-600 shadow-inner">
            <Compass className="h-5 w-5 text-white" aria-hidden="true" />
          </div>
          <div className="min-w-0 leading-tight">
            <h1 className="truncate text-base font-bold tracking-tight">{t.appName}</h1>
            <p className="truncate text-[11px] text-slate-300">{t.appSubtitle}</p>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1 sm:gap-1.5">
          {/* Online / Offline status toggle */}
          <button
            type="button"
            onClick={onToggleSimulatedOffline}
            title={t.header.offlineSimHint}
            className={`flex items-center gap-1 rounded-full px-2 py-1.5 text-xs font-semibold transition ${
              isOffline
                ? 'bg-amber-400 text-slate-950'
                : 'bg-slate-800 text-emerald-300 hover:bg-slate-700'
            }`}
          >
            {isOffline ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">
              {isOffline ? (simulatedOffline ? `${t.header.offline} (Test)` : t.header.offline) : t.header.online}
            </span>
          </button>

          {/* NERV-style OLED Power-Save Dark Mode */}
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-pressed={darkMode}
            title={locale === 'ko' ? '정전 대비 절전 다크모드' : 'OLED Power-Save Dark Mode'}
            className={`flex items-center rounded-full p-1.5 transition ${
              darkMode
                ? 'bg-indigo-500 text-white ring-1 ring-indigo-300'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          {/* Accessibility Large Text / High Contrast toggle */}
          <button
            type="button"
            onClick={onToggleA11y}
            aria-pressed={a11yMode}
            title={a11yMode ? t.header.a11yOn : t.header.a11yOff}
            className={`flex items-center gap-1 rounded-full px-2 py-1.5 text-xs font-semibold transition ${
              a11yMode
                ? 'bg-yellow-300 text-slate-950 ring-2 ring-white'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{a11yMode ? t.header.a11yOn : t.header.a11yOff}</span>
          </button>

          {/* Language Switcher */}
          <div className="relative flex items-center rounded-full bg-slate-800 px-2 py-1 text-xs">
            <Globe className="mr-1 h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
            <select
              aria-label="Language"
              value={locale}
              onChange={(e) => onChangeLocale(e.target.value as Locale)}
              className="cursor-pointer bg-transparent pr-1 font-medium text-white outline-none"
            >
              {LOCALES.map((loc) => (
                <option key={loc} value={loc} className="bg-slate-900 text-white">
                  {LOCALE_LABELS[loc]}
                </option>
              ))}
            </select>
          </div>

          {/* Profile Query Settings */}
          <button
            type="button"
            onClick={onOpenOnboarding}
            title={locale === 'ko' ? '내 조건 설정' : 'My Profile Conditions'}
            className="flex items-center rounded-full bg-slate-800 p-1.5 text-slate-200 transition hover:bg-slate-700"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>

          {/* Emergency SOS Button */}
          <button
            type="button"
            onClick={onOpenSOS}
            className="flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-rose-500 active:scale-95 sm:px-3"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            <span>{t.header.sos}</span>
          </button>
        </div>
      </div>

      {/* Offline Banner */}
      {isOffline && (
        <div
          role="status"
          className="border-t border-amber-500/40 bg-amber-100 px-4 py-2 text-center text-xs font-semibold text-amber-950"
        >
          {t.offlineBanner}
        </div>
      )}
    </header>
  );
}
