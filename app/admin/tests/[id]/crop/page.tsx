export default function CropReviewPage() {
  return (
    <>
      <div className="dashboard-head">
        <div>
          <span className="eyebrow">Crop 검수</span>
          <h1>자동 분할 결과 확인</h1>
          <p className="muted">박스 드래그/리사이즈 UI를 붙일 수 있는 검수 화면 골격입니다.</p>
        </div>
        <button className="btn primary" type="button">
          검수 저장
        </button>
      </div>
      <div className="grid two">
        <div className="panel card" style={{ minHeight: 520 }}>
          <h2>원본 페이지</h2>
          <div className="question-paper">
            <div className="paper-strip">1번 영역 후보 · 신뢰도 좋음</div>
            <div className="paper-strip">2번 영역 후보 · 확인 필요</div>
            <div className="paper-strip">3번 영역 후보 · 신뢰도 좋음</div>
          </div>
        </div>
        <div className="panel card">
          <h2>문항 카드</h2>
          {[1, 2, 3].map((number) => (
            <div className="paper-strip" key={number} style={{ marginBottom: 12 }}>
              <strong>{number}번</strong>
              <p className="muted">좌표 x/y/w/h 저장, 필요 시 수동 수정</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
