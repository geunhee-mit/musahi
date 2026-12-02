/**
 * 무사히 (Musahi) 프라이버시 우선 비식별 분석 모듈 (Umami)
 *
 * 원칙:
 * 1. 쿠키 없음 · ~2KB 초경량 · 오프라인/차단 시 에러 없이 조용히 무시
 * 2. 개인정보(GPS 위경도, 전화번호, 의료 메모, 집결지 텍스트)는 절대 전송하지 않음
 * 3. VITE_UMAMI_WEBSITE_ID가 설정된 환경에서만 스크립트를 지연 로드
 */

declare global {
  interface Window {
    umami?: {
      track: (eventName: string, eventData?: Record<string, string | number | boolean>) => void;
    };
  }
}

const WEBSITE_ID = import.meta.env.VITE_UMAMI_WEBSITE_ID as string | undefined;
const SCRIPT_URL =
  (import.meta.env.VITE_UMAMI_SCRIPT_URL as string | undefined) ||
  'https://cloud.umami.is/script.js';

let initialized = false;

export function initAnalytics(): void {
  if (initialized || !WEBSITE_ID || typeof document === 'undefined') return;
  initialized = true;

  const script = document.createElement('script');
  script.defer = true;
  script.src = SCRIPT_URL;
  script.setAttribute('data-website-id', WEBSITE_ID);
  document.head.appendChild(script);
}

export function trackEvent(
  eventName: string,
  eventData?: Record<string, string | number | boolean>,
): void {
  if (!WEBSITE_ID || typeof window === 'undefined') return;
  try {
    window.umami?.track(eventName, eventData);
  } catch {
    // Never interrupt emergency workflows
  }
}
