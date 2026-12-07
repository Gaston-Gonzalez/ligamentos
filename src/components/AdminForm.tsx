"use client";

import { useEffect, useState } from "react";

export function AdminForm({
  action,
  children,
  className = "",
  success = "Cambios guardados",
}: {
  action: (formData: FormData) => void | Promise<void>;
  children: React.ReactNode;
  className?: string;
  success?: string | null;
}) {
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 2800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  return (
    <form
      action={async (formData) => {
        setNotice(null);
        try {
          await action(formData);
          if (success) setNotice(success);
        } catch (error) {
          throw error;
        }
      }}
      className={`${className} ${notice ? "admin-saved" : ""}`}
    >
      {notice ? (
        <p
          role="status"
          className="admin-flash col-span-full mb-3 flex w-full basis-full items-center rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-900"
        >
          <span className="admin-check" aria-hidden />
          {notice}
        </p>
      ) : null}
      {children}
    </form>
  );
}
