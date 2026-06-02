const notices = [
  ["2026.05.20", "듣기 학습실 이용 안내"],
  ["2026.05.18", "중간고사 이후 반별 보강 일정"],
  ["2026.05.10", "수능 듣기 집중반 모집"]
];

export default function NoticePage() {
  return (
    <main>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">공지</span>
          <h1>학원 소식</h1>
          <p>수업 일정과 보강, 새 반 모집 소식을 안내드립니다.</p>
        </div>
      </section>
      <section className="section">
        <div className="container table-wrap">
          <table className="table">
            <tbody>
              {notices.map(([date, title]) => (
                <tr key={title}>
                  <td>{date}</td>
                  <td>
                    <strong>{title}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
