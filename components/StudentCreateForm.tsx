"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";

export function StudentCreateForm() {
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");

  return (
    <form
      className="panel card form-grid"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const formData = new FormData(form);

        setState("saving");
        setMessage("");

        const response = await fetch("/api/admin/students", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            password: formData.get("password"),
            name: formData.get("name"),
            username: formData.get("username"),
            phone: formData.get("phone") || undefined,
            school: formData.get("school"),
            grade: formData.get("grade")
          })
        });

        if (!response.ok) {
          setState("error");
          setMessage("학생 계정을 만들지 못했습니다. 아이디 중복 또는 비밀번호 길이를 확인해 주세요.");
          return;
        }

        form.reset();
        setState("saved");
        setMessage("학생 계정을 만들었습니다. 학생은 입력한 아이디와 비밀번호로 로그인할 수 있습니다.");
      }}
    >
      <div className="grid three">
        <div className="field">
          <label htmlFor="name">이름</label>
          <input id="name" name="name" required placeholder="김하준" />
        </div>
        <div className="field">
          <label htmlFor="username">로그인 아이디</label>
          <input id="username" name="username" required placeholder="student01" />
        </div>
        <div className="field">
          <label htmlFor="password">초기 비밀번호</label>
          <input id="password" name="password" type="text" required minLength={8} placeholder="academy2026!" />
        </div>
      </div>
      <div className="grid three">
        <div className="field">
          <label htmlFor="phone">보호자/학생 전화번호</label>
          <input id="phone" name="phone" type="tel" placeholder="선택 입력" />
        </div>
        <div className="field">
          <label htmlFor="school">학교</label>
          <input id="school" name="school" placeholder="갓티중" />
        </div>
        <div className="field">
          <label htmlFor="grade">학년</label>
          <input id="grade" name="grade" placeholder="중2" />
        </div>
      </div>
      <button className="btn primary" type="submit" disabled={state === "saving"}>
        <UserPlus size={18} /> {state === "saving" ? "생성 중" : "학생 계정 생성"}
      </button>
      {message ? <p className={`status-pill ${state === "error" ? "orange" : "green"}`}>{message}</p> : null}
    </form>
  );
}
