import { SAMPLE_ALERTS } from '../data/sampleAlerts';
import { SAMPLE_SHELTERS } from '../data/sampleShelters';
import type {
  AlertSeverity,
  DisasterCategory,
  RawSafetyDataAlert,
  SafetyAlert,
  Shelter,
} from '../types/safety';
import { classifyAlertUrgency, classifyEvacuationAction } from './alertClassifier';
import { resolveKoreanRegionPoint } from './koreaRegions';
import { offlineStore } from './offlineStore';

const CUSTOM_PROXY_URL = import.meta.env.VITE_SAFETYDATA_PROXY_URL as string | undefined;
const API_ENDPOINT = CUSTOM_PROXY_URL || '/api/safetydata';

function mapSeverity(step: string): AlertSeverity {
  if (step.includes('위급')) return 'emergency';
  if (step.includes('긴급')) return 'urgent';
  return 'advisory';
}

function mapCategory(dst: string, msg: string): DisasterCategory {
  const combined = `${dst} ${msg}`;
  if (combined.includes('지진')) return 'earthquake';
  if (combined.includes('호우') || combined.includes('침수') || combined.includes('홍수')) return 'flood';
  if (combined.includes('태풍')) return 'typhoon';
  if (combined.includes('산불')) return 'wildfire';
  if (combined.includes('화재')) return 'fire';
  if (combined.includes('민방위') || combined.includes('공습') || combined.includes('경계경보')) return 'civil_defense';
  return 'heatcold';
}

export function normalizeSafetyDataAlert(raw: RawSafetyDataAlert): SafetyAlert {
  const rawStepKo = raw.EMRG_STEP_NM || '안전안내';
  const dstSeKo = raw.DST_SE_NM || '';
  const msgKo = raw.MSG_CN || '';
  const category = mapCategory(dstSeKo, msgKo);
  const urgency = classifyAlertUrgency(rawStepKo, dstSeKo, msgKo);
  const evacuationAction = classifyEvacuationAction(category, msgKo);
  const point = resolveKoreanRegionPoint(raw.RCPTN_RGN_NM || msgKo);

  return {
    id: `cbs-live-${raw.SN}`,
    serialNo: raw.SN,
    createdAt: (raw.CRT_DT || '').replace(/\//g, '-').slice(0, 16),
    severity: mapSeverity(rawStepKo),
    urgency,
    evacuationAction,
    rawStepKo,
    category,
    regionKo: raw.RCPTN_RGN_NM || '대한민국',
    region: {
      ko: raw.RCPTN_RGN_NM || '대한민국',
      en: raw.RCPTN_RGN_NM || 'South Korea',
      zh: raw.RCPTN_RGN_NM || '韩国',
      ja: raw.RCPTN_RGN_NM || '韓国',
    },
    originalMessageKo: msgKo,
    message: {
      ko: msgKo,
      en: `[MOIS ${urgency} · Auto] ${msgKo}`,
      zh: `[韩国灾难警报 ${urgency}] ${msgKo}`,
      ja: `[韓国災害速報 ${urgency}] ${msgKo}`,
    },
    lat: point.lat,
    lng: point.lng,
    source: 'safetydata-live',
  };
}

export async function fetchAlerts(forceOffline = false): Promise<{
  alerts: SafetyAlert[];
  mode: 'live' | 'cached' | 'sample';
}> {
  if (!forceOffline && navigator.onLine && API_ENDPOINT) {
    try {
      const res = await fetch(`${API_ENDPOINT}?dataset=alerts`, {
        signal: AbortSignal.timeout(6000),
      });
      if (res.ok) {
        const json = (await res.json()) as { body?: RawSafetyDataAlert[] };
        if (Array.isArray(json.body) && json.body.length > 0) {
          const normalized = json.body
            .map(normalizeSafetyDataAlert)
            .sort((a, b) => b.serialNo - a.serialNo || b.createdAt.localeCompare(a.createdAt));
          offlineStore.setCachedAlerts(normalized);
          return { alerts: normalized, mode: 'live' };
        }
      }
    } catch {
      // Fall through to cached or sample data seamlessly
    }
  }

  const cached = offlineStore.getCachedAlerts();
  if (cached && cached.length > 0) {
    return { alerts: cached, mode: 'cached' };
  }

  return { alerts: SAMPLE_ALERTS, mode: 'sample' };
}

export function getBundledShelters(): Shelter[] {
  return SAMPLE_SHELTERS;
}
