import Link from "next/link";
import { ArrowRight, BarChart3, CheckCircle2, Headphones, Mic } from "lucide-react";
import { CardGrid } from "@/components/CardGrid";
import { courseCards, valueCards } from "@/lib/data";

export default function HomePage() {
  return (
    <main>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">
              <Headphones size={18} /> 갓티영어 듣기 루틴
            </span>
            <h1>듣고, 풀고, 다시 말하는 영어</h1>
            <p>
              수업에서 배운 내용을 숙제로 끝내지 않고, 듣기 문제 풀이와 오답 복습, 말하기 확인까지 이어갑니다.
              아이가 어디에서 막히는지 선생님이 바로 보고 다음 수업에 반영합니다.
            </p>
            <div className="toolbar">
              <Link className="btn primary" href="/contact">
                상담 문의 <ArrowRight size={18} />
              </Link>
              <Link className="btn" href="/listening-system">
                듣기 학습 보기
              </Link>
            </div>
          </div>
          <div className="hero-panel" aria-label="듣기 학습 예시">
            <div className="assignment-preview">
              <div className="status-row">
                <span className="status-pill orange">오늘의 듣기 과제</span>
                <span className="status-pill green">바로 채점</span>
              </div>
              <div className="paper-strip">
                <strong>고1 듣기 실전 1회</strong>
                <p className="muted">문항 7/17 · 오답 2개 · 마감 22:00</p>
                <div className="progress">
                  <span style={{ width: "64%" }} />
                </div>
              </div>
              <div className="answer-row">
                {[1, 2, 3, 4, 5].map((item) => (
                  <span className={`answer-pill ${item === 3 ? "active" : ""}`} key={item}>
                    {item}
                  </span>
                ))}
              </div>
              <div className="grid two">
                <div className="card">
                  <Mic size={22} />
                  <h3>다시 말하기</h3>
                  <p>중요 문장은 듣고 따라 말하며 표현까지 익힙니다.</p>
                </div>
                <div className="card">
                  <BarChart3 size={22} />
                  <h3>학습 확인</h3>
                  <p>제출 여부와 오답 흐름을 놓치지 않고 관리합니다.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-title">
            <div>
              <span className="eyebrow">
                <CheckCircle2 size={18} /> 수업 이후까지
              </span>
              <h2>숙제, 채점, 복습이 한 흐름으로 이어집니다</h2>
            </div>
            <Link className="btn" href="/login">
              학습실 로그인
            </Link>
          </div>
          <CardGrid cards={valueCards} />
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <div className="section-title">
            <div>
              <span className="eyebrow">수업 안내</span>
              <h2>학년과 목표에 맞춘 영어 수업</h2>
            </div>
            <Link className="btn" href="/courses">
              전체 수업 보기
            </Link>
          </div>
          <div className="grid four">
            {courseCards.map((course) => {
              const Icon = course.icon;
              return (
                <article className="card" key={course.title}>
                  <div className="icon-badge">
                    <Icon size={22} />
                  </div>
                  <h3>{course.title}</h3>
                  <p>{course.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
