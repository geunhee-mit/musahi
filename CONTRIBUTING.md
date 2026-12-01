# Contributing to 안심이 (Ansimi)

시빅해커, 번역가, 디자이너, 재난안전 전문가 누구나 기여할 수 있습니다!

## 누구나 쉽게 기여할 수 있는 영역

1. **다국어 번역 확장 (`src/i18n/translations.ts`, `src/data/`)**
   - 현재 지원: 한국어(`ko`), English(`en`), 中文(`zh`), 日本語(`ja`)
   - 추가 환영: 베트남어(`vi`), 태국어(`th`), 몽골어(`mn`), 우즈베크어(`uz`), 러시아어(`ru`) 등 국내 체류 외국인 비율이 높은 언어
2. **전국 대피소 정적 스냅샷 자동화**
   - 행정안전부 재난안전데이터공유플랫폼(`safetydata.go.kr`, `DSSP-IF-10941`) 데이터를 GitHub Actions로 주기적 압축 GeoJSON 스냅샷으로 생성해 오프라인 커버리지를 전국 단위로 확대하는 PR을 환영합니다.
3. **접근성(a11y) 개선**
   - 스크린리더, 저시력 고대비 모드, 청각장애인용 119 문자신고 UX 개선

## 개발 실행 방법

```bash
npm install
npm run dev
```

## Pull Request 체크리스트
- `npm run build` (TypeScript + Vite PWA 빌드) 통과 확인
- 오프라인 모드(헤더의 온라인/오프라인 토글)에서도 정상 동작하는지 확인
- 새 텍스트 추가 시 4개 언어 키 누락 여부 확인
