import React, { useMemo } from "react";
import { runSelfTests } from "../shared/tests.js";

export function TestsPage() {
  const results = useMemo(() => runSelfTests(), []);
  const passed = results.filter((r) => r.ok).length;

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3.5">
        <div>
          <h1 className="text-2xl font-bold text-[var(--foreground)] m-0">Built-in Self-Tests</h1>
          <p className="mt-1 mb-0 text-sm text-[var(--muted-foreground)]">
            Verifies <span className="font-mono">SCHEMAS</span>, <span className="font-mono">SERVICE</span>,{" "}
            <span className="font-mono">session</span>, and <span className="font-mono">CSV</span> logic without touching stored data.
          </p>
        </div>
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
            passed === results.length
              ? "text-[var(--success)] bg-[var(--success-bg)] border-emerald-700/25"
              : "text-[var(--destructive)] bg-[var(--destructive-bg)] border-red-700/30"
          }`}
        >
          {passed} / {results.length} Passed
        </span>
      </div>

      <section className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-[18px] shadow-xs">
        {results.map((r) => (
          <div
            key={r.name}
            className="flex items-center justify-between gap-3 py-2.5 px-3 border-b last:border-b-0 border-[var(--border)]"
          >
            <div>
              <div className="font-semibold text-[var(--foreground)]">{r.name}</div>
              {r.error && <div className="text-xs text-[var(--destructive)]">{r.error}</div>}
            </div>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                r.ok
                  ? "text-[var(--success)] bg-[var(--success-bg)] border-emerald-700/25"
                  : "text-[var(--destructive)] bg-[var(--destructive-bg)] border-red-700/30"
              }`}
            >
              {r.ok ? "PASS" : "FAIL"}
            </span>
          </div>
        ))}
      </section>
    </>
  );
}
