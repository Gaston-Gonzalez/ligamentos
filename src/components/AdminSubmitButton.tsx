"use client";

import { useFormStatus } from "react-dom";

const variants = {
  primary: "bg-blue text-white hover:-translate-y-0.5",
  dark: "bg-blue-dark text-white hover:-translate-y-0.5",
  deep: "bg-blue-deep text-white",
  danger: "bg-transparent text-rose-700 underline",
};

const sizes = {
  md: "px-4 py-2 text-sm",
  sm: "px-3 py-1 text-xs",
};

export function AdminSubmitButton({
  children,
  pendingLabel = "Guardando…",
  className = "",
  variant = "primary",
  size = "md",
}: {
  children: React.ReactNode;
  pendingLabel?: string;
  className?: string;
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
}) {
  const { pending } = useFormStatus();
  const padding = variant === "danger" ? "px-0 py-0 text-xs" : sizes[size];

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition disabled:cursor-progress ${padding} ${variants[variant]} ${pending ? "admin-btn-pending" : ""} ${className}`}
    >
      {pending ? (
        <>
          <span className="admin-spinner" aria-hidden />
          {pendingLabel}
        </>
      ) : (
        children
      )}
    </button>
  );
}
