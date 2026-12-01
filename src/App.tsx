import { useCallback, useEffect, useState } from 'react';
import { BottomNav, type NavTab } from './components/BottomNav';
import { Header } from './components/Header';
import { SOSDrawer } from './components/SOSDrawer';
import { translations } from './i18n/translations';
import { AlertsPage } from './pages/AlertsPage';
import { GuidesPage } from './pages/GuidesPage';
import { PlanPage } from './pages/PlanPage';
import { SheltersPage } from './pages/SheltersPage';
import { PRESET_LOCATIONS } from './services/geo';
import { offlineStore } from './services/offlineStore';
import { fetchAlerts, getBundledShelters } from './services/safetyDataAdapter';
import type {
  CustomKitItem,
  DisasterCategory,
  EmergencyPlan,
  GeoPoint,
  Locale,
  SafetyAlert,
  UserProfileTag,
} from './types/safety';

export default function App() {
  const [locale, setLocale] = useState<Locale>(() => offlineStore.getLocale());
  const [a11yMode, setA11yMode] = useState<boolean>(() => offlineStore.getA11yMode());
  const [darkMode, setDarkMode] = useState<boolean>(() => offlineStore.getDarkMode());
  const [activeTab, setActiveTab] = useState<NavTab>('alerts');
  const [sosOpen, setSosOpen] = useState(false);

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

  // Sync HTML attributes & modes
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

  const emergencyCount = alerts.filter((a) => a.severity === 'emergency' || a.severity === 'urgent').length;

  return (
    <div className="app-shell min-h-screen bg-slate-50 pb-24 transition-colors">
      <Header
        t={t}
        locale={locale}
        onChangeLocale={setLocale}
        isOffline={isOffline}
        simulatedOffline={simulatedOffline}
        onToggleSimulatedOffline={() => setSimulatedOffline((v) => !v)}
        a11yMode={a11yMode}
        onToggleA11y={() => setA11yMode((v) => !v)}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((v) => !v)}
        onOpenSOS={() => setSosOpen(true)}
      />

      <main className="mx-auto max-w-3xl px-3 py-4 sm:px-4">
        {activeTab === 'alerts' && (
          <AlertsPage
            t={t}
            locale={locale}
            alerts={alerts}
            dataMode={dataMode}
            subscribedRegions={subscribedRegions}
            onToggleRegion={handleToggleRegion}
            onRefresh={() => void loadAlerts()}
            onJumpToShelters={(point) => {
              setUserLocation(point);
              setActiveTab('shelters');
            }}
            onJumpToGuide={(cat) => {
              setGuideCategory(cat);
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
            onChangeLocation={setUserLocation}
            onRequestGPS={handleRequestGPS}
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
        activeTab={activeTab}
        onSelect={setActiveTab}
        emergencyCount={emergencyCount}
      />

      <SOSDrawer
        open={sosOpen}
        onClose={() => setSosOpen(false)}
        t={t}
        locale={locale}
        userLocation={userLocation}
        medicalNotes={plan.medicalNotes}
      />
    </div>
  );
}
