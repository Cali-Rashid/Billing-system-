import React from "react";

export function KpiCard({ label, value, meta, accent = false }) {
  return (
    <div className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-[18px] shadow-xs flex flex-col gap-1.5 min-w-0">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
        {label}
      </div>
      <div
        className={`text-[28px] font-bold leading-tight tabular ${
          accent ? "text-[var(--highlight)]" : "text-[var(--foreground)]"
        }`}
      >
        {value}
      </div>
      <div className="text-xs text-[var(--muted-foreground)] flex items-center gap-1.5 flex-wrap">
        {meta}
      </div>
    </div>
  );
}
