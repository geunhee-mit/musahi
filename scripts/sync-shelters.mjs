#!/usr/bin/env node
/**
 * 행정안전부 재난안전데이터공유플랫폼(safetydata.go.kr) 민방위 대피시설(DSSP-IF-10941)
 * 오프라인 정적 스냅샷 동기화 스크립트.
 *
 * 사용법:
 *   SAFETYDATA_API_KEY="발급받은_키" node scripts/sync-shelters.mjs
 *
 * 생성된 public/data/shelters.snapshot.json 파일은 PWA 빌드 시 자동 캐시되어
 * 재난으로 통신이 두절된 오프라인 상태에서도 전국 대피소를 조회할 수 있게 해줍니다.
 */

import fs from 'node:fs/promises';
import path from 'node:path';

const API_KEY = process.env.SAFETYDATA_SHELTERS_KEY || process.env.SAFETYDATA_API_KEY;
if (!API_KEY) {
  console.error('❌ SAFETYDATA_SHELTERS_KEY 환경변수가 필요합니다 (기존 CDAP 대피소 키 재사용 가능).');
  console.error('   예: SAFETYDATA_SHELTERS_KEY="YOUR_KEY" node scripts/sync-shelters.mjs');
  process.exit(1);
}

const ENDPOINT = 'https://www.safetydata.go.kr/V2/api/DSSP-IF-10941';
const NUM_OF_ROWS = 500;
const MAX_PAGES = Number(process.env.MAX_PAGES ?? 4);

async function run() {
  const shelters = [];

  for (let page = 1; page <= MAX_PAGES; page++) {
    const url = new URL(ENDPOINT);
    url.searchParams.set('serviceKey', API_KEY);
    url.searchParams.set('returnType', 'json');
    url.searchParams.set('numOfRows', String(NUM_OF_ROWS));
    url.searchParams.set('pageNo', String(page));

    console.log(`Fetching page ${page}/${MAX_PAGES}...`);
    const res = await fetch(url.toString());
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} while fetching page ${page}`);
    }
    const json = await res.json();
    const rows = Array.isArray(json.body) ? json.body : [];
    if (rows.length === 0) break;

    for (const row of rows) {
      const lat = Number(row.LAT);
      const lng = Number(row.LOT);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

      shelters.push({
        id: `gov-${row.SN ?? shelters.length}`,
        nameKo: row.FCLT_NM || '대피시설',
        addressKo: row.RDNMADR || row.LNM_ADDR || '',
        lat,
        lng,
        capacity: Number(row.MAX_ACMD_NOP) || 0,
        isUnderground: String(row.FCLT_SE_NM || '').includes('지하'),
      });
    }
  }

  const outDir = path.resolve('public/data');
  await fs.mkdir(outDir, { recursive: true });
  const outPath = path.join(outDir, 'shelters.snapshot.json');
  await fs.writeFile(
    outPath,
    JSON.stringify({ updatedAt: new Date().toISOString(), count: shelters.length, shelters }),
    'utf-8',
  );
  console.log(`✅ ${shelters.length}개 대피소 스냅샷 저장 완료: ${outPath}`);
}

run().catch((err) => {
  console.error('❌ 동기화 실패:', err);
  process.exit(1);
});
