/**
 * Cloudflare Pages Functions Handler (/api/safetydata)
 *
 * safetydata.go.kr은 데이터셋별 serviceKey가 다르므로 2개 환경변수로 분리 지원합니다:
 * - SAFETYDATA_ALERTS_KEY   : 행정안전부_긴급재난문자 (DSSP-IF-00247)
 * - SAFETYDATA_SHELTERS_KEY : 통합대피소/민방위 대피시설 (DSSP-IF-10941, 기존 CDAP 키 공유 가능)
 */

interface PagesContext {
  request: Request;
  env: {
    SAFETYDATA_ALERTS_KEY?: string;
    SAFETYDATA_SHELTERS_KEY?: string;
    SAFETYDATA_API_KEY?: string;
  };
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const url = new URL(context.request.url);
  const dataset = url.searchParams.get('dataset') ?? 'alerts';
  const region = url.searchParams.get('region') ?? '';

  const apiKey =
    dataset === 'shelters'
      ? context.env.SAFETYDATA_SHELTERS_KEY || context.env.SAFETYDATA_API_KEY
      : context.env.SAFETYDATA_ALERTS_KEY || context.env.SAFETYDATA_API_KEY;

  if (!apiKey) {
    return new Response(
      JSON.stringify({
        error:
          dataset === 'shelters'
            ? 'SAFETYDATA_SHELTERS_KEY is not configured in Cloudflare Pages.'
            : 'SAFETYDATA_ALERTS_KEY is not configured in Cloudflare Pages.',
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
      'cache-control': 'public, max-age=30, s-maxage=30, stale-while-revalidate=60',
    },
  });
}
