# 100명 이하 학원 운영 비용 가이드

100명 이하 갓티영어 운영은 과한 서버 구성이 필요 없습니다. 처음 운영 기준 추천은 다음입니다.

## 추천 구성

| 영역 | 추천 | 월 예상 |
| --- | --- | ---: |
| 웹 배포 | Netlify Free 또는 Personal | $0~$19 |
| DNS/기본 방어 | Cloudflare Free, 불가 시 Netlify 기본 CDN | $0 |
| DB/Auth/Storage | Supabase Pro, Spend Cap 켜기 | $25 |
| STT/API | OpenAI API, 오답 쉐도잉에만 제한 사용 | $3~$20 |
| Worker | 처음엔 미사용 또는 작은 VPS | $0~$10 |

현실적인 합계는 월 $28~$65 정도입니다. 원화로는 환율에 따라 대략 4만~9만 원대로 잡으면 됩니다.

## 비용 폭주 방지 원칙

1. Supabase Spend Cap을 켠 상태로 둡니다.
2. Supabase Storage는 private 버킷을 기본으로 씁니다.
3. 문제 이미지와 오디오는 signed URL로만 제공합니다.
4. 학생 녹음 파일은 저장하지 않고 STT 후 즉시 삭제합니다.
5. 쉐도잉/STT는 오답 문항에만 켭니다.
6. 학생당 STT는 하루 30회, 문항당 3회 정도로 제한합니다.
7. 상담 문의와 로그인 API에 rate limit을 둡니다.
8. Realtime은 초기에 쓰지 않습니다.
9. 업로드 가능한 파일 크기를 제한합니다.
10. 월 1회 Supabase Usage 화면을 확인합니다.

## 100명 이하 예상 사용량

가정:

- 학생 80명
- 한 달 듣기 숙제 8회
- 숙제당 평균 문항 17개
- 오답 문항에만 쉐도잉
- 학생당 월 STT 20~80회

이 규모에서는 DB 용량보다 오디오/문제 이미지 저장량과 STT 요청량을 먼저 봐야 합니다. 그래도 private storage, signed URL, STT 횟수 제한을 지키면 Supabase Pro 기본 범위 안에서 시작할 가능성이 높습니다.

## Vercel을 쓰지 않는 이유

Vercel은 Next.js 배포가 편하지만 상업 운영이면 Pro를 쓰는 쪽이 맞습니다. 100명 이하 학원은 고급 Edge 기능보다 비용 예측과 단순 운영이 중요하므로 Netlify + Supabase 조합이 더 현실적입니다.
