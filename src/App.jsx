import React, { useCallback, useEffect, useState } from "react";
import { CONFIG } from "./shared/config.js";
import { SERVICE } from "./shared/service.js";
import { can } from "./shared/session.js";
import { STORE } from "./shared/store.js";
import { buildHashWithQuery, parseHash } from "./shared/router.js";
import { Sidebar } from "./components/Sidebar.jsx";
import { Topbar } from "./components/Topbar.jsx";
import { BillFormModal } from "./components/BillFormModal.jsx";
import { BulkBillModal } from "./components/BulkBillModal.jsx";
import { PayModal } from "./components/PayModal.jsx";
import { StudentModal } from "./components/StudentModal.jsx";
import { ConfirmModal } from "./components/ConfirmModal.jsx";
import { CommandPalette } from "./components/CommandPalette.jsx";
import { ToastStack } from "./components/ToastStack.jsx";
import { DashboardPage } from "./pages/DashboardPage.jsx";
import { BillsPage } from "./pages/BillsPage.jsx";
import { BillDetailPage } from "./pages/BillDetailPage.jsx";
import { StudentsPage } from "./pages/StudentsPage.jsx";
import { SettingsPage } from "./pages/SettingsPage.jsx";
import { TestsPage } from "./pages/TestsPage.jsx";

export function App() {
  const [db, setDb] = useState(null);
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  const [session, setSession] = useState({ role: "admin", studentId: "stu-1" });
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [billModal, setBillModal] = useState({ open: false, bill: null });
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [payBill, setPayBill] = useState(null);
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [confirmModal, setConfirmModal] = useState(null);
  const [commandOpen, setCommandOpen] = useState(false);

  const pushToast = useCallback((message, type = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const refreshDb = useCallback(async () => {
    const snap = await STORE.getSnapshot();
    if (snap.ok) {
      setDb(snap.data);
      document.documentElement.setAttribute("data-theme", snap.data.settings?.theme === "dark" ? "dark" : "light");
      setSession((prev) => {
        if (!snap.data.students.some((s) => s.id === prev.studentId) && snap.data.students[0]) {
          return { ...prev, studentId: snap.data.students[0].id };
        }
        return prev;
      });
    }
  }, []);

  useEffect(() => {
    if (!window.location.hash) window.location.hash = "#/dashboard";
    refreshDb();
    const onHash = () => setRoute(parseHash(window.location.hash));
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((v) => !v);
      }
    };
    window.addEventListener("hashchange", onHash);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [refreshDb]);

  if (!db) {
    return (
      <div className="p-7 max-w-[960px] mx-auto">
        <div className="h-7 w-60 rounded-md bg-[var(--muted)] animate-pulse mb-4" />
        <div className="h-32 rounded-lg bg-[var(--muted)] animate-pulse" />
      </div>
    );
  }

  const isDark = db.settings?.theme === "dark";
  const schoolName = db.settings?.schoolName || CONFIG.appName;
  const currentStudent = db.students.find((s) => s.id === session.studentId) || null;
  const activeNav = CONFIG.navItems.filter((n) => n.roles.includes(session.role));
  const pendingApprovalsCount =
    session.role === "admin" ? SERVICE.getPendingApprovals(db.payments, db.bills, db.students).length : 0;
  const pageTitle =
    route.name === "billDetail"
      ? "Bill Detail"
      : activeNav.find((n) => n.route === route.path)?.label || "Dashboard";

  const navigate = (hash) => {
    window.location.hash = hash;
  };

  const setQuery = (patch) => {
    window.location.hash = buildHashWithQuery(route.path, route.query, patch);
  };

  const handleToggleSidebar = () => {
    if (window.innerWidth <= 768) setMobileNavOpen((v) => !v);
    else setSidebarCollapsed((v) => !v);
  };

  const handleSaveTheme = async (theme) => {
    const res = await STORE.saveSettings({ theme });
    if (res.ok) await refreshDb();
    else pushToast(res.error, "error");
  };

  const handleBillSubmit = async (form, existingId) => {
    const action = existingId ? "edit_bill" : "create_bill";
    if (!can(session.role, action)) {
      pushToast("Permission denied.", "error");
      return { ok: false, error: "Permission denied." };
    }
    const res = existingId ? await STORE.updateBill(existingId, form) : await STORE.createBill(form);
    if (!res.ok) {
      pushToast(res.error, "error");
      return res;
    }
    pushToast(existingId ? "Bill updated." : "Bill created (Pending Payment).", "success");
    await refreshDb();
    return res;
  };

  const handleBulkBillSubmit = async (form) => {
    if (!can(session.role, "bulk_assign_bills")) {
      pushToast("Permission denied.", "error");
      return { ok: false, error: "Permission denied." };
    }
    const res = await STORE.createBulkBills(form);
    if (!res.ok) {
      pushToast(res.error, "error");
      return res;
    }
    pushToast(`Created ${res.data.length} student ${res.data.length === 1 ? "bill" : "bills"}.`, "success");
    await refreshDb();
    return res;
  };

  const handleConfirmPayment = async (payload) => {
    const res = await STORE.recordPayment(payload);
    if (!res.ok) {
      pushToast(res.error, "error");
      return res;
    }
    if (res.data.payment.status === "pending_verification") {
      pushToast(`Payment submitted for ${res.data.bill.billNumber} (awaiting Bursar approval).`, "info");
    } else if (res.data.bill.status === "paid") {
      pushToast(`${res.data.bill.billNumber} marked Done (Paid)!`, "success");
    } else {
      pushToast(`Partial payment recorded on ${res.data.bill.billNumber}.`, "success");
    }
    await refreshDb();
    return res;
  };

  const handleReviewPayment = async (paymentId, decision) => {
    if (!can(session.role, "review_payment")) {
      pushToast("Only Admin / Bursar can review payments.", "error");
      return;
    }
    const res = await STORE.reviewPayment(paymentId, decision);
    if (!res.ok) {
      pushToast(res.error, "error");
      return;
    }
    pushToast(
      decision === "approved"
        ? `Approved payment for ${res.data.bill.billNumber}.`
        : `Rejected payment submission for ${res.data.bill.billNumber}.`,
      decision === "approved" ? "success" : "info"
    );
    await refreshDb();
  };

  const handleCreateStudent = async (payload) => {
    if (!can(session.role, "create_student")) {
      pushToast("Permission denied.", "error");
      return { ok: false, error: "Permission denied." };
    }
    const res = await STORE.createStudent(payload);
    if (!res.ok) {
      pushToast(res.error, "error");
      return res;
    }
    pushToast(`Added ${res.data.name}.`, "success");
    await refreshDb();
    return res;
  };

  const handleDeleteBill = (billId) => {
    if (!can(session.role, "delete_bill")) {
      pushToast("Permission denied.", "error");
      return;
    }
    setConfirmModal({
      title: "Delete Bill",
      message: "Are you sure you want to delete this bill and any linked payment receipts? This cannot be undone.",
      confirmLabel: "Delete Bill",
      onConfirm: async () => {
        const res = await STORE.removeBill(billId);
        if (res.ok) {
          pushToast("Bill deleted.", "success");
          await refreshDb();
          navigate("#/bills");
        } else {
          pushToast(res.error, "error");
        }
      }
    });
  };

  const handleResetDemo = () => {
    if (!can(session.role, "reset_demo")) {
      pushToast("Only Admin / Bursar can reset demo data.", "error");
      return;
    }
    setConfirmModal({
      title: "Reset Demo Data",
      message: "Restore the original sample students, bills, and payments? Any edits you made will be replaced.",
      confirmLabel: "Reset Demo Data",
      onConfirm: async () => {
        const res = await STORE.resetDemoData();
        if (res.ok) {
          pushToast("Demo data restored.", "success");
          await refreshDb();
        } else {
          pushToast(res.error, "error");
        }
      }
    });
  };

  const handleSwitchRole = (role) => {
    setSession((prev) => ({ ...prev, role }));
    if (role === "student" && route.name === "students") {
      navigate("#/dashboard");
    }
    pushToast(`Switched role to ${role === "admin" ? "Admin / Bursar" : "Student"}.`, "info");
  };

  const handleImpersonateStudent = (studentId) => {
    setSession({ role: "student", studentId });
    navigate("#/dashboard");
    pushToast("Switched to Student view.", "info");
  };

  return (
    <div className="min-h-screen flex bg-[var(--background)]">
      <Sidebar
        schoolName={schoolName}
        currentPath={route.path}
        session={session}
        students={db.students}
        pendingApprovalsCount={pendingApprovalsCount}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
        onSwitchRole={handleSwitchRole}
        onSwitchStudent={(studentId) => setSession((prev) => ({ ...prev, studentId }))}
      />

      <div className="flex-1 flex flex-col min-w-0 bg-[var(--background)]">
        <Topbar
          schoolName={schoolName}
          pageTitle={pageTitle}
          session={session}
          currentStudent={currentStudent}
          isDark={isDark}
          onToggleSidebar={handleToggleSidebar}
          onToggleTheme={() => handleSaveTheme(isDark ? "light" : "dark")}
          onOpenCommandPalette={() => setCommandOpen(true)}
        />

        <main className="p-3.5 md:p-6 max-w-[1320px] w-full mx-auto flex flex-col gap-5 min-w-0">
          {route.name === "dashboard" && (
            <DashboardPage
              db={db}
              session={session}
              onOpenNewBill={() => setBillModal({ open: true, bill: null })}
              onOpenBulkBill={() => setBulkModalOpen(true)}
              onOpenPay={(bill) => setPayBill(bill)}
              onReviewPayment={handleReviewPayment}
            />
          )}

          {route.name === "bills" && (
            <BillsPage
              db={db}
              session={session}
              query={route.query}
              onSetQuery={setQuery}
              onClearFilters={() => navigate("#/bills")}
              onOpenNewBill={() => setBillModal({ open: true, bill: null })}
              onOpenBulkBill={() => setBulkModalOpen(true)}
              onOpenEditBill={(bill) => setBillModal({ open: true, bill })}
              onOpenPay={(bill) => setPayBill(bill)}
              onReviewPayment={handleReviewPayment}
              onToast={pushToast}
            />
          )}

          {route.name === "billDetail" && (
            <BillDetailPage
              db={db}
              schoolName={schoolName}
              billId={route.params.billId}
              session={session}
              onNavigate={navigate}
              onOpenPay={(bill) => setPayBill(bill)}
              onOpenEditBill={(bill) => setBillModal({ open: true, bill })}
              onDeleteBill={handleDeleteBill}
              onReviewPayment={handleReviewPayment}
            />
          )}

          {route.name === "students" && (
            <StudentsPage
              db={db}
              session={session}
              onNavigate={navigate}
              onOpenAddStudent={() => setStudentModalOpen(true)}
              onImpersonate={handleImpersonateStudent}
            />
          )}

          {route.name === "settings" && (
            <SettingsPage
              settings={db.settings}
              session={session}
              isDark={isDark}
              onSaveSettings={async (patch) => {
                if (!can(session.role, "edit_school_settings")) {
                  pushToast("Only Admin / Bursar can update institution settings.", "error");
                  return;
                }
                const res = await STORE.saveSettings(patch);
                if (res.ok) {
                  pushToast("Settings saved.", "success");
                  await refreshDb();
                } else {
                  pushToast(res.error, "error");
                }
              }}
              onSetTheme={handleSaveTheme}
              onResetDemo={handleResetDemo}
            />
          )}

          {route.name === "tests" && <TestsPage />}
        </main>
      </div>

      {billModal.open && (
        <BillFormModal
          students={db.students}
          defaultStudentId={session.studentId}
          existingBill={billModal.bill}
          onSubmit={handleBillSubmit}
          onClose={() => setBillModal({ open: false, bill: null })}
        />
      )}

      {bulkModalOpen && (
        <BulkBillModal
          students={db.students}
          onSubmit={handleBulkBillSubmit}
          onClose={() => setBulkModalOpen(false)}
        />
      )}

      {payBill && (
        <PayModal
          bill={payBill}
          student={db.students.find((s) => s.id === payBill.studentId)}
          role={session.role}
          onConfirm={handleConfirmPayment}
          onClose={() => setPayBill(null)}
        />
      )}

      {studentModalOpen && (
        <StudentModal
          onSubmit={handleCreateStudent}
          onClose={() => setStudentModalOpen(false)}
        />
      )}

      {confirmModal && (
        <ConfirmModal
          title={confirmModal.title}
          message={confirmModal.message}
          confirmLabel={confirmModal.confirmLabel}
          onConfirm={confirmModal.onConfirm}
          onClose={() => setConfirmModal(null)}
        />
      )}

      {commandOpen && (
        <CommandPalette
          db={db}
          session={session}
          isDark={isDark}
          onNavigate={navigate}
          onOpenNewBill={() => setBillModal({ open: true, bill: null })}
          onOpenBulkBill={() => setBulkModalOpen(true)}
          onOpenAddStudent={() => setStudentModalOpen(true)}
          onToggleTheme={() => handleSaveTheme(isDark ? "light" : "dark")}
          onSwitchRole={handleSwitchRole}
          onClose={() => setCommandOpen(false)}
        />
      )}

      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}

export default App;
