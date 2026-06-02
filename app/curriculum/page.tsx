const rows = [
  ["진단", "현재 듣기, 어휘, 문법, 독해 상태를 확인합니다."],
  ["수업", "학년별 목표에 맞춰 개념과 문제 적용을 함께 진행합니다."],
  ["과제", "수업 후 듣기 문제와 복습 과제를 통해 혼자 푸는 시간을 만듭니다."],
  ["오답", "틀린 문항은 다시 듣고 정답 근거를 확인합니다."],
  ["말하기", "중요 문장은 직접 따라 말하며 듣기와 표현을 함께 다집니다."]
];

export default function CurriculumPage() {
  return (
    <main>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">커리큘럼</span>
          <h1>수업 이후까지 이어지는 복습 구조</h1>
          <p>한 번 푼 문제로 끝내지 않고, 오답과 말하기 확인까지 이어지는 순환형 커리큘럼입니다.</p>
        </div>
      </section>
      <section className="section">
        <div className="container table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>단계</th>
                <th>내용</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([step, text]) => (
                <tr key={step}>
                  <td>
                    <strong>{step}</strong>
                  </td>
                  <td>{text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
