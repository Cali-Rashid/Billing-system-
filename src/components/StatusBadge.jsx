import React from "react";
import { SERVICE } from "../shared/service.js";

const TONE_CLASSES = {
  paid: "text-[var(--success)] bg-[var(--success-bg)] border-emerald-700/25",
  partial: "text-[var(--highlight)] bg-[var(--highlight-bg)] border-[var(--highlight-border)]",
  pending: "text-[var(--warning)] bg-[var(--warning-bg)] border-amber-700/30",
  overdue: "text-[var(--destructive)] bg-[var(--destructive-bg)] border-red-700/30"
};

export function StatusBadge({ status }) {
  const meta = SERVICE.statusMeta(status);
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${
        TONE_CLASSES[meta.tone] || TONE_CLASSES.pending
      }`}
    >
      {meta.label}
    </span>
  );
}
