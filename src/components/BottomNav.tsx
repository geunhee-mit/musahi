import { BookOpen, ClipboardCheck, Home, MapPin } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { Locale } from '../types/safety';

export type NavTab = 'home' | 'shelters' | 'guides' | 'plan';

interface BottomNavProps {
  t: TranslationDict;
  locale: Locale;
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
  l1Count: number;
}

export function BottomNav({ t, locale, activeTab, onSelect, l1Count }: BottomNavProps) {
  const homeLabel = { ko: '홈', en: 'Home', zh: '首页', ja: 'ホーム' }[locale];

  const items: { id: NavTab; label: string; icon: typeof Home; badge?: number }[] = [
    { id: 'home', label: homeLabel, icon: Home, badge: l1Count },
    { id: 'shelters', label: t.nav.shelters, icon: MapPin },
    { id: 'guides', label: t.nav.guides, icon: BookOpen },
    { id: 'plan', label: t.nav.plan, icon: ClipboardCheck },
  ];

  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md"
    >
      <div className="mx-auto grid max-w-3xl grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex min-h-[60px] flex-col items-center justify-center gap-1 py-2 text-xs font-semibold transition ${
                active ? 'text-rose-600' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {active && <span className="absolute top-0 h-0.5 w-10 rounded-full bg-rose-600" />}
              <div className="relative">
                <Icon className="h-5 w-5" aria-hidden="true" />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </div>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
