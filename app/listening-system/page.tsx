import Link from "next/link";
import { Headphones, Mic, ScanLine, ShieldCheck } from "lucide-react";

const features = [
  ["문항 풀이", "음원을 듣고 실제 시험처럼 OMR 답을 선택합니다.", ScanLine],
  ["즉시 채점", "제출 후 점수와 틀린 문항을 바로 확인합니다.", Headphones],
  ["오답 복습", "틀린 문제는 다시 듣고 정답 근거를 확인합니다.", ShieldCheck],
  ["말하기 연결", "중요 문장은 따라 말하며 듣기와 표현을 함께 잡습니다.", Mic]
];

export default function ListeningSystemPage() {
  return (
    <main>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">듣기 학습</span>
          <h1>듣고 끝나는 숙제가 아니라, 다시 확인하는 훈련</h1>
          <p>갓티영어의 듣기 과제는 문제 풀이, 채점, 오답 복습, 말하기 연습으로 이어집니다.</p>
          <Link className="btn primary" href="/contact">
            상담 문의
          </Link>
        </div>
      </section>
      <section className="section">
        <div className="container grid four">
          {features.map(([title, text, Icon]) => (
            <article className="card" key={title as string}>
              <div className="icon-badge">
                <Icon size={22} />
              </div>
              <h3>{title as string}</h3>
              <p>{text as string}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
