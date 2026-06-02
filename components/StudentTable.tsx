"use client";

import { useMemo, useState } from "react";

type StudentRow = {
  id: string;
  name: string;
  username: string | null;
  phone: string | null;
  grade: string | null;
  school: string | null;
  status: string;
  created_at: string;
};

type ClassOption = { id: string; name: string };
type Membership = { student_id: string; class_id: string };

export function StudentTable({
  students,
  classes,
  memberships
}: {
  students: StudentRow[];
  classes: ClassOption[];
  memberships: Membership[];
}) {
  const [rows, setRows] = useState(students);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [membershipMap, setMembershipMap] = useState<Record<string, string>>(
    Object.fromEntries(memberships.map((membership) => [membership.student_id, membership.class_id]))
  );
  const classNameById = useMemo(() => Object.fromEntries(classes.map((item) => [item.id, item.name])), [classes]);

  async function save(form: HTMLFormElement, id: string) {
    const formData = new FormData(form);
    const response = await fetch(`/api/admin/students/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.get("name"),
        username: formData.get("username"),
        password: formData.get("password") || undefined,
        phone: formData.get("phone") || undefined,
        school: formData.get("school") || undefined,
        grade: formData.get("grade") || undefined,
        status: formData.get("status")
      })
    });

    const classId = String(formData.get("classId") ?? "");
    const classResponse = await fetch(`/api/admin/students/${id}/classes`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classId: classId || null })
    });

    if (!response.ok || !classResponse.ok) {
      setMessage("학생 정보를 수정하지 못했습니다.");
      return;
    }

    setRows((current) =>
      current.map((student) =>
        student.id === id
          ? {
              ...student,
              name: String(formData.get("name")),
              username: String(formData.get("username")),
              phone: String(formData.get("phone") || ""),
              school: String(formData.get("school") || ""),
              grade: String(formData.get("grade") || ""),
              status: String(formData.get("status"))
            }
          : student
      )
    );
    setMembershipMap((current) => {
      const next = { ...current };
      if (classId) {
        next[id] = classId;
      } else {
        delete next[id];
      }
      return next;
    });
    setEditingId(null);
    setMessage("학생 정보를 수정했습니다.");
  }

  async function remove(id: string) {
    if (!window.confirm("이 학생 계정을 삭제할까요? 제출 기록도 함께 정리될 수 있습니다.")) {
      return;
    }

    const response = await fetch(`/api/admin/students/${id}`, { method: "DELETE" });

    if (!response.ok) {
      setMessage("학생 계정을 삭제하지 못했습니다.");
      return;
    }

    setRows((current) => current.filter((student) => student.id !== id));
    setMessage("학생 계정을 삭제했습니다.");
  }

  return (
    <div className="table-wrap">
      {message ? <p className="status-pill green table-message">{message}</p> : null}
      <table className="table">
        <thead>
          <tr>
            <th>이름</th>
            <th>아이디</th>
            <th>학년</th>
            <th>학교</th>
            <th>전화번호</th>
            <th>소속 반</th>
            <th>상태</th>
            <th>관리</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((student) => (
            <tr key={student.id}>
              {editingId === student.id ? (
                <td colSpan={8}>
                  <form
                    className="inline-edit-grid"
                    onSubmit={async (event) => {
                      event.preventDefault();
                      await save(event.currentTarget, student.id);
                    }}
                  >
                    <input name="name" defaultValue={student.name} aria-label="이름" required />
                    <input name="username" defaultValue={student.username ?? ""} aria-label="아이디" required />
                    <input name="grade" defaultValue={student.grade ?? ""} aria-label="학년" />
                    <input name="school" defaultValue={student.school ?? ""} aria-label="학교" />
                    <input name="phone" defaultValue={student.phone ?? ""} aria-label="전화번호" placeholder="전화번호 선택 입력" />
                    <select name="classId" defaultValue={membershipMap[student.id] ?? ""} aria-label="소속 반">
                      <option value="">소속 반 없음</option>
                      {classes.map((classRow) => (
                        <option key={classRow.id} value={classRow.id}>
                          {classRow.name}
                        </option>
                      ))}
                    </select>
                    <select name="status" defaultValue={student.status} aria-label="상태">
                      <option value="active">재원 중</option>
                      <option value="paused">일시 중지</option>
                      <option value="left">퇴원</option>
                      <option value="test">체험</option>
                    </select>
                    <input name="password" type="text" placeholder="비밀번호 변경 시 입력" aria-label="비밀번호" />
                    <div className="toolbar">
                      <button className="btn primary" type="submit">
                        저장
                      </button>
                      <button className="btn" type="button" onClick={() => setEditingId(null)}>
                        취소
                      </button>
                    </div>
                  </form>
                </td>
              ) : (
                <>
                  <td>
                    <strong>{student.name}</strong>
                  </td>
                  <td>{student.username}</td>
                  <td>{student.grade ?? "-"}</td>
                  <td>{student.school ?? "-"}</td>
                  <td>{student.phone || "-"}</td>
                  <td>{classNameById[membershipMap[student.id]] ?? "-"}</td>
                  <td>{student.status}</td>
                  <td>
                    <div className="toolbar">
                      <button className="btn" type="button" onClick={() => setEditingId(student.id)}>
                        수정
                      </button>
                      <button className="btn danger" type="button" onClick={() => remove(student.id)}>
                        삭제
                      </button>
                    </div>
                  </td>
                </>
              )}
            </tr>
          ))}
          {rows.length === 0 ? (
            <tr>
              <td colSpan={8}>아직 학생 계정이 없습니다.</td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
