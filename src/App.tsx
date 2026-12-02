import { useCallback, useEffect, useMemo, useState } from 'react';
import { BottomNav, type NavTab } from './components/BottomNav';
import { Header } from './components/Header';
import { OnboardingModal } from './components/OnboardingModal';
import { SOSDrawer } from './components/SOSDrawer';
import { ShelterDetailModal } from './components/ShelterDetailModal';
import { translations } from './i18n/translations';
import { AlertsPage } from './pages/AlertsPage';
import { GuidesPage } from './pages/GuidesPage';
import { HomePage } from './pages/HomePage';
import { PlanPage } from './pages/PlanPage';
import { SheltersPage } from './pages/SheltersPage';
import { PRESET_LOCATIONS, getDistanceKm } from './services/geo';
import { trackEvent } from './services/analytics';
import { offlineStore } from './services/offlineStore';
import { fetchAlerts, getBundledShelters } from './services/safetyDataAdapter';
import type {
  CustomKitItem,
  DisasterCategory,
  EmergencyPlan,
  GeoPoint,
  Locale,
  SafetyAlert,
  Shelter,
  UserProfileTag,
} from './types/safety';

export default function App() {
  const [locale, setLocale] = useState<Locale>(() => offlineStore.getLocale());
  const [a11yMode, setA11yMode] = useState<boolean>(() => offlineStore.getA11yMode());
  const [darkMode, setDarkMode] = useState<boolean>(() => offlineStore.getDarkMode());
  const [preferShowCard, setPreferShowCard] = useState<boolean>(() => offlineStore.getPreferShowCard());

  const [onboardingDone, setOnboardingDone] = useState<boolean>(() => offlineStore.getOnboardingDone());
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(() => !offlineStore.getOnboardingDone());

  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [showAlertFeed, setShowAlertFeed] = useState(false);
  const [forceEmergencyMode, setForceEmergencyMode] = useState(false);

  const [sosOpen, setSosOpen] = useState(false);
  const [sosShowCardDefault, setSosShowCardDefault] = useState(false);
  const [detailShelter, setDetailShelter] = useState<Shelter | null>(null);

  // Network & Simulated Offline Mode
  const [browserOffline, setBrowserOffline] = useState<boolean>(() => !navigator.onLine);
  const [simulatedOffline, setSimulatedOffline] = useState<boolean>(false);
  const isOffline = browserOffline || simulatedOffline;

  // Data state
  const [alerts, setAlerts] = useState<SafetyAlert[]>([]);
  const [dataMode, setDataMode] = useState<'live' | 'cached' | 'sample'>('sample');
  const shelters = getBundledShelters();

  // Cross-tab context state
  const [userLocation, setUserLocation] = useState<GeoPoint>({
    lat: PRESET_LOCATIONS[0].lat,
    lng: PRESET_LOCATIONS[0].lng,
  });
  const [guideCategory, setGuideCategory] = useState<DisasterCategory>('earthquake');

  // Local Plan, Persona Profile, Subscribed Regions & Survival Kit
  const [subscribedRegions, setSubscribedRegions] = useState<string[]>(() =>
    offlineStore.getSubscribedRegions(),
  );
  const [profileTags, setProfileTags] = useState<UserProfileTag[]>(() =>
    offlineStore.getProfileTags(),
  );
  const [checkedKitIds, setCheckedKitIds] = useState<string[]>(() => offlineStore.getCheckedKitIds());
  const [customKitItems, setCustomKitItems] = useState<CustomKitItem[]>(() =>
    offlineStore.getCustomKitItems(),
  );
  const [plan, setPlan] = useState<EmergencyPlan>(() => offlineStore.getPlan());

  const t = translations[locale];

  useEffect(() => {
    document.documentElement.lang = locale;
    offlineStore.setLocale(locale);
  }, [locale]);

  useEffect(() => {
    document.documentElement.classList.toggle('a11y-large', a11yMode);
    offlineStore.setA11yMode(a11yMode);
  }, [a11yMode]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark-power-save', darkMode);
    offlineStore.setDarkMode(darkMode);
  }, [darkMode]);

  useEffect(() => {
    const onOnline = () => setBrowserOffline(false);
    const onOffline = () => setBrowserOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const loadAlerts = useCallback(async () => {
    const res = await fetchAlerts(isOffline);
    setAlerts(res.alerts);
    setDataMode(res.mode);
  }, [isOffline]);

  useEffect(() => {
    void loadAlerts();
  }, [loadAlerts]);

  const nearestShelter = useMemo(() => {
    return [...shelters].sort((a, b) => getDistanceKm(userLocation, a) - getDistanceKm(userLocation, b))[0];
  }, [shelters, userLocation]);

  const handleRequestGPS = () => {
    if (!('geolocation' in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => {},
      { enableHighAccuracy: true, timeout: 6000 },
    );
  };

  const handleToggleRegion = (regionKey: string) => {
    setSubscribedRegions((prev) => {
      const next = prev.includes(regionKey) ? prev.filter((r) => r !== regionKey) : [...prev, regionKey];
      offlineStore.setSubscribedRegions(next);
      return next;
    });
  };

  const handleToggleProfileTag = (tag: UserProfileTag) => {
    setProfileTags((prev) => {
      const next = prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag];
      offlineStore.setProfileTags(next);
      return next;
    });
  };

  const handleTogglePreferShowCard = () => {
    setPreferShowCard((prev) => {
      const next = !prev;
      offlineStore.setPreferShowCard(next);
      return next;
    });
  };

  const handleToggleKitItem = (id: string) => {
    setCheckedKitIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      offlineStore.setCheckedKitIds(next);
      return next;
    });
  };

  const handleAddCustomKitItem = (label: string) => {
    setCustomKitItems((prev) => {
      const next = [...prev, { id: `custom-${Date.now()}`, label }];
      offlineStore.setCustomKitItems(next);
      return next;
    });
  };

  const handleRemoveCustomKitItem = (id: string) => {
    setCustomKitItems((prev) => {
      const next = prev.filter((c) => c.id !== id);
      offlineStore.setCustomKitItems(next);
      return next;
    });
  };

  const handleUpdatePlan = (nextPlan: EmergencyPlan) => {
    setPlan(nextPlan);
    offlineStore.setPlan(nextPlan);
  };

  const handleOpenSOS = (showCardTab?: boolean) => {
    const defaultShow =
      showCardTab !== undefined
        ? showCardTab
        : preferShowCard || profileTags.includes('hearing');
    setSosShowCardDefault(defaultShow);
    setSosOpen(true);
    trackEvent('sos_open', { mode: defaultShow ? 'show_card' : 'sos', locale });
  };

  const handleOpenShelterDetail = (shelter: Shelter) => {
    setDetailShelter(shelter);
    trackEvent('shelter_detail_open', {
      verified_source: shelter.verifiedSource,
      type: shelter.type,
    });
  };

  const l1Count = alerts.filter((a) => a.urgency === 'L1').length;

  return (
    <div className="app-shell min-h-screen bg-slate-50 pb-24 transition-colors">
      <Header
        t={t}
        locale={locale}
        onChangeLocale={(loc) => {
          setLocale(loc);
          trackEvent('locale_change', { locale: loc });
        }}
        isOffline={isOffline}
        simulatedOffline={simulatedOffline}
        onToggleSimulatedOffline={() =>
          setSimulatedOffline((v) => {
            const next = !v;
            trackEvent('offline_sim_toggle', { offline: next });
            return next;
          })
        }
        a11yMode={a11yMode}
        onToggleA11y={() => setA11yMode((v) => !v)}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((v) => !v)}
        onOpenOnboarding={() => setOnboardingOpen(true)}
        onOpenSOS={() => handleOpenSOS()}
      />

      <main className="mx-auto max-w-3xl px-3 py-4 sm:px-4">
        {activeTab === 'home' && !showAlertFeed && (
          <HomePage
            t={t}
            locale={locale}
            alerts={alerts}
            shelters={shelters}
            userLocation={userLocation}
            subscribedRegions={subscribedRegions}
            profileTags={profileTags}
            checkedKitIds={checkedKitIds}
            preferShowCard={preferShowCard}
            forceEmergencyMode={forceEmergencyMode}
            onToggleForceEmergency={() => setForceEmergencyMode((v) => !v)}
            onOpenAlertFeed={() => {
              setShowAlertFeed(true);
              trackEvent('alert_feed_open', { locale });
            }}
            onOpenShelterDetail={handleOpenShelterDetail}
            onJumpToMap={() => setActiveTab('shelters')}
            onJumpToGuide={(cat) => {
              setGuideCategory(cat);
              setActiveTab('guides');
            }}
            onJumpToPlan={() => setActiveTab('plan')}
            onOpenOnboarding={() => setOnboardingOpen(true)}
            onOpenSOS={handleOpenSOS}
          />
        )}

        {activeTab === 'home' && showAlertFeed && (
          <AlertsPage
            t={t}
            locale={locale}
            alerts={alerts}
            dataMode={dataMode}
            subscribedRegions={subscribedRegions}
            onToggleRegion={handleToggleRegion}
            onRefresh={() => void loadAlerts()}
            onBackToHome={() => setShowAlertFeed(false)}
            onJumpToShelters={(point) => {
              setUserLocation(point);
              setShowAlertFeed(false);
              setActiveTab('shelters');
            }}
            onJumpToGuide={(cat) => {
              setGuideCategory(cat);
              setShowAlertFeed(false);
              setActiveTab('guides');
            }}
          />
        )}

        {activeTab === 'shelters' && (
          <SheltersPage
            t={t}
            locale={locale}
            shelters={shelters}
            userLocation={userLocation}
            profileTags={profileTags}
            onChangeLocation={setUserLocation}
            onRequestGPS={handleRequestGPS}
            onOpenShelterDetail={handleOpenShelterDetail}
            isOffline={isOffline}
          />
        )}

        {activeTab === 'guides' && (
          <GuidesPage
            t={t}
            locale={locale}
            selectedCategory={guideCategory}
            onSelectCategory={setGuideCategory}
          />
        )}

        {activeTab === 'plan' && (
          <PlanPage
            t={t}
            locale={locale}
            userLocation={userLocation}
            checkedKitIds={checkedKitIds}
            onToggleKitItem={handleToggleKitItem}
            customKitItems={customKitItems}
            onAddCustomKitItem={handleAddCustomKitItem}
            onRemoveCustomKitItem={handleRemoveCustomKitItem}
            profileTags={profileTags}
            onToggleProfileTag={handleToggleProfileTag}
            plan={plan}
            onUpdatePlan={handleUpdatePlan}
          />
        )}
      </main>

      <BottomNav
        t={t}
        locale={locale}
        activeTab={activeTab}
        onSelect={(tab) => {
          setActiveTab(tab);
          if (tab === 'home') setShowAlertFeed(false);
          trackEvent('tab_switch', { tab });
        }}
        l1Count={l1Count}
      />

      <OnboardingModal
        open={onboardingOpen}
        isFirstVisit={!onboardingDone}
        locale={locale}
        onChangeLocale={setLocale}
        a11yMode={a11yMode}
        onToggleA11y={() => setA11yMode((v) => !v)}
        preferShowCard={preferShowCard}
        onTogglePreferShowCard={handleTogglePreferShowCard}
        subscribedRegions={subscribedRegions}
        onToggleRegion={handleToggleRegion}
        profileTags={profileTags}
        onToggleProfileTag={handleToggleProfileTag}
        onRequestGPS={handleRequestGPS}
        onEmergencyBypass={() => {
          offlineStore.setOnboardingDone(true);
          setOnboardingDone(true);
          setOnboardingOpen(false);
          setForceEmergencyMode(true);
          setActiveTab('home');
          setShowAlertFeed(false);
          trackEvent('onboarding_complete', { locale, bypassed: true, tag_count: profileTags.length });
        }}
        onComplete={() => {
          offlineStore.setOnboardingDone(true);
          setOnboardingDone(true);
          setOnboardingOpen(false);
          trackEvent('onboarding_complete', { locale, bypassed: false, tag_count: profileTags.length });
        }}
      />

      <ShelterDetailModal
        shelter={detailShelter}
        onClose={() => setDetailShelter(null)}
        userLocation={userLocation}
        locale={locale}
        t={t}
      />

      <SOSDrawer
        open={sosOpen}
        onClose={() => setSosOpen(false)}
        t={t}
        locale={locale}
        userLocation={userLocation}
        nearestShelter={nearestShelter}
        medicalNotes={plan.medicalNotes}
        defaultShowTab={sosShowCardDefault}
      />
    </div>
  );
}
