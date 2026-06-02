import { ShieldCheck, Users } from "lucide-react";

export default function AboutPage() {
  return (
    <main>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">학원 소개</span>
          <h1>문제를 푸는 영어에서, 끝까지 남는 영어로</h1>
          <p>갓티영어는 수업 시간의 이해를 숙제와 복습으로 이어가며, 아이가 스스로 다시 듣고 설명할 수 있는 상태를 목표로 합니다.</p>
        </div>
      </section>
      <section className="section">
        <div className="container grid two">
          <article className="card">
            <ShieldCheck size={28} />
            <h2>수업 철학</h2>
            <p>정답만 맞히는 공부가 아니라, 왜 틀렸는지 알고 다시 들을 수 있는 공부를 중요하게 봅니다.</p>
          </article>
          <article className="card">
            <Users size={28} />
            <h2>관리 방식</h2>
            <p>과제 제출, 오답 문항, 복습 흐름을 꼼꼼히 확인해 다음 수업에서 필요한 부분을 다시 잡습니다.</p>
          </article>
        </div>
      </section>
    </main>
  );
}
