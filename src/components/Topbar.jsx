import React from "react";
import { CONFIG } from "../shared/config.js";
import { Icon } from "./Icon.jsx";

export function Topbar({
  schoolName,
  pageTitle,
  session,
  currentStudent,
  isDark,
  onToggleSidebar,
  onToggleTheme,
  onOpenCommandPalette
}) {
  const roleTitle = session.role === "student" ? `Student: ${currentStudent?.name || ""}` : "Admin";
  const roleShort = session.role === "student" ? currentStudent?.name || "Student" : "Admin";

  return (
    <header className="sticky top-0 z-20 h-[60px] bg-[var(--background)] border-b border-[var(--border)] px-2.5 md:px-5 flex items-center justify-between gap-1.5 md:gap-3">
      <div className="flex items-center gap-1.5 md:gap-2.5 min-w-0 flex-1">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation"
          className="w-[34px] h-[34px] rounded-lg hover:bg-[var(--muted)] grid place-items-center shrink-0"
        >
          <Icon name="menu" />
        </button>
        <div className="flex items-center gap-1.5 text-[13px] text-[var(--muted-foreground)] whitespace-nowrap overflow-hidden text-ellipsis min-w-0">
          <span className="hidden sm:inline">{schoolName || CONFIG.appName}</span>
          <span className="hidden sm:inline">/</span>
          <strong className="text-[var(--highlight)] font-semibold truncate">{pageTitle}</strong>
        </div>
      </div>

      <div className="flex items-center gap-1.5 md:gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          aria-label="Open quick command palette"
          title="Quick Search & Commands (Ctrl+K)"
          className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--muted)] hover:border-[var(--highlight)] text-xs text-[var(--muted-foreground)] transition-colors"
        >
          <Icon name="search" className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Search...</span>
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono rounded bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)]">
            Ctrl+K
          </kbd>
        </button>

        <span className="hidden lg:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold text-[var(--highlight)] bg-[var(--highlight-bg)] border border-[var(--highlight-border)] whitespace-nowrap">
          {CONFIG.levelLabel}
        </span>
        <span
          title={roleTitle}
          className="inline-flex items-center px-2 md:px-2.5 py-0.5 rounded-full text-[11px] md:text-xs font-semibold text-[var(--muted-foreground)] bg-[var(--muted)] border border-[var(--border)] whitespace-nowrap max-w-[84px] md:max-w-none overflow-hidden text-ellipsis"
        >
          {roleShort}
        </span>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle color theme"
          title="Toggle light/dark theme"
          className="w-[34px] h-[34px] rounded-lg hover:bg-[var(--muted)] grid place-items-center shrink-0"
        >
          <Icon name={isDark ? "sun" : "moon"} />
        </button>
      </div>
    </header>
  );
}
