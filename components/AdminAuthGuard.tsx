"use client";

import { useEffect } from "react";

export function AdminAuthGuard() {
  useEffect(() => {
    let cancelled = false;

    async function verify() {
      const response = await fetch("/api/me", {
        cache: "no-store",
        headers: { "Cache-Control": "no-store" }
      }).catch(() => null);

      if (cancelled) {
        return;
      }

      if (!response?.ok) {
        window.location.replace("/login?next=/admin");
        return;
      }

      const payload = await response.json().catch(() => null);
      const role = payload?.profile?.role;
      if (!["teacher", "admin", "super_admin"].includes(role)) {
        window.location.replace("/login?next=/admin");
      }
    }

    verify();
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        verify();
      }
    };
    window.addEventListener("pageshow", onPageShow);

    return () => {
      cancelled = true;
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  return null;
}
