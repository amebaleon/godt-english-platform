# Netlify 배포 순서

## 1. Netlify 로그인

```powershell
cd C:\godti
npx.cmd netlify login
```

## 2. 첫 배포

```powershell
npm.cmd run deploy:netlify
```

질문이 나오면 새 사이트 생성, 빌드 명령 `npm run build`, publish directory `.next`를 선택합니다. 이 프로젝트에는 `netlify.toml`이 이미 들어있어서 대부분 자동으로 잡힙니다.

## 3. 운영 배포

```powershell
npm.cmd run deploy:netlify:prod
```

## 4. Netlify 환경변수

Netlify Dashboard > Site configuration > Environment variables에 다음 값을 넣습니다.

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
OPENAI_API_KEY
WORKER_API_URL
WORKER_SECRET
APP_BASE_URL
CONTACT_RATE_LIMIT_PER_MINUTE
SUBMISSION_RATE_LIMIT_PER_MINUTE
SHADOWING_RATE_LIMIT_PER_MINUTE
TURNSTILE_SECRET_KEY
NEXT_PUBLIC_TURNSTILE_SITE_KEY
```

`SUPABASE_SERVICE_ROLE_KEY`, `OPENAI_API_KEY`, `WORKER_SECRET`, `TURNSTILE_SECRET_KEY`는 서버 전용 비밀값입니다.

## 5. 도메인

도메인을 Netlify에 연결한 뒤 Supabase Auth Redirect URL에 실제 도메인을 추가합니다.
