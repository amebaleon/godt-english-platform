"use client";

import { useState } from "react";
import { Upload } from "lucide-react";

export function TestCreateForm() {
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");
  const [questionCount, setQuestionCount] = useState(5);

  return (
    <form
      className="panel card form-grid"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const formData = new FormData(form);

        setState("saving");
        setMessage("");

        const response = await fetch("/api/admin/tests", {
          method: "POST",
          body: formData
        });

        if (!response.ok) {
          setState("error");
          setMessage("듣기 자료를 만들지 못했습니다. PDF 1개, 음원 1개, 문항 수, 스크립트를 확인해 주세요.");
          return;
        }

        form.reset();
        setQuestionCount(5);
        setState("saved");
        setMessage("듣기 자료를 만들었습니다. 확인/삭제 탭에서 확인할 수 있습니다.");
      }}
    >
      <div className="grid three">
        <div className="field">
          <label htmlFor="title">제목</label>
          <input id="title" name="title" required placeholder="중2 듣기 실전 01" />
        </div>
        <div className="field">
          <label htmlFor="level">레벨</label>
          <input id="level" name="level" placeholder="중2" />
        </div>
        <div className="field">
          <label htmlFor="questionCount">문항 수</label>
          <input
            id="questionCount"
            name="questionCount"
            type="number"
            min={1}
            max={100}
            required
            value={questionCount}
            onChange={(event) => setQuestionCount(Math.max(1, Math.min(100, Number(event.target.value) || 1)))}
          />
        </div>
      </div>
      <div className="grid two">
        <div className="field">
          <label htmlFor="paper">시험지 PDF 1개</label>
          <input id="paper" name="paper" type="file" accept="application/pdf,.pdf" required />
        </div>
        <div className="field">
          <label htmlFor="audio">듣기 음원 1개</label>
          <input id="audio" name="audio" type="file" accept="audio/*" required />
        </div>
      </div>
      <div className="field">
        <label htmlFor="answerKey">정답</label>
        <textarea id="answerKey" name="answerKey" rows={3} placeholder="예: 3 1 5 2 4" />
      </div>
      <div className="field">
        <label>문항별 스크립트</label>
        <div className="script-grid">
          {Array.from({ length: questionCount }, (_, index) => (
            <div className="field" key={index + 1}>
              <label htmlFor={`script-${index + 1}`}>{index + 1}번 스크립트</label>
              <textarea
                id={`script-${index + 1}`}
                name={`script_${index + 1}`}
                rows={2}
                placeholder="학생이 오답 복습에서 다시 읽을 문장을 입력하세요."
              />
            </div>
          ))}
        </div>
      </div>
      <p className="muted">오답 문항의 스크립트가 있으면 학생은 오답 복습에서 그 문장만 녹음 숙제로 다시 읽습니다.</p>
      <button className="btn primary" type="submit" disabled={state === "saving"}>
        <Upload size={18} /> {state === "saving" ? "업로드 중" : "듣기 자료 생성"}
      </button>
      {message ? <p className={`status-pill ${state === "error" ? "orange" : "green"}`}>{message}</p> : null}
    </form>
  );
}
