import { LockKeyhole } from "lucide-react";
import { LoginForm } from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <main>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">
            <LockKeyhole size={18} /> 학습실 로그인
          </span>
          <h1>아이디로 간편하게 들어갑니다</h1>
          <p>학생은 과제와 오답 복습을, 선생님은 수업 운영을 한 곳에서 확인합니다.</p>
        </div>
      </section>
      <section className="section">
        <div className="container grid two">
          <LoginForm />
          <div className="panel card">
            <h2>처음 이용하나요?</h2>
            <p className="muted">학생 아이디는 학원에서 발급합니다. 비밀번호를 잊었거나 로그인이 안 되면 학원으로 연락해 주세요.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
