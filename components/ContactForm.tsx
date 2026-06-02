"use client";

import { useRef, useState } from "react";
import { Send } from "lucide-react";

type FormState = "idle" | "sending" | "sent" | "error";

export function ContactForm() {
  const [state, setState] = useState<FormState>("idle");
  const [error, setError] = useState("");
  const startedAtRef = useRef<number | null>(null);

  return (
    <form
      className="panel card form-grid"
      onFocusCapture={() => {
        startedAtRef.current ??= Date.now();
      }}
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const formData = new FormData(form);

        setState("sending");
        setError("");

        const response = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formData.get("name"),
            phone: formData.get("phone"),
            grade: formData.get("grade"),
            school: formData.get("school"),
            message: formData.get("message"),
            website: formData.get("website"),
            startedAt: startedAtRef.current ?? Date.now()
          })
        });

        if (!response.ok) {
          setState("error");
          setError("문의 접수 중 문제가 생겼습니다. 잠시 후 다시 시도해 주세요.");
          return;
        }

        form.reset();
        setState("sent");
      }}
    >
      <div className="grid two">
        <div className="field">
          <label htmlFor="name">이름</label>
          <input id="name" name="name" required minLength={2} placeholder="학생 또는 보호자 이름" />
        </div>
        <div className="field">
          <label htmlFor="phone">연락처</label>
          <input id="phone" name="phone" required placeholder="010-0000-0000" />
        </div>
      </div>
      <div className="grid two">
        <div className="field">
          <label htmlFor="grade">학년</label>
          <select id="grade" name="grade" required defaultValue="">
            <option value="" disabled>
              선택
            </option>
            <option>초등</option>
            <option>중등</option>
            <option>고등</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="school">학교</label>
          <input id="school" name="school" placeholder="선택 입력" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="message">문의 내용</label>
        <textarea id="message" name="message" required minLength={5} rows={5} placeholder="상담 가능한 시간, 현재 고민, 원하는 수업을 적어주세요." />
      </div>
      <div className="field" aria-hidden="true" style={{ display: "none" }}>
        <label htmlFor="website">웹사이트</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <button className="btn primary" type="submit" disabled={state === "sending"}>
        <Send size={18} /> {state === "sending" ? "접수 중" : "상담 문의 접수"}
      </button>
      {state === "sent" ? <p className="status-pill green">문의가 접수되었습니다. 확인 후 연락드리겠습니다.</p> : null}
      {state === "error" ? <p className="status-pill orange">{error}</p> : null}
    </form>
  );
}
