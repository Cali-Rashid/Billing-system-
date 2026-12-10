import React from "react";
import logoImg from "../assets/logo.jpeg";
import { CONFIG } from "../shared/config.js";
import { Icon } from "./Icon.jsx";

export function Sidebar({
  schoolName,
  currentPath,
  session,
  students,
  pendingApprovalsCount = 0,
  collapsed,
  mobileOpen,
  onCloseMobile,
  onSwitchRole,
  onSwitchStudent
}) {
  const navItems = CONFIG.navItems.filter((n) => n.roles.includes(session.role));

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-[#071426]/55 z-30 md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        aria-label="Main navigation"
        className={`bg-[var(--sidebar-bg)] text-[var(--sidebar-foreground)] flex flex-col border-r border-white/10 z-40 transition-transform duration-150 md:sticky md:top-0 md:h-screen fixed inset-y-0 left-0 w-[260px] ${
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        } ${collapsed ? "md:w-[72px]" : "md:w-[260px]"}`}
      >
        <div className="flex items-center gap-2.5 p-4 border-b border-white/10 min-h-[60px]">
          <div className="w-9 h-9 rounded-[9px] bg-[var(--sidebar-active)] border border-cyan-300/35 overflow-hidden shrink-0">
            <img src={logoImg} alt={`${schoolName} logo`} className="w-full h-full object-cover block" />
          </div>
          {!collapsed && (
            <div className="flex flex-col overflow-hidden">
              <span className="font-bold text-sm text-white truncate">{schoolName}</span>
              <span className="text-[11px] text-[#67e8f9] whitespace-nowrap">
                {CONFIG.shortName} · {CONFIG.version}
              </span>
            </div>
          )}
        </div>

        <nav className="p-2.5 flex-1 overflow-y-auto flex flex-col gap-1">
          {!collapsed && (
            <div className="text-[11px] uppercase tracking-wider text-[var(--sidebar-muted)] px-2.5 pt-2 pb-1 font-semibold">
              Workspace
            </div>
          )}
          {navItems.map((item) => {
            const active = currentPath === item.route;
            const showApprovalCount =
              session.role === "admin" && item.route === "#/bills" && pendingApprovalsCount > 0;
            return (
              <a
                key={item.route}
                href={item.route}
                title={collapsed ? item.label : undefined}
                onClick={onCloseMobile}
                className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg font-medium transition-colors ${
                  active
                    ? "bg-[var(--sidebar-active)] text-[#67e8f9] shadow-[inset_3px_0_0_var(--highlight)]"
                    : "text-[var(--sidebar-foreground)] hover:bg-white/10"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon name={item.icon} />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!collapsed && showApprovalCount && (
                  <span
                    className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#67e8f9] text-[#0b1f38] tabular"
                    title={`${pendingApprovalsCount} pending payment approval(s)`}
                  >
                    {pendingApprovalsCount}
                  </span>
                )}
              </a>
            );
          })}
        </nav>

        {collapsed ? (
          <div className="p-2.5 border-t border-white/10 flex justify-center">
            <span
              title={session.role === "admin" ? "Role: Admin / Bursar" : "Role: Student"}
              className="w-9 h-9 rounded-lg bg-white/10 border border-white/15 grid place-items-center text-[11px] font-bold text-[#67e8f9]"
            >
              {session.role === "admin" ? "ADM" : "STU"}
            </span>
          </div>
        ) : (
          <div className="p-3 border-t border-white/10">
            <div className="bg-white/5 border border-white/10 rounded-lg p-2.5 flex flex-col gap-1.5">
              <label
                htmlFor="role-switcher"
                className="text-[11px] text-[#67e8f9] font-semibold uppercase tracking-wide"
              >
                Demo Role Switcher
              </label>
              <select
                id="role-switcher"
                value={session.role}
                onChange={(e) => onSwitchRole(e.target.value)}
                className="w-full bg-[#0f2744] text-white border border-white/20 rounded-md px-2 py-1.5 text-xs"
              >
                {CONFIG.roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>

              {session.role === "student" ? (
                <>
                  <label
                    htmlFor="student-switcher"
                    className="text-[11px] text-[#67e8f9] font-semibold uppercase tracking-wide mt-1"
                  >
                    Viewing As Student
                  </label>
                  <select
                    id="student-switcher"
                    value={session.studentId}
                    onChange={(e) => onSwitchStudent(e.target.value)}
                    className="w-full bg-[#0f2744] text-white border border-white/20 rounded-md px-2 py-1.5 text-xs"
                  >
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.studentCode})
                      </option>
                    ))}
                  </select>
                </>
              ) : (
                <div className="text-[11px] text-[var(--sidebar-muted)]">Full Bursar permissions active</div>
              )}
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
