import React from "react";
import { Icon } from "./Icon.jsx";

export function EmptyState({ icon = "receipt", title, message, action = null }) {
  return (
    <div className="text-center py-9 px-5 flex flex-col items-center gap-2.5 text-[var(--muted-foreground)]">
      <div className="w-11 h-11 rounded-xl bg-[var(--highlight-bg)] text-[var(--highlight)] grid place-items-center">
        <Icon name={icon} />
      </div>
      <h3 className="text-[15px] font-semibold text-[var(--foreground)] m-0">{title}</h3>
      <p className="m-0 max-w-md text-sm">{message}</p>
      {action}
    </div>
  );
}

export function NoPermission({ message, onBack }) {
  return (
    <section className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5 shadow-xs">
      <EmptyState
        icon="shield"
        title="Access Restricted"
        message={message}
        action={
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-[13px] font-semibold"
          >
            Back to Dashboard
          </button>
        }
      />
    </section>
  );
}
