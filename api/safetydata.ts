/**
 * Vercel Edge Proxy (/api/safetydata)
 *
 * safetydata.go.kr은 데이터셋별로 serviceKey가 다르게 발급되므로
 * 환경변수를 2개로 분리해 기존 프로젝트(예: CDAP)의 대피소 키를 그대로 재사용할 수 있습니다.
 *
 * - SAFETYDATA_ALERTS_KEY   : 행정안전부_긴급재난문자 (DSSP-IF-00247)
 * - SAFETYDATA_SHELTERS_KEY : 통합대피소/민방위 대피시설 (DSSP-IF-10941, CDAP 키 공유 가능)
 */

export const config = {
  runtime: 'edge',
};

export default async function handler(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const dataset = url.searchParams.get('dataset') ?? 'alerts';
  const region = url.searchParams.get('region') ?? '';

  const env = (globalThis as unknown as { process?: { env?: Record<string, string> } }).process?.env ?? {};
  const apiKey =
    dataset === 'shelters'
      ? env.SAFETYDATA_SHELTERS_KEY || env.SAFETYDATA_API_KEY
      : env.SAFETYDATA_ALERTS_KEY || env.SAFETYDATA_API_KEY;

  if (!apiKey) {
    return new Response(
      JSON.stringify({
        error:
          dataset === 'shelters'
            ? 'SAFETYDATA_SHELTERS_KEY is not configured.'
            : 'SAFETYDATA_ALERTS_KEY is not configured.',
        body: [],
      }),
      {
        status: 503,
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'access-control-allow-origin': '*',
        },
      },
    );
  }

  const endpoint =
    dataset === 'shelters'
      ? 'https://www.safetydata.go.kr/V2/api/DSSP-IF-10941'
      : 'https://www.safetydata.go.kr/V2/api/DSSP-IF-00247';

  const targetUrl = new URL(endpoint);
  targetUrl.searchParams.set('serviceKey', apiKey);
  targetUrl.searchParams.set('returnType', 'json');
  targetUrl.searchParams.set('numOfRows', '100');
  targetUrl.searchParams.set('pageNo', '1');
  if (dataset === 'alerts') {
    // KST 기준 3일 전 날짜(YYYYMMDD)를 조회시작일(crtDt)로 지정해 최신 재난문자만 수신
    const kstNow = new Date(Date.now() + 9 * 60 * 60 * 1000 - 3 * 24 * 60 * 60 * 1000);
    const crtDt = kstNow.toISOString().slice(0, 10).replace(/-/g, '');
    targetUrl.searchParams.set('crtDt', crtDt);
  }
  if (region) {
    targetUrl.searchParams.set('rgnNm', region);
  }

  const upstream = await fetch(targetUrl.toString());
  const data = await upstream.text();

  return new Response(data, {
    status: upstream.status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'access-control-allow-origin': '*',
      'cache-control': 'public, s-maxage=30, stale-while-revalidate=60',
    },
  });
}
