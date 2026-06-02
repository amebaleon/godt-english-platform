import { securityChecklist } from "@/lib/data";

export default function AdminSettingsPage() {
  return (
    <>
      <div className="dashboard-head">
        <div>
          <span className="eyebrow">시스템 설정</span>
          <h1>보안과 운영 기본값</h1>
        </div>
      </div>
      <div className="panel card">
        <h2>보안 체크리스트</h2>
        <ul>
          {securityChecklist.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </>
  );
}
