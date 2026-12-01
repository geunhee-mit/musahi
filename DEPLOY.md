# 무사히 (Musahi) 배포 & 공공데이터 실연동 가이드

이 프로젝트는 **별도 백엔드 서버 없이** GitHub + **Cloudflare Pages** 또는 **Vercel** 무료 플랜으로 5분 안에 배포하고 실시간 행안부 재난문자를 연동할 수 있도록 구성되어 있습니다.

---

## 1단계: 재난안전데이터공유플랫폼 API 키 발급 (무료)

1. [재난안전데이터공유플랫폼 (safetydata.go.kr)](https://www.safetydata.go.kr) 회원가입 및 로그인
2. 아래 2개 오픈API 활용 신청 (즉시 승인):
   - **긴급재난문자** (`DSSP-IF-00247`)
   - **민방위 대피시설** (`DSSP-IF-10941`)
3. 마이페이지에서 발급된 **서비스 인증키(serviceKey)** 복사

---

## 2단계: 배포 (Cloudflare Pages 또는 Vercel 택 1)

### 옵션 A: Cloudflare Pages (무제한 대역폭, 시빅테크 추천)
1. 이 폴더를 GitHub 레포지토리에 푸시합니다.
2. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → GitHub 레포 선택
3. 빌드 설정:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. **Settings → Environment variables**에 아래 키 추가:
   - `SAFETYDATA_ALERTS_KEY` = `(긴급재난문자 DSSP-IF-00247 키)`
   - `SAFETYDATA_SHELTERS_KEY` = `(대피소 DSSP-IF-10941 키 — 기존 CDAP에서 쓰던 키 그대로 공유 가능)`
5. 배포 완료! `functions/api/safetydata.ts`가 자동으로 `/api/safetydata` 엔드포인트로 활성화됩니다.

### 옵션 B: Vercel
1. GitHub 레포지토리를 Vercel에서 **Import Project**
2. **Environment Variables**에 `SAFETYDATA_ALERTS_KEY`, `SAFETYDATA_SHELTERS_KEY` 등록
3. **Deploy** 클릭! `api/safetydata.ts`와 `vercel.json`이 자동 적용됩니다.

---

## 3단계: 로컬에서 실시간 API 테스트하기

로컬 개발 시에는 `.env` 파일에 배포된 프록시 주소를 넣으면 실시간 데이터를 바로 받아옵니다:

```env
VITE_SAFETYDATA_PROXY_URL=https://your-ansimi-app.pages.dev/api/safetydata
```

---

## 4단계: 전국 대피소 오프라인 스냅샷 업데이트 (선택)

재난 시 통신이 두절되어도 전국 대피소를 조회할 수 있도록 주기적으로 정적 스냅샷을 갱신할 수 있습니다:

```bash
SAFETYDATA_API_KEY="YOUR_KEY" node scripts/sync-shelters.mjs
```

생성된 `public/data/shelters.snapshot.json`을 커밋하면 PWA Service Worker가 자동으로 오프라인 캐시에 포함합니다.
