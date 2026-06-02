"use client";

import { LogOut } from "lucide-react";

export function LogoutButton() {
  return (
    <button
      className="btn ghost"
      type="button"
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST", cache: "no-store" }).catch(() => null);
        window.location.replace("/login");
      }}
    >
      <LogOut size={18} /> 로그아웃
    </button>
  );
}
