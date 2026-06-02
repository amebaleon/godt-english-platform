import { BookOpen, ClipboardList, FileAudio, GraduationCap, Headphones, Mic, School } from "lucide-react";

export const valueCards = [
  {
    title: "숙제 흐름 확인",
    text: "아이가 오늘 어떤 듣기 과제를 받았고 어디까지 풀었는지 놓치지 않습니다.",
    icon: ClipboardList
  },
  {
    title: "듣기 즉시 채점",
    text: "음원을 듣고 OMR 답안을 제출하면 정답과 오답을 바로 확인합니다.",
    icon: Headphones
  },
  {
    title: "오답과 말하기 복습",
    text: "틀린 문제는 다시 듣고, 중요한 문장은 따라 말하며 표현까지 익힙니다.",
    icon: Mic
  }
];

export const courseCards = [
  { title: "초등", text: "기초 어휘, 문장 듣기, 소리와 의미를 연결하는 루틴", icon: School },
  { title: "중등", text: "내신 듣기, 어법, 독해, 수행평가까지 균형 있게 관리", icon: BookOpen },
  { title: "고등", text: "모의고사 듣기, 수능 유형, 구문 독해, 내신 대비", icon: GraduationCap },
  { title: "듣기 집중", text: "오답 구간 반복, 속도 조절, OMR 제출과 복습", icon: FileAudio }
];

export const securityChecklist = [
  "학생 정보와 상담 문의는 관리자 권한에서만 확인합니다.",
  "서비스 역할 키는 서버에서만 사용하고 브라우저에 노출하지 않습니다.",
  "학생은 자신에게 배정된 과제만 열 수 있습니다.",
  "문의, 로그인, 제출 API에는 기본 요청 제한을 적용합니다.",
  "Supabase Security Advisor로 RLS와 인증 보안 상태를 주기적으로 점검합니다."
];
