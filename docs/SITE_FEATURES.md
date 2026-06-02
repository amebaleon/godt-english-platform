# 갓티영어 사이트 기능 문서

현재 사이트는 공개 홍보 페이지, 관리자 운영실, 학생 학습실로 나뉩니다.

## 공개 페이지

- `/` 학원 소개와 핵심 가치
- `/about`, `/courses`, `/curriculum`, `/listening-system` 학원 운영 방식과 듣기 학습 안내
- `/blog` 공개 블로그 목록
- `/blog/[slug]` Markdown 본문을 렌더링하는 블로그 상세
- `/contact` 상담 문의 접수
- `/login` 아이디 기반 로그인

## 관리자

관리자 주소는 `/admin`입니다. 로그인 세션이 없거나 관리자/선생님 권한이 아니면 `/login?next=/admin`으로 이동합니다.

- 대시보드: 실제 학생 수, 운영 반 수, 듣기 자료 수, 배정 과제 수, 최근 듣기 자료 표시
- 듣기 관리 `/admin/listening`
  - 듣기 확인/삭제: 등록된 듣기 자료, PDF/음원 여부, 문항 수 확인 및 삭제
  - 듣기 업로드: 제목, 레벨, 문항 수, PDF 1개, 음원 1개, 정답 입력
  - 듣기 배정: 듣기 자료를 반 전체 또는 특정 학생에게 배정
  - 기존 `/admin/tests`, `/admin/tests/new`, `/admin/assignments`는 이 화면으로 이동
- 학생 관리 `/admin/students`
  - 학생 계정 생성, 아이디/비밀번호 지정, 학생 정보 수정/삭제
- 반 관리 `/admin/classes`
  - 반 생성, 수정, 삭제
  - 운영 반, 활성 학생, 배정 과제, 제출 완료 통계
  - 최근 제출 현황과 점수 확인
  - 기존 제출 현황/통계 화면은 이 화면으로 통합
- 블로그 작성 `/admin/blog`
  - Markdown 본문 작성과 미리보기
  - 공개/임시 저장, 전체 공개/회원 공개 선택
  - slug 자동 생성 지원
- 설정 `/admin/settings`
  - 보안 운영 체크리스트 확인

## 학생

학생 주소는 `/student`입니다. 로그인하지 않으면 로그인 화면으로 이동합니다.

- 대시보드: 본인에게 실제 배정된 듣기 과제만 표시
- 과제 목록 `/student/assignments`: 배정된 과제, 듣기 자료, 마감, 문항 수 확인
- 듣기 풀이 `/student/assignments/[id]`
  - 본인에게 배정된 과제만 접근 가능
  - PDF 시험지, 음원, OMR 답안지 표시
  - 1~5번 답안 선택, 이전/다음 문항 이동
  - 제출 후 즉시 채점 및 제출 기록 저장
- 오답 복습 `/student/review`: 본인 제출 기록 중 틀린 문항만 표시
- 쉐도잉 `/student/shadowing`: DB에 연결된 스크립트가 있을 때 표시
- 학습 기록 `/student/stats`: 본인 제출, 오답, 쉐도잉 기록 기반 통계

## 보안/운영

- Supabase Auth와 PostgreSQL 사용
- service role key는 서버 코드에서만 사용
- 관리자 API는 권한 검사와 요청 제한 적용
- 학생 과제 풀이/제출은 배정 대상 확인 후 허용
- 관리자/학생 영역은 `no-store` 캐시 헤더와 서버 리다이렉트 적용
- 로그아웃은 서버 API에서 Supabase 세션을 종료하고 클라이언트에서 로그인 화면으로 이동
- 공개 Markdown 렌더링은 HTML escape 후 제한된 Markdown 문법만 변환

## 남은 수동 설정

- Supabase Dashboard에서 Auth Leaked Password Protection을 켜야 합니다.
- 실제 학생을 반에 넣는 운영 데이터는 관리자 화면에서 학생/반을 만든 뒤 DB의 반 소속 데이터가 필요합니다. 현재 반 전체 배정 기능은 `class_members` 기준으로 학생에게 표시됩니다.
