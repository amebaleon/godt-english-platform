# 갓티영어 공식 홈페이지 + 듣기 학습 플랫폼

`godt_english_site_product_plan.docx`를 바탕으로 만든 Next.js 기반 학원 운영 플랫폼입니다. 공개 홈페이지, 학생 학습 화면, 관리자 운영 화면, API 검증 로직, Supabase 스키마/RLS, Python Worker 골격이 포함되어 있습니다.

## 실행

```powershell
npm.cmd install
npm.cmd run dev
```

브라우저에서 `http://localhost:3000`을 열면 됩니다.

## 검사

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test
npm.cmd run build
npm.cmd run security:audit
npm.cmd run test:e2e
```

## 추천 배포

100명 이하 학원 기준 추천은 Netlify + Supabase Pro입니다.

```powershell
npx.cmd netlify login
npm.cmd run deploy:netlify
```

운영 배포:

```powershell
npm.cmd run deploy:netlify:prod
```

Netlify 설정은 [netlify.toml](C:/godti/netlify.toml)에 들어 있습니다.

## 환경변수

`.env.example`을 `.env.local`로 복사한 뒤 실제 값을 넣습니다.

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `OPENAI_API_KEY`
- `WORKER_API_URL`
- `WORKER_SECRET`
- `APP_BASE_URL`
- `CONTACT_RATE_LIMIT_PER_MINUTE`
- `SUBMISSION_RATE_LIMIT_PER_MINUTE`
- `SHADOWING_RATE_LIMIT_PER_MINUTE`
- `TURNSTILE_SECRET_KEY`
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY`

서버 전용 비밀값은 절대 브라우저 코드나 GitHub에 올리면 안 됩니다.

## 운영 문서

- [100명 이하 비용 가이드](C:/godti/docs/OPERATING_COSTS_UNDER_100.md)
- [Netlify 배포 순서](C:/godti/docs/DEPLOY_NETLIFY.md)
- [보안 체크리스트](C:/godti/docs/SECURITY_CHECKLIST.md)

## 포함된 범위

- 공개 페이지: 홈, 소개, 수업, 커리큘럼, 듣기 시스템, 공지, 상담, 블로그 연결
- 학생 페이지: 대시보드, 숙제 목록, 풀이 화면, 오답 복습, 쉐도잉, 기록
- 관리자 페이지: 대시보드, 학생/반/듣기 세트/업로드/crop 검수/숙제 배포/제출/통계/설정
- API: 상담 문의, 제출 채점, 쉐도잉 비교, 관리자 테스트 생성 목업
- DB: Supabase Postgres schema와 RLS 정책
- Worker: PDF crop job과 쉐도잉 점수 산정 엔드포인트 골격
- 보안: 보안 헤더, CSP, API rate limit, Turnstile 검증 준비, honeypot
