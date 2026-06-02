# 보안 체크리스트

## 앱에 적용된 것

- 보안 헤더: `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`
- HTTPS 운영용 `Strict-Transport-Security`
- Content Security Policy
- 상담 문의 API rate limit
- 제출 API rate limit
- 쉐도잉 API rate limit
- 상담 폼 honeypot
- 상담 폼 최소 제출 시간 검사
- Cloudflare Turnstile 서버 검증 준비
- Supabase RLS SQL
- private storage와 signed URL 운영 전제

## 운영자가 켜야 하는 것

1. Supabase Spend Cap 유지
2. Supabase MFA, 관리자 계정 2FA
3. Netlify 2FA
4. 도메인이 있으면 Cloudflare DNS 프록시
5. Turnstile site key/secret 발급 후 환경변수 입력
6. 학생 업로드/녹음 횟수 제한 유지
7. 월별 사용량 알림 설정

## 피해야 하는 것

- `.env.local`을 GitHub에 올리기
- service role key를 브라우저 코드에 넣기
- Storage 버킷을 전부 public으로 만들기
- 학생 녹음 원본을 계속 저장하기
- Supabase Spend Cap을 끄고 방치하기
