export type Locale = 'ko' | 'en' | 'zh' | 'ja';

export type LocalizedText = Record<Locale, string>;

export type AlertSeverity = 'emergency' | 'urgent' | 'advisory';

export type DisasterCategory =
  | 'earthquake'
  | 'flood'
  | 'typhoon'
  | 'wildfire'
  | 'heatcold'
  | 'civil_defense'
  | 'fire';

/**
 * 행정안전부 재난안전데이터공유플랫폼 (safetydata.go.kr)
 * 긴급재난문자 API (DSSP-IF-00247) 원본 스키마
 */
export interface RawSafetyDataAlert {
  SN: number;
  CRT_DT: string; // e.g. "2026/11/30 09:15:00"
  MSG_CN: string;
  RCPTN_RGN_NM: string;
  EMRG_STEP_NM: '위급재난' | '긴급재난' | '안전안내' | string;
  DST_SE_NM: string;
  REG_YMD?: string;
}

export interface SafetyAlert {
  id: string;
  serialNo: number;
  createdAt: string;
  severity: AlertSeverity;
  category: DisasterCategory;
  regionKo: string;
  region: LocalizedText;
  originalMessageKo: string;
  message: LocalizedText;
  lat: number;
  lng: number;
  radiusKm?: number;
  source: 'safetydata-live' | 'cached' | 'sample';
}

export type ShelterType = 'civil_defense' | 'earthquake' | 'climate' | 'medical';

/**
 * 행정안전부 재난안전데이터공유플랫폼 (safetydata.go.kr)
 * 민방위 대피시설 / 지진옥외대피장소 API (DSSP-IF-10941 등) 원본 스키마
 */
export interface RawSafetyDataShelter {
  FCLT_NM: string;
  RDNMADR: string;
  LOT: number; // 경도 (longitude)
  LAT: number; // 위도 (latitude)
  FCLT_SE_NM?: string;
  SHLT_AREA?: number;
  MAX_ACMD_NOP?: number;
  OPN_YN?: string;
}

export interface Shelter {
  id: string;
  name: LocalizedText;
  addressKo: string;
  address: LocalizedText;
  type: ShelterType;
  lat: number;
  lng: number;
  capacity: number;
  isUnderground: boolean;
  wheelchairAccessible: boolean;
  petFriendly: boolean;
  open24h: boolean;
  cityTag: string;
}

export interface GuidePhase {
  title: LocalizedText;
  steps: LocalizedText[];
}

export interface DisasterGuide {
  id: DisasterCategory;
  title: LocalizedText;
  subtitle: LocalizedText;
  color: string;
  phases: {
    immediate: GuidePhase;
    evacuating: GuidePhase;
    after: GuidePhase;
  };
}

export type UserProfileTag =
  | 'infant'
  | 'pet'
  | 'medical'
  | 'wheelchair'
  | 'pregnant'
  | 'semibasement'
  | 'highrise'
  | 'foreigner';

export interface SurvivalKitItem {
  id: string;
  category: 'water_food' | 'medical' | 'comms_light' | 'docs_cash' | 'hygiene_warmth' | 'custom';
  label: LocalizedText;
  note: LocalizedText;
  essential: boolean;
  profileTag?: UserProfileTag;
}

export interface CustomKitItem {
  id: string;
  label: string;
}

export interface FamilyContact {
  id: string;
  name: string;
  relation: string;
  phone: string;
  note?: string;
}

export interface EmergencyPlan {
  primaryMeetingPoint: string;
  secondaryMeetingPoint: string;
  medicalNotes: string;
  contacts: FamilyContact[];
}

export interface GeoPoint {
  lat: number;
  lng: number;
  label?: string;
}
