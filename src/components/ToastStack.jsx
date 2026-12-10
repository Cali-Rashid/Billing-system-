import React from "react";

const BORDER_ACCENT = {
  info: "border-l-[var(--highlight)]",
  success: "border-l-[#34d399]",
  error: "border-l-[#f87171]"
};

export function ToastStack({ toasts, onDismiss }) {
  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col gap-2 max-w-[340px]" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`bg-[var(--primary)] text-white border-l-4 ${
            BORDER_ACCENT[t.type] || BORDER_ACCENT.info
          } px-3.5 py-2.5 rounded-[9px] shadow-lg text-[13px] flex items-center justify-between gap-3`}
        >
          <span>{t.message}</span>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            aria-label="Dismiss"
            className="text-white/80 hover:text-white px-1 text-base leading-none"
          >
            &times;
          </button>
        </div>
      ))}
    </div>
  );
}
