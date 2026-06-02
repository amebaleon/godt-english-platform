import { ContactForm } from "@/components/ContactForm";

export default function ContactPage() {
  return (
    <main>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">상담 문의</span>
          <h1>아이에게 맞는 수업을 함께 확인해요</h1>
          <p>학년, 학교, 현재 고민을 남겨주시면 수업 가능 시간과 반 구성을 확인해 안내드리겠습니다.</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <ContactForm />
        </div>
      </section>
    </main>
  );
}
