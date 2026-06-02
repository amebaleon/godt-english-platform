import { CardGrid } from "@/components/CardGrid";
import { courseCards } from "@/lib/data";

export default function CoursesPage() {
  return (
    <main>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">수업 안내</span>
          <h1>학년과 목표에 맞춘 영어 수업</h1>
          <p>초등 기초부터 중고등 내신, 수능 듣기 집중 훈련까지 아이의 현재 상태에 맞춰 반을 구성합니다.</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <CardGrid cards={courseCards} />
        </div>
      </section>
    </main>
  );
}
