import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

/**
 * 로컬 개발(vite dev) 중에도 /api/safetydata 요청을 safetydata.go.kr로 중계해
 * 브라우저 CORS 문제와 클라이언트 키 노출 없이 실시간 재난문자를 테스트할 수 있게 합니다.
 */
function safetyDataDevProxy(env: Record<string, string>): Plugin {
  return {
    name: 'safetydata-dev-proxy',
    configureServer(server) {
      server.middlewares.use('/api/safetydata', async (req, res) => {
        try {
          const reqUrl = new URL(req.url ?? '', 'http://localhost');
          const dataset = reqUrl.searchParams.get('dataset') ?? 'alerts';
          const region = reqUrl.searchParams.get('region') ?? '';

          const apiKey =
            dataset === 'shelters'
              ? env.SAFETYDATA_SHELTERS_KEY || env.SAFETYDATA_API_KEY
              : env.SAFETYDATA_ALERTS_KEY || env.SAFETYDATA_API_KEY;

          if (!apiKey) {
            res.statusCode = 503;
            res.setHeader('content-type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: 'SAFETYDATA_ALERTS_KEY not set in .env.local', body: [] }));
            return;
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
          const body = await upstream.text();

          res.statusCode = upstream.status;
          res.setHeader('content-type', 'application/json; charset=utf-8');
          res.end(body);
        } catch (err) {
          res.statusCode = 502;
          res.setHeader('content-type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: String(err), body: [] }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      tailwindcss(),
      safetyDataDevProxy(env),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon.svg'],
        manifest: {
          name: '무사히 · Musahi',
          short_name: '무사히',
          description: '대한민국 재난안전 통합 오프라인 우선 PWA (안전디딤돌 + Emergency Ready 시빅테크 리빌드)',
          theme_color: '#0f172a',
          background_color: '#f8fafc',
          display: 'standalone',
          orientation: 'portrait',
          start_url: '/',
          lang: 'ko',
          icons: [
            {
              src: 'icon.svg',
              sizes: 'any',
              type: 'image/svg+xml',
              purpose: 'any maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/[a-c]\.tile\.openstreetmap\.org\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'osm-tiles-cache',
                expiration: {
                  maxEntries: 300,
                  maxAgeSeconds: 60 * 60 * 24 * 14,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
      }),
    ],
  };
});
