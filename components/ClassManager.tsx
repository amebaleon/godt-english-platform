"use client";

import { useState } from "react";

type ClassRow = {
  id: string;
  name: string;
  description: string | null;
  status: string;
};

const statusLabel: Record<string, string> = {
  active: "운영 중",
  paused: "일시 중지",
  closed: "종료"
};

export function ClassManager({ classes }: { classes: ClassRow[] }) {
  const [rows, setRows] = useState(classes);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function create(form: HTMLFormElement) {
    const formData = new FormData(form);
    const response = await fetch("/api/admin/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.get("name"),
        description: formData.get("description"),
        status: formData.get("status")
      })
    });

    if (!response.ok) {
      setMessage("반을 만들지 못했습니다.");
      return;
    }

    window.location.reload();
  }

  async function save(form: HTMLFormElement, id: string) {
    const formData = new FormData(form);
    const body = {
      name: String(formData.get("name")),
      description: String(formData.get("description") || ""),
      status: String(formData.get("status"))
    };
    const response = await fetch(`/api/admin/classes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      setMessage("반 정보를 수정하지 못했습니다.");
      return;
    }

    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...body } : row)));
    setEditingId(null);
    setMessage("반 정보를 수정했습니다.");
  }

  async function remove(id: string) {
    if (!window.confirm("이 반을 삭제할까요?")) {
      return;
    }

    const response = await fetch(`/api/admin/classes/${id}`, { method: "DELETE" });
    if (!response.ok) {
      setMessage("반을 삭제하지 못했습니다.");
      return;
    }

    setRows((current) => current.filter((row) => row.id !== id));
    setMessage("반을 삭제했습니다.");
  }

  return (
    <div className="manager-stack">
      <form
        className="panel card form-grid"
        onSubmit={async (event) => {
          event.preventDefault();
          await create(event.currentTarget);
        }}
      >
        <div className="grid three">
          <div className="field">
            <label htmlFor="name">반 이름</label>
            <input id="name" name="name" required placeholder="중2 내신반" />
          </div>
          <div className="field">
            <label htmlFor="description">설명</label>
            <input id="description" name="description" placeholder="화·목 7시" />
          </div>
          <div className="field">
            <label htmlFor="status">상태</label>
            <select id="status" name="status" defaultValue="active">
              <option value="active">운영 중</option>
              <option value="paused">일시 중지</option>
              <option value="closed">종료</option>
            </select>
          </div>
        </div>
        <button className="btn primary" type="submit">
          반 추가
        </button>
      </form>
      {message ? <p className="status-pill green">{message}</p> : null}
      <div className="grid three">
        {rows.map((row) => (
          <article className="card" key={row.id}>
            {editingId === row.id ? (
              <form
                className="form-grid"
                onSubmit={async (event) => {
                  event.preventDefault();
                  await save(event.currentTarget, row.id);
                }}
              >
                <input name="name" defaultValue={row.name} required aria-label="반 이름" />
                <input name="description" defaultValue={row.description ?? ""} aria-label="설명" />
                <select name="status" defaultValue={row.status} aria-label="상태">
                  <option value="active">운영 중</option>
                  <option value="paused">일시 중지</option>
                  <option value="closed">종료</option>
                </select>
                <div className="toolbar">
                  <button className="btn primary" type="submit">
                    저장
                  </button>
                  <button className="btn" type="button" onClick={() => setEditingId(null)}>
                    취소
                  </button>
                </div>
              </form>
            ) : (
              <>
                <span className={`status-pill ${row.status === "active" ? "green" : "orange"}`}>{statusLabel[row.status] ?? row.status}</span>
                <h2>{row.name}</h2>
                <p className="muted">{row.description || "설명 없음"}</p>
                <div className="toolbar">
                  <button className="btn" type="button" onClick={() => setEditingId(row.id)}>
                    수정
                  </button>
                  <button className="btn danger" type="button" onClick={() => remove(row.id)}>
                    삭제
                  </button>
                </div>
              </>
            )}
          </article>
        ))}
        {rows.length === 0 ? <p className="muted">아직 만든 반이 없습니다.</p> : null}
      </div>
    </div>
  );
}
