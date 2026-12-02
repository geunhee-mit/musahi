import type { CustomKitItem, EmergencyPlan, Locale, SafetyAlert, UserProfileTag } from '../types/safety';

const KEYS = {
  locale: 'safekorea_locale_v1',
  a11y: 'safekorea_a11y_v1',
  darkMode: 'ansimi_dark_powersave_v1',
  onboardingDone: 'musahi_onboarding_done_v1',
  preferShowCard: 'musahi_prefer_show_card_v1',
  kit: 'safekorea_kit_checked_v1',
  customKit: 'ansimi_custom_kit_v1',
  profileTags: 'ansimi_profile_tags_v1',
  subscribedRegions: 'ansimi_regions_v1',
  plan: 'safekorea_plan_v1',
  cachedAlerts: 'safekorea_cached_alerts_v1',
} as const;

const DEFAULT_PLAN: EmergencyPlan = {
  primaryMeetingPoint: '',
  secondaryMeetingPoint: '',
  medicalNotes: '',
  contacts: [
    {
      id: 'default-1',
      name: '가족 대표 (예시)',
      relation: '가족',
      phone: '010-0000-0000',
    },
  ],
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export const offlineStore = {
  getLocale(): Locale {
    const saved = safeRead<Locale | null>(KEYS.locale, null);
    if (saved) return saved;
    const navLang = navigator.language.toLowerCase();
    if (navLang.startsWith('ja')) return 'ja';
    if (navLang.startsWith('zh')) return 'zh';
    if (navLang.startsWith('en')) return 'en';
    return 'ko';
  },
  setLocale(locale: Locale): void {
    safeWrite(KEYS.locale, locale);
  },

  getOnboardingDone(): boolean {
    return safeRead<boolean>(KEYS.onboardingDone, false);
  },
  setOnboardingDone(done: boolean): void {
    safeWrite(KEYS.onboardingDone, done);
  },

  getPreferShowCard(): boolean {
    return safeRead<boolean>(KEYS.preferShowCard, false);
  },
  setPreferShowCard(prefer: boolean): void {
    safeWrite(KEYS.preferShowCard, prefer);
  },

  getA11yMode(): boolean {
    return safeRead<boolean>(KEYS.a11y, false);
  },
  setA11yMode(enabled: boolean): void {
    safeWrite(KEYS.a11y, enabled);
  },

  getDarkMode(): boolean {
    return safeRead<boolean>(KEYS.darkMode, false);
  },
  setDarkMode(enabled: boolean): void {
    safeWrite(KEYS.darkMode, enabled);
  },

  getCheckedKitIds(): string[] {
    return safeRead<string[]>(KEYS.kit, ['water', 'flashlight', 'id_copy']);
  },
  setCheckedKitIds(ids: string[]): void {
    safeWrite(KEYS.kit, ids);
  },

  getCustomKitItems(): CustomKitItem[] {
    return safeRead<CustomKitItem[]>(KEYS.customKit, []);
  },
  setCustomKitItems(items: CustomKitItem[]): void {
    safeWrite(KEYS.customKit, items);
  },

  getProfileTags(): UserProfileTag[] {
    return safeRead<UserProfileTag[]>(KEYS.profileTags, []);
  },
  setProfileTags(tags: UserProfileTag[]): void {
    safeWrite(KEYS.profileTags, tags);
  },

  getSubscribedRegions(): string[] {
    return safeRead<string[]>(KEYS.subscribedRegions, ['서울', '부산']);
  },
  setSubscribedRegions(regions: string[]): void {
    safeWrite(KEYS.subscribedRegions, regions);
  },

  getPlan(): EmergencyPlan {
    return safeRead<EmergencyPlan>(KEYS.plan, DEFAULT_PLAN);
  },
  setPlan(plan: EmergencyPlan): void {
    safeWrite(KEYS.plan, plan);
  },

  getCachedAlerts(): SafetyAlert[] | null {
    return safeRead<SafetyAlert[] | null>(KEYS.cachedAlerts, null);
  },
  setCachedAlerts(alerts: SafetyAlert[]): void {
    safeWrite(KEYS.cachedAlerts, alerts);
  },
};
