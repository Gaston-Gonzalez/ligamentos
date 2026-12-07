"use client";

import { useEffect, useState } from "react";

export function AdminNotice({
  children,
  tone = "ok",
}: {
  children: React.ReactNode;
  tone?: "ok" | "error";
}) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (tone === "error") return;
    const timer = window.setTimeout(() => setVisible(false), 4200);
    return () => window.clearTimeout(timer);
  }, [tone]);

  if (!visible) return null;

  const toneClass =
    tone === "error"
      ? "admin-flash-error border-rose-300 bg-rose-50 text-rose-800"
      : "admin-flash border-emerald-300 bg-emerald-50 text-emerald-900";

  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-xl border px-4 py-3 text-sm ${toneClass}`}
    >
      {tone === "ok" ? <span className="admin-check" aria-hidden /> : null}
      {children}
    </p>
  );
}
