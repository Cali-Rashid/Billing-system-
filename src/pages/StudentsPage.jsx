import React, { useMemo, useState } from "react";
import { SERVICE } from "../shared/service.js";
import { can } from "../shared/session.js";
import { formatMoney } from "../shared/utils.js";
import { EmptyState, NoPermission } from "../components/EmptyState.jsx";
import { Icon } from "../components/Icon.jsx";

export function StudentsPage({ db, session, onNavigate, onOpenAddStudent, onImpersonate }) {
  const [search, setSearch] = useState("");
  const [programFilter, setProgramFilter] = useState("all");

  const programs = useMemo(
    () => Array.from(new Set(db.students.map((s) => s.program).filter(Boolean))).sort(),
    [db.students]
  );

  if (!can(session.role, "view_students")) {
    return (
      <NoPermission
        message="Only Admin / Bursar accounts can view the full student directory."
        onBack={() => onNavigate("#/dashboard")}
      />
    );
  }

  const summaries = SERVICE.getStudentSummaries(db.students, db.bills);
  const filtered = summaries.filter((s) => {
    if (programFilter !== "all" && s.program !== programFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${s.name} ${s.studentCode} ${s.program} ${s.email}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3.5">
        <div>
          <h1 className="text-2xl font-bold text-[var(--foreground)] m-0">Students Directory</h1>
          <p className="mt-1 mb-0 text-sm text-[var(--muted-foreground)]">
            View student balances and switch to any student to preview their{" "}
            <span className="text-[var(--highlight)] font-semibold">Done / Pending</span> view.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddStudent}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-[13px] font-semibold"
        >
          <Icon name="plus" />
          Add Student
        </button>
      </div>

      <section className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-[18px] shadow-xs min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3.5">
          <div className="text-xs text-[var(--muted-foreground)]">
            Showing <strong className="text-[var(--foreground)]">{filtered.length}</strong> of {summaries.length} students
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="student-search" className="sr-only">Search students</label>
            <input
              id="student-search"
              type="search"
              placeholder="Search name, ID, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-[210px] px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] text-[13px]"
            />
            <label htmlFor="student-program" className="sr-only">Filter by program</label>
            <select
              id="student-program"
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
              className="w-[180px] px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] text-[13px]"
            >
              <option value="all">All programs</option>
              {programs.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        {summaries.length === 0 ? (
          <EmptyState
            title="No students yet"
            message="Add your first student to begin issuing bills."
            action={
              <button
                type="button"
                onClick={onOpenAddStudent}
                className="px-3.5 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-[13px] font-semibold"
              >
                Add Student
              </button>
            }
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No matching students"
            message="Try adjusting your search or program filter."
            action={
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setProgramFilter("all");
                }}
                className="px-3.5 py-2 rounded-lg bg-[var(--highlight)] text-white text-[13px] font-semibold"
              >
                Clear filters
              </button>
            }
          />
        ) : (
          <div className="w-full overflow-x-auto border border-[var(--border)] rounded-[9px]">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="bg-[var(--muted)] border-b border-[var(--border)]">
                  <th className="px-3 py-2.5 text-xs font-semibold text-[var(--muted-foreground)] whitespace-nowrap">Student ID</th>
                  <th className="px-3 py-2.5 text-xs font-semibold text-[var(--muted-foreground)] whitespace-nowrap">Name &amp; Program</th>
                  <th className="px-3 py-2.5 text-xs font-semibold text-[var(--muted-foreground)] whitespace-nowrap">Paid (Done)</th>
                  <th className="px-3 py-2.5 text-xs font-semibold text-[var(--muted-foreground)] whitespace-nowrap">Pending Payment</th>
                  <th className="px-3 py-2.5 text-xs font-semibold text-[var(--muted-foreground)] whitespace-nowrap">Collection</th>
                  <th className="px-3 py-2.5 text-xs font-semibold text-[var(--muted-foreground)] text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id} className="border-b last:border-b-0 border-[var(--border)] hover:bg-[var(--muted)]">
                    <td className="px-3 py-2.5 font-mono whitespace-nowrap">{s.studentCode}</td>
                    <td className="px-3 py-2.5">
                      <div className="font-semibold text-[var(--foreground)]">{s.name}</div>
                      <div className="text-xs text-[var(--muted-foreground)]">{s.program} · {s.email}</div>
                    </td>
                    <td className="px-3 py-2.5 tabular font-semibold text-[var(--success)] whitespace-nowrap">
                      {formatMoney(s.totalPaidCents)}{" "}
                      <span className="text-xs font-normal text-[var(--muted-foreground)]">({s.paidCount})</span>
                    </td>
                    <td className="px-3 py-2.5 tabular font-semibold text-[var(--warning)] whitespace-nowrap">
                      {formatMoney(s.pendingCents)}{" "}
                      <span className="text-xs font-normal text-[var(--muted-foreground)]">({s.pendingCount})</span>
                    </td>
                    <td className="px-3 py-2.5 tabular">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold text-[var(--highlight)] bg-[var(--highlight-bg)] border border-[var(--highlight-border)]">
                        {s.collectionRatePct}%
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <a
                          href={`#/bills?q=${encodeURIComponent(s.studentCode)}`}
                          className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-xs font-semibold text-[var(--foreground)] whitespace-nowrap"
                        >
                          Bills
                        </a>
                        <button
                          type="button"
                          onClick={() => onImpersonate(s.id)}
                          className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-xs font-semibold whitespace-nowrap"
                        >
                          Preview as Student
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
