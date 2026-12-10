import React, { useEffect, useMemo, useRef, useState } from "react";
import { CONFIG } from "../shared/config.js";
import { SERVICE } from "../shared/service.js";
import { can } from "../shared/session.js";
import { formatMoney } from "../shared/utils.js";
import { Icon } from "./Icon.jsx";

export function CommandPalette({
  db,
  session,
  isDark,
  onNavigate,
  onOpenNewBill,
  onOpenBulkBill,
  onOpenAddStudent,
  onToggleTheme,
  onSwitchRole,
  onClose
}) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    const prev = document.activeElement;
    inputRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [onClose]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [];

    const actions = [
      { id: "nav-dashboard", group: "Navigation", label: "Go to Dashboard", hint: "#/dashboard", run: () => onNavigate("#/dashboard") },
      { id: "nav-bills", group: "Navigation", label: "Go to Bills & Payments", hint: "#/bills", run: () => onNavigate("#/bills") },
      ...(can(session.role, "view_students")
        ? [{ id: "nav-students", group: "Navigation", label: "Go to Students Directory", hint: "#/students", run: () => onNavigate("#/students") }]
        : []),
      { id: "nav-settings", group: "Navigation", label: "Go to Settings", hint: "#/settings", run: () => onNavigate("#/settings") },
      { id: "nav-tests", group: "Navigation", label: "Run Self-Tests", hint: "#/__tests", run: () => onNavigate("#/__tests") },
      ...(can(session.role, "create_bill")
        ? [{ id: "act-new-bill", group: "Actions", label: "Create New Student Bill", hint: "New Bill", run: () => onOpenNewBill() }]
        : []),
      ...(can(session.role, "bulk_assign_bills")
        ? [{ id: "act-bulk-bill", group: "Actions", label: "Bulk Assign Fee by Program", hint: "Bulk Assign", run: () => onOpenBulkBill() }]
        : []),
      ...(can(session.role, "create_student")
        ? [{ id: "act-new-student", group: "Actions", label: "Add New Student", hint: "New Student", run: () => onOpenAddStudent() }]
        : []),
      {
        id: "act-theme",
        group: "Actions",
        label: isDark ? "Switch to Light Mode" : "Switch to Dark Mode",
        hint: "Theme",
        run: () => onToggleTheme()
      },
      {
        id: "act-role",
        group: "Actions",
        label: session.role === "admin" ? "Switch Demo Role to Student" : "Switch Demo Role to Admin / Bursar",
        hint: "Role",
        run: () => onSwitchRole(session.role === "admin" ? "student" : "admin")
      }
    ];

    for (const act of actions) {
      if (!q || act.label.toLowerCase().includes(q) || act.group.toLowerCase().includes(q)) {
        list.push(act);
      }
    }

    const studentsById = Object.fromEntries(db.students.map((s) => [s.id, s]));
    const scopedBills = SERVICE.scopeBillsForSession(db.bills, session);
    const matchingBills = scopedBills
      .filter((b) => {
        if (!q) return true;
        const st = studentsById[b.studentId];
        return `${b.billNumber} ${b.title} ${b.category} ${st?.name || ""} ${st?.studentCode || ""}`
          .toLowerCase()
          .includes(q);
      })
      .slice(0, 6);

    for (const b of matchingBills) {
      const st = studentsById[b.studentId];
      list.push({
        id: `bill-${b.id}`,
        group: "Bills",
        label: `${b.billNumber} · ${b.title}`,
        hint: `${st?.name || "Student"} · ${formatMoney(b.amountCents)}`,
        run: () => onNavigate(`#/bills/${b.id}`)
      });
    }

    if (can(session.role, "view_students")) {
      const matchingStudents = db.students
        .filter((s) => !q || `${s.name} ${s.studentCode} ${s.program}`.toLowerCase().includes(q))
        .slice(0, 5);
      for (const s of matchingStudents) {
        list.push({
          id: `stu-${s.id}`,
          group: "Students",
          label: `${s.name} (${s.studentCode})`,
          hint: s.program,
          run: () => onNavigate(`#/bills?q=${encodeURIComponent(s.studentCode)}`)
        });
      }
    }

    return list;
  }, [db, session, isDark, query, onNavigate, onOpenNewBill, onOpenBulkBill, onOpenAddStudent, onToggleTheme, onSwitchRole]);

  const safeIndex = Math.min(activeIndex, Math.max(0, items.length - 1));

  const execute = (item) => {
    if (!item) return;
    onClose();
    item.run();
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0));
    } else if (e.key === "Enter" && items[safeIndex]) {
      e.preventDefault();
      execute(items[safeIndex]);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#071426]/60 flex items-start justify-center pt-[10vh] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Quick command palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[580px] rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-2xl overflow-hidden flex flex-col">
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--border)]">
          <Icon name="search" className="w-4 h-4 text-[var(--highlight)]" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search bills, students, or jump to an action..."
            className="flex-1 bg-transparent text-[var(--foreground)] text-sm focus:outline-none"
          />
          <kbd className="px-1.5 py-0.5 text-[11px] font-mono rounded bg-[var(--muted)] border border-[var(--border)] text-[var(--muted-foreground)]">
            ESC
          </kbd>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2 flex flex-col gap-0.5">
          {items.length === 0 ? (
            <div className="py-8 text-center text-sm text-[var(--muted-foreground)]">
              No matching bills, students, or commands for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => execute(item)}
                className={`w-full text-left px-3 py-2 rounded-lg flex items-center justify-between gap-3 transition-colors ${
                  idx === safeIndex
                    ? "bg-[var(--highlight-bg)] text-[var(--foreground)]"
                    : "hover:bg-[var(--muted)] text-[var(--foreground)]"
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold truncate">{item.label}</div>
                  <div className="text-[11px] text-[var(--muted-foreground)]">{item.group}</div>
                </div>
                <span className="text-xs text-[var(--highlight)] font-medium shrink-0">{item.hint}</span>
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2 border-t border-[var(--border)] bg-[var(--muted)] flex items-center justify-between text-[11px] text-[var(--muted-foreground)]">
          <span>↑↓ Navigate · Enter Select</span>
          <span>{CONFIG.shortName} Command Palette</span>
        </div>
      </div>
    </div>
  );
}
