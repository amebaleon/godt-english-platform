"use client";

import { useMemo, useState } from "react";
import { Check, Mic, Pause, Play, RotateCcw, ZoomIn } from "lucide-react";
import { gradeSubmission } from "@/lib/grading";

type ListeningQuestion = {
  id: string;
  number: number;
  answer: number;
  prompt: string;
  choices: string[];
  script: string;
  segment: string;
};

export function AssignmentWorkspace({
  assignmentId,
  title,
  questions,
  paperUrl,
  audioUrl
}: {
  assignmentId: string;
  title: string;
  questions: ListeningQuestion[];
  paperUrl?: string | null;
  audioUrl?: string | null;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const active = questions[activeIndex];

  const result = useMemo(() => {
    const correct = Object.fromEntries(questions.map((question) => [question.id, question.answer]));
    return gradeSubmission(
      correct,
      questions.map((question) => ({
        questionId: question.id,
        selectedIndex: answers[question.id] ?? null
      }))
    );
  }, [answers, questions]);

  const progress = questions.length ? Math.round((Object.values(answers).filter(Boolean).length / questions.length) * 100) : 0;

  if (!active) {
    return <div className="panel card">풀 수 있는 문항이 없습니다.</div>;
  }

  return (
    <div className="listening-workspace">
      <section className="panel question-paper" aria-label="듣기 문제">
        <div className="status-row">
          <span className="status-pill green">PDF 시험지</span>
          <span className="status-pill orange">듣기 음원 1개</span>
        </div>
        <h2>{title}</h2>
        {audioUrl ? (
          <audio className="audio-player" controls src={audioUrl}>
            오디오를 재생할 수 없습니다.
          </audio>
        ) : (
          <div className="paper-strip">연결된 듣기 음원이 없습니다.</div>
        )}
        {paperUrl ? (
          <iframe className="pdf-frame" title="시험지 PDF" src={paperUrl} />
        ) : (
          <div className="pdf-placeholder">
            <strong>시험지 PDF 없음</strong>
            <p className="muted">시험지가 연결되면 이 영역에서 바로 확인할 수 있습니다.</p>
          </div>
        )}
        <div className="status-row">
          <span className="status-pill orange">문항 {active.number}</span>
          <span className="tag">{active.segment}</span>
        </div>
        <h2>{active.prompt}</h2>
        <p className="muted">음원을 듣고 시험지에 맞는 답을 선택하세요.</p>
        <ol>
          {active.choices.map((choice, index) => (
            <li key={choice}>
              {index + 1}. {choice}
            </li>
          ))}
        </ol>
        <div className="toolbar" aria-label="오디오 컨트롤">
          <button className="btn" type="button">
            <Play size={18} /> 재생
          </button>
          <button className="btn" type="button">
            <Pause size={18} /> 일시정지
          </button>
          <button className="btn" type="button">
            <RotateCcw size={18} /> 반복
          </button>
          <button className="btn" type="button">
            <ZoomIn size={18} /> 확대
          </button>
        </div>
      </section>

      <aside className="panel card">
        <h2>OMR 답안지</h2>
        <div className="progress" aria-label={`진행률 ${progress}%`}>
          <span style={{ width: `${progress}%` }} />
        </div>
        <p className="muted">
          {activeIndex + 1}/{questions.length} 문항 · 답안은 화면 안에서 유지됩니다.
        </p>
        <div className="choice-grid">
          {[1, 2, 3, 4, 5].map((choice) => (
            <button
              className={`btn ${answers[active.id] === choice ? "primary" : ""}`}
              key={choice}
              type="button"
              aria-label={`${choice}번 선택`}
              onClick={() => setAnswers((current) => ({ ...current, [active.id]: choice }))}
            >
              {choice}
            </button>
          ))}
        </div>
        <div className="omr-list" aria-label="전체 OMR 답안">
          {questions.map((question, index) => (
            <button
              key={question.id}
              className={`omr-row ${index === activeIndex ? "active" : ""}`}
              type="button"
              onClick={() => setActiveIndex(index)}
            >
              <span>{question.number}번</span>
              <strong>{answers[question.id] ? `${answers[question.id]}번` : "-"}</strong>
            </button>
          ))}
        </div>
        <div className="toolbar" style={{ marginTop: 16 }}>
          <button className="btn" disabled={activeIndex === 0} type="button" onClick={() => setActiveIndex((value) => value - 1)}>
            이전
          </button>
          <button className="btn" disabled={activeIndex === questions.length - 1} type="button" onClick={() => setActiveIndex((value) => value + 1)}>
            다음
          </button>
        </div>
        <button
          className="btn dark"
          style={{ width: "100%", marginTop: 14 }}
          type="button"
          onClick={async () => {
            setSubmitError("");
            const response = await fetch("/api/student/submissions", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                assignmentId,
                answers: questions.map((question) => ({
                  questionId: question.id,
                  selectedIndex: answers[question.id] ?? null
                }))
              })
            }).catch(() => null);

            if (!response?.ok) {
              setSubmitError("제출하지 못했습니다. 로그인 상태와 과제 배정 여부를 확인해 주세요.");
              return;
            }

            setSubmitted(true);
          }}
        >
          <Check size={18} /> 제출 및 채점
        </button>
        {submitError ? <p className="status-pill orange">{submitError}</p> : null}
        {submitted ? (
          <div className="paper-strip" style={{ marginTop: 14 }}>
            <strong>{result.score}점</strong>
            <p className="muted">
              정답 {result.correctCount}개, 오답 {result.wrongCount}개입니다. 틀린 문항은 오답 복습에서 다시 확인하세요.
            </p>
          </div>
        ) : null}
        <div className="paper-strip" style={{ marginTop: 14 }}>
          <strong>쉐도잉 문장</strong>
          <p>{active.script}</p>
          <button className="btn" type="button">
            <Mic size={18} /> 말하기 연습
          </button>
        </div>
      </aside>
    </div>
  );
}
