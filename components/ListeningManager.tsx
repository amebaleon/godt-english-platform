"use client";

import { useMemo, useState } from "react";
import { CalendarClock, CheckCircle2, Send, Trash2, Upload } from "lucide-react";
import { AdminAssignmentForm } from "@/components/AdminAssignmentForm";
import { TestCreateForm } from "@/components/TestCreateForm";

type TestRow = {
  id: string;
  title: string;
  level: string | null;
  question_count: number;
  status: string;
  created_at: string;
  files: { file_type: string }[];
};

type Option = { id: string; name: string };
type AssignmentRow = {
  id: string;
  title: string;
  due_at: string | null;
  created_at: string;
  tests: { title: string } | { title: string }[] | null;
  assignment_targets: {
    class_id: string | null;
    student_id: string | null;
    classes: { name: string } | { name: string }[] | null;
    profiles: { name: string } | { name: string }[] | null;
  }[];
};

function firstJoin<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? value[0] ?? null : value;
}

export function ListeningManager({
  tests,
  classes,
  students,
  assignments
}: {
  tests: TestRow[];
  classes: Option[];
  students: Option[];
  assignments: AssignmentRow[];
}) {
  const [tab, setTab] = useState<"list" | "upload" | "assign">("list");
  const [rows, setRows] = useState(tests);
  const [message, setMessage] = useState("");
  const testOptions = useMemo(() => rows.map((test) => ({ id: test.id, title: test.title })), [rows]);

  async function removeTest(test: TestRow) {
    if (!window.confirm(`"${test.title}" 듣기를 삭제할까요? 연결된 배정과 제출 기록도 함께 정리됩니다.`)) {
      return;
    }

    const response = await fetch(`/api/admin/tests/${test.id}`, { method: "DELETE", cache: "no-store" });
    if (!response.ok) {
      setMessage("듣기 자료를 삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.");
      return;
    }

    setRows((current) => current.filter((row) => row.id !== test.id));
    setMessage("듣기 자료를 삭제했습니다.");
  }

  return (
    <div className="manager-stack">
      <div className="tabs" role="tablist" aria-label="듣기 관리">
        <button className={tab === "list" ? "active" : ""} type="button" onClick={() => setTab("list")}>
          <CheckCircle2 size={18} /> 듣기 확인/삭제
        </button>
        <button className={tab === "upload" ? "active" : ""} type="button" onClick={() => setTab("upload")}>
          <Upload size={18} /> 듣기 업로드
        </button>
        <button className={tab === "assign" ? "active" : ""} type="button" onClick={() => setTab("assign")}>
          <Send size={18} /> 듣기 배정
        </button>
      </div>

      {message ? <p className="status-pill green">{message}</p> : null}

      {tab === "list" ? (
        <section className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>듣기 자료</th>
                <th>레벨</th>
                <th>문항</th>
                <th>파일</th>
                <th>등록일</th>
                <th>관리</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((test) => {
                const hasPaper = test.files.some((file) => file.file_type === "paper");
                const hasAudio = test.files.some((file) => file.file_type === "audio");
                return (
                  <tr key={test.id}>
                    <td>
                      <strong>{test.title}</strong>
                      <p className="muted compact">{test.status === "ready" ? "학생에게 배정할 수 있습니다." : test.status}</p>
                    </td>
                    <td>{test.level || "-"}</td>
                    <td>{test.question_count}문항</td>
                    <td>
                      <span className={`status-pill ${hasPaper && hasAudio ? "green" : "orange"}`}>
                        PDF {hasPaper ? "있음" : "없음"} · 음원 {hasAudio ? "있음" : "없음"}
                      </span>
                    </td>
                    <td>{new Date(test.created_at).toLocaleString("ko-KR")}</td>
                    <td>
                      <button className="btn danger" type="button" onClick={() => removeTest(test)}>
                        <Trash2 size={17} /> 삭제
                      </button>
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={6}>아직 등록된 듣기 자료가 없습니다. 업로드 탭에서 PDF와 음원을 올려 주세요.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </section>
      ) : null}

      {tab === "upload" ? <TestCreateForm /> : null}

      {tab === "assign" ? (
        <div className="grid two align-start">
          <AdminAssignmentForm tests={testOptions} classes={classes} students={students} />
          <section className="panel card">
            <div className="section-title tight">
              <div>
                <span className="eyebrow">최근 배정</span>
                <h2>누구에게 공유됐는지 확인</h2>
              </div>
            </div>
            <div className="mini-list">
              {assignments.map((assignment) => {
                const test = firstJoin(assignment.tests);
                const target = assignment.assignment_targets[0];
                const targetClass = firstJoin(target?.classes ?? null);
                const targetStudent = firstJoin(target?.profiles ?? null);
                const targetName = targetClass?.name
                  ? `${targetClass.name} 반 전체`
                  : targetStudent?.name
                    ? `${targetStudent.name} 학생`
                    : "대상 미확인";
                return (
                  <article key={assignment.id} className="mini-row">
                    <div>
                      <strong>{assignment.title}</strong>
                      <p className="muted compact">{test?.title ?? "듣기 자료 없음"} · {targetName}</p>
                    </div>
                    <span className="status-pill">
                      <CalendarClock size={14} />
                      {assignment.due_at ? new Date(assignment.due_at).toLocaleDateString("ko-KR") : "마감 없음"}
                    </span>
                  </article>
                );
              })}
              {assignments.length === 0 ? <p className="muted">아직 배정한 듣기 과제가 없습니다.</p> : null}
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
