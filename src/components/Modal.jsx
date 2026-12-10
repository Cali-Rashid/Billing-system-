import React, { useEffect, useRef } from "react";

export function Modal({ title, onClose, children, maxWidth = "max-w-[540px]" }) {
  const boxRef = useRef(null);

  useEffect(() => {
    const prev = document.activeElement;
    const focusableSelector =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const firstInput = boxRef.current?.querySelector("input, select, textarea, button:not([data-close-modal])");
    firstInput?.focus();

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab" && boxRef.current) {
        const focusables = Array.from(boxRef.current.querySelectorAll(focusableSelector));
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#071426]/60 grid place-items-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={boxRef}
        className={`w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xl flex flex-col gap-4`}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="modal-title" className="text-lg font-bold text-[var(--foreground)] m-0">
            {title}
          </h2>
          <button
            type="button"
            data-close-modal
            onClick={onClose}
            aria-label="Close dialog"
            className="w-8 h-8 rounded-lg hover:bg-[var(--muted)] grid place-items-center text-lg text-[var(--muted-foreground)]"
          >
            &times;
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}
