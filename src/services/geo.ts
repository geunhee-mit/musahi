import type { GeoPoint, Locale } from '../types/safety';

const EARTH_RADIUS_KM = 6371;

export function getDistanceKm(from: GeoPoint, to: GeoPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)}m`;
  }
  return `${km.toFixed(1)}km`;
}

export function getBearingDeg(from: GeoPoint, to: GeoPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;
  const lat1 = toRad(from.lat);
  const lat2 = toRad(to.lat);
  const dLng = toRad(to.lng - from.lng);
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

const COMPASS_LABELS: Record<Locale, string[]> = {
  ko: ['북쪽', '북동쪽', '동쪽', '남동쪽', '남쪽', '남서쪽', '서쪽', '북서쪽'],
  en: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'],
  zh: ['北', '东北', '东', '东南', '南', '西南', '西', '西北'],
  ja: ['北', '北東', '東', '南東', '南', '南西', '西', '北西'],
};

export function getCompassLabel(bearingDeg: number, locale: Locale): string {
  const idx = Math.round(bearingDeg / 45) % 8;
  return COMPASS_LABELS[locale][idx];
}

export function buildExternalMapLinks(lat: number, lng: number, nameKo: string) {
  const encodedName = encodeURIComponent(nameKo);
  return {
    naver: `https://map.naver.com/v5/search/${encodedName}?c=${lng},${lat},16,0,0,0,dh`,
    kakao: `https://map.kakao.com/link/to/${encodedName},${lat},${lng}`,
    google: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
  };
}

export const PRESET_LOCATIONS: { id: string; lat: number; lng: number; labels: Record<Locale, string> }[] = [
  {
    id: 'seoul-cityhall',
    lat: 37.5663,
    lng: 126.9779,
    labels: { ko: '서울 시청', en: 'Seoul City Hall', zh: '首尔市政厅', ja: 'ソウル市庁' },
  },
  {
    id: 'seoul-gangnam',
    lat: 37.4979,
    lng: 127.0276,
    labels: { ko: '서울 강남역', en: 'Gangnam Stn', zh: '首尔江南站', ja: 'ソウル江南駅' },
  },
  {
    id: 'busan-haeundae',
    lat: 35.1587,
    lng: 129.1604,
    labels: { ko: '부산 해운대', en: 'Busan Haeundae', zh: '釜山海云台', ja: '釜山・海雲台' },
  },
  {
    id: 'jeju-city',
    lat: 33.4996,
    lng: 126.5312,
    labels: { ko: '제주시청', en: 'Jeju City', zh: '济州市', ja: '済州市' },
  },
];
