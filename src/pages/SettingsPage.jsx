import React, { useEffect, useState } from "react";
import { CONFIG } from "../shared/config.js";
import { can } from "../shared/session.js";

export function SettingsPage({ settings, session, isDark, onSaveSettings, onSetTheme, onResetDemo }) {
  const [schoolName, setSchoolName] = useState(settings?.schoolName || CONFIG.appName);
  const canEditSchool = can(session.role, "edit_school_settings");
  const canResetDemo = can(session.role, "reset_demo");

  useEffect(() => {
    setSchoolName(settings?.schoolName || CONFIG.appName);
  }, [settings?.schoolName]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canEditSchool) return;
    await onSaveSettings({ schoolName });
  };

  return (
    <>
      <div>
        <h1 className="text-2xl font-bold text-[var(--foreground)] m-0">Settings</h1>
        <p className="mt-1 mb-0 text-sm text-[var(--muted-foreground)]">
          Manage appearance, prototype demo data, and school profile.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-4">
        <section className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-[18px] shadow-xs">
          <h2 className="text-lg font-semibold mb-3.5 mt-0">Institution &amp; Appearance</h2>
          <form onSubmit={handleSubmit} className="grid gap-3.5">
            <div className="flex flex-col gap-1">
              <label htmlFor="setting-school" className="text-xs font-semibold">Institution Name</label>
              <input
                id="setting-school"
                value={schoolName}
                disabled={!canEditSchool}
                onChange={(e) => setSchoolName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] disabled:opacity-60 text-[var(--foreground)] text-[13px]"
              />
              {!canEditSchool && (
                <span className="text-xs text-[var(--muted-foreground)]">
                  Switch to Admin / Bursar role to edit the institution name.
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold">Theme Mode</label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onSetTheme("light")}
                  className={`px-3.5 py-2 rounded-lg text-[13px] font-semibold border ${
                    !isDark
                      ? "bg-[var(--highlight)] border-[var(--highlight)] text-white"
                      : "border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)]"
                  }`}
                >
                  Light (White / Dark Blue / Dark Cyan)
                </button>
                <button
                  type="button"
                  onClick={() => onSetTheme("dark")}
                  className={`px-3.5 py-2 rounded-lg text-[13px] font-semibold border ${
                    isDark
                      ? "bg-[var(--highlight)] border-[var(--highlight)] text-white"
                      : "border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)]"
                  }`}
                >
                  Dark Mode
                </button>
              </div>
            </div>

            {canEditSchool && (
              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-[13px] font-semibold"
                >
                  Save Settings
                </button>
              </div>
            )}
          </form>
        </section>

        <section className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-[18px] shadow-xs">
          <div className="flex items-center justify-between gap-2.5 mb-3">
            <h2 className="text-lg font-semibold m-0">Prototype Storage</h2>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold text-[var(--highlight)] bg-[var(--highlight-bg)] border border-[var(--highlight-border)]">
              {CONFIG.levelLabel}
            </span>
          </div>
          <p className="text-xs text-[var(--muted-foreground)] mt-0 mb-4">
            Data is currently sample seed data stored in your browser&apos;s <span className="font-mono">localStorage</span>.
            {canResetDemo
              ? " Use Reset Demo Data anytime to restore the original sample students and bills."
              : " Switch to Admin / Bursar role to reset demo data."}
          </p>
          {canResetDemo && (
            <button
              type="button"
              onClick={onResetDemo}
              className="px-3.5 py-2 rounded-lg bg-[var(--destructive)] hover:brightness-95 text-white text-[13px] font-semibold"
            >
              Reset Demo Data
            </button>
          )}
        </section>
      </div>
    </>
  );
}
