"use client";

import { useEffect, useState } from "react";
import { LogIn } from "lucide-react";

type LoginState = "idle" | "loading" | "error";

const rememberKey = "godti:remember-login-id";

export function LoginForm() {
  const [state, setState] = useState<LoginState>("idle");
  const [message, setMessage] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [remember, setRemember] = useState(false);

  useEffect(() => {
    window.setTimeout(() => {
      const saved = window.localStorage.getItem(rememberKey);
      if (saved) {
        setIdentifier(saved);
        setRemember(true);
      }
    }, 0);
  }, []);

  return (
    <form
      className="panel card form-grid"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const formData = new FormData(form);
        const loginId = String(formData.get("identifier") ?? "").trim();
        const password = String(formData.get("password") ?? "");

        setState("loading");
        setMessage("");

        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ identifier: loginId, password })
        });

        if (!response.ok) {
          setState("error");
          setMessage("아이디 또는 비밀번호를 다시 확인해 주세요.");
          return;
        }

        if (remember) {
          window.localStorage.setItem(rememberKey, loginId);
        } else {
          window.localStorage.removeItem(rememberKey);
        }

        const data = await response.json();
        const role = data.profile?.role;
        window.location.href = role === "admin" || role === "super_admin" || role === "teacher" ? "/admin" : "/student";
      }}
    >
      <div className="field">
        <label htmlFor="identifier">아이디</label>
        <input
          id="identifier"
          name="identifier"
          autoComplete="username"
          required
          placeholder="admin 또는 학생 아이디"
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="password">비밀번호</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required placeholder="비밀번호" />
      </div>
      <label className="check-row">
        <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
        로그인 아이디 저장
      </label>
      <button className="btn primary" type="submit" disabled={state === "loading"}>
        <LogIn size={18} /> {state === "loading" ? "로그인 중" : "로그인"}
      </button>
      {state === "error" ? <p className="status-pill orange">{message}</p> : null}
    </form>
  );
}
