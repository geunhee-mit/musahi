export type Locale = 'ko' | 'en' | 'zh' | 'ja';

export type LocalizedText = Record<Locale, string>;

export type AlertSeverity = 'emergency' | 'urgent' | 'advisory';

/**
 * 무사히 4단계 실질 긴급성 분류 (Fail-Safe 원칙)
 * - L1: 생명·즉시대피 (Home 자동 긴급 모드 전환)
 * - L2: 위험 주의·대비 (애매한 문자는 안전하게 L2 이상 유지)
 * - L3: 생활·교통·훈련
 * - L4: 실종·찾기 경보 (182 분리)
 */
export type AlertUrgency = 'L1' | 'L2' | 'L3' | 'L4';

export type EvacuationAction = 'evacuate' | 'shelter_in_place';

export type DisasterCategory =
  | 'earthquake'
  | 'flood'
  | 'typhoon'
  | 'wildfire'
  | 'heatcold'
  | 'civil_defense'
  | 'fire';

export interface RawSafetyDataAlert {
  SN: number;
  CRT_DT: string;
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
  urgency: AlertUrgency;
  evacuationAction: EvacuationAction;
  rawStepKo: string;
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

/** 결손정보의 명시 (Honesty of Absence) 3상태 */
export type VerifyState = 'yes' | 'no' | 'unknown';

export interface RawSafetyDataShelter {
  FCLT_NM: string;
  RDNMADR: string;
  LOT: number;
  LAT: number;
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
  stayType: 'short_term' | 'overnight';
  lat: number;
  lng: number;
  capacity: number;
  isUnderground: boolean;
  wheelchairAccessible: VerifyState;
  petFriendly: VerifyState;
  open24h: VerifyState;
  cityTag: string;
  // 시민 현장검증 전에는 undefined / 'unknown' (절대 임의 추정값 기재 금지)
  departmentKo?: string;
  weekdayPhone?: string;
  nightPhone?: string;
  entranceNote?: LocalizedText;
  signage: VerifyState;
  ramp: VerifyState;
  elevatorNote?: LocalizedText;
  accessibleRestroom: VerifyState;
  shower: VerifyState;
  verifiedAt?: string;
  verifiedSource: 'civic_audit' | 'gov_only';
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
  | 'wheelchair'
  | 'visual'
  | 'hearing'
  | 'developmental'
  | 'infant'
  | 'pregnant'
  | 'pet'
  | 'medical'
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
