"use client";

import { useMemo, useState } from "react";
import { Send } from "lucide-react";

type Option = { id: string; name: string };
type TestOption = { id: string; title: string };

export function AdminAssignmentForm({
  tests,
  classes,
  students
}: {
  tests: TestOption[];
  classes: Option[];
  students: Option[];
}) {
  const [targetType, setTargetType] = useState<"class" | "student">("class");
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");
  const targets = useMemo(() => (targetType === "class" ? classes : students), [classes, students, targetType]);

  return (
    <form
      className="panel card form-grid"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const formData = new FormData(form);
        const due = String(formData.get("dueAt") ?? "");
        const targetId = String(formData.get("targetId") ?? "");

        setState("saving");
        setMessage("");

        const response = await fetch("/api/admin/assignments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            testId: formData.get("testId"),
            title: formData.get("title"),
            mode: "listening",
            dueAt: due ? new Date(due).toISOString() : undefined,
            [targetType === "class" ? "classId" : "studentId"]: targetId
          })
        });

        if (!response.ok) {
          setState("error");
          setMessage("배정하지 못했습니다. 듣기 자료와 공유 대상을 다시 확인해 주세요.");
          return;
        }

        form.reset();
        setState("saved");
        setMessage("듣기 과제를 배정했습니다. 학생 과제 화면에 표시됩니다.");
      }}
    >
      <div className="grid two">
        <div className="field">
          <label htmlFor="title">과제 이름</label>
          <input id="title" name="title" required placeholder="중2 듣기 실전 01" />
        </div>
        <div className="field">
          <label htmlFor="testId">배정할 듣기 자료</label>
          <select id="testId" name="testId" required>
            {tests.map((test) => (
              <option key={test.id} value={test.id}>
                {test.title}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="field">
        <label>공유 대상</label>
        <div className="segmented">
          <button className={targetType === "class" ? "active" : ""} type="button" onClick={() => setTargetType("class")}>
            반 전체에 공유
          </button>
          <button className={targetType === "student" ? "active" : ""} type="button" onClick={() => setTargetType("student")}>
            학생 1명에게 배정
          </button>
        </div>
      </div>
      <div className="grid two">
        <div className="field">
          <label htmlFor="targetId">{targetType === "class" ? "공유할 반" : "배정할 학생"}</label>
          <select id="targetId" name="targetId" required>
            {targets.map((target) => (
              <option key={target.id} value={target.id}>
                {target.name}
              </option>
            ))}
          </select>
          {targets.length === 0 ? (
            <p className="muted compact">{targetType === "class" ? "먼저 반 관리에서 반을 만들어 주세요." : "먼저 학생 관리에서 학생을 만들어 주세요."}</p>
          ) : null}
        </div>
        <div className="field">
          <label htmlFor="dueAt">마감</label>
          <input id="dueAt" name="dueAt" type="datetime-local" />
        </div>
      </div>
      <div className="paper-strip">
        <strong>현재 배정 유형: 듣기 과제</strong>
        <p className="muted">반 전체 공유를 선택하면 해당 반 학생들의 과제 화면에 뜹니다. 특정 학생에게만 보낼 수도 있습니다.</p>
      </div>
      <button className="btn primary" type="submit" disabled={state === "saving" || tests.length === 0 || targets.length === 0}>
        <Send size={18} /> {state === "saving" ? "배정 중" : "듣기 배정"}
      </button>
      {tests.length === 0 ? <p className="status-pill orange">먼저 듣기 업로드 탭에서 자료를 등록해 주세요.</p> : null}
      {message ? <p className={`status-pill ${state === "error" ? "orange" : "green"}`}>{message}</p> : null}
    </form>
  );
}
