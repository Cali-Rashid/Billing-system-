import React from "react";
import logoImg from "../assets/logo.jpeg";
import { CONFIG } from "../shared/config.js";
import { SERVICE } from "../shared/service.js";
import { can } from "../shared/session.js";
import { formatDate, formatDateTime, formatMoney, formatRelativeDate } from "../shared/utils.js";
import { StatusBadge } from "../components/StatusBadge.jsx";
import { EmptyState, NoPermission } from "../components/EmptyState.jsx";
import { Icon } from "../components/Icon.jsx";

const PAYMENT_STATUS_BADGE = {
  approved: {
    label: "Approved",
    cls: "text-[var(--success)] bg-[var(--success-bg)] border-emerald-700/25"
  },
  pending_verification: {
    label: "Awaiting Verification",
    cls: "text-[var(--highlight)] bg-[var(--highlight-bg)] border-[var(--highlight-border)]"
  },
  rejected: {
    label: "Rejected",
    cls: "text-[var(--destructive)] bg-[var(--destructive-bg)] border-red-700/30"
  }
};

export function BillDetailPage({
  db,
  schoolName,
  billId,
  session,
  onNavigate,
  onOpenPay,
  onOpenEditBill,
  onDeleteBill,
  onReviewPayment
}) {
  const bill = db.bills.find((b) => b.id === billId);
  if (!bill) {
    return (
      <section className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-5 shadow-xs">
        <EmptyState
          title="Bill not found"
          message="This bill may have been deleted or the link is invalid."
          action={
            <a
              href="#/bills"
              className="px-3.5 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-[13px] font-semibold"
            >
              Back to Bills
            </a>
          }
        />
      </section>
    );
  }

  if (session.role !== "admin" && !can(session.role, "view_bill_detail", { bill, studentId: session.studentId })) {
    return (
      <NoPermission
        message="Students can only view their own bills and payment receipts."
        onBack={() => onNavigate("#/dashboard")}
      />
    );
  }

  const student = db.students.find((s) => s.id === bill.studentId) || null;
  const billPayments = db.payments.filter((p) => p.billId === bill.id);
  const approvedPayments = billPayments.filter((p) => !p.status || p.status === "approved");
  const eff = SERVICE.effectiveStatus(bill);
  const paidCents = SERVICE.getPaidCents(bill);
  const remainingCents = SERVICE.getRemainingCents(bill);
  const paidPct = bill.amountCents > 0 ? Math.min(100, Math.round((paidCents / bill.amountCents) * 100)) : 0;
  const isPaid = eff === "paid";
  const canPay =
    !isPaid &&
    (can(session.role, "record_payment") ||
      can(session.role, "pay_own_bill", { bill, studentId: session.studentId }));

  const rowCls = "flex justify-between gap-3 pb-2 border-b border-dashed border-[var(--border)] last:border-b-0 last:pb-0";
  const displaySchool = schoolName || CONFIG.appName;

  return (
    <>
      <div className="print-only print-receipt-header">
        <div className="flex items-center gap-3">
          <img src={logoImg} alt={`${displaySchool} logo`} className="w-11 h-11 rounded-lg object-cover" />
          <div>
            <div className="font-extrabold text-xl text-[#0f2744]">{displaySchool}</div>
            <div className="text-[11px] text-[#475e7b]">Official Payment Receipt</div>
          </div>
        </div>
        <div className="text-right text-[11px] text-[#475e7b]">
          <div>Bill: {bill.billNumber}</div>
          <div>Printed: {formatDate(new Date().toISOString())}</div>
        </div>
      </div>

      <div className="no-print flex flex-wrap items-start justify-between gap-3.5">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-bold font-mono text-[var(--foreground)] m-0">{bill.billNumber}</h1>
            <StatusBadge status={eff} />
          </div>
          <p className="mt-1 mb-0 text-sm text-[var(--muted-foreground)]">
            {bill.title} · Issued{" "}
            <span title={formatDateTime(bill.createdAt)}>{formatRelativeDate(bill.createdAt)}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="#/bills"
            className="px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-[13px] font-semibold text-[var(--foreground)]"
          >
            Back to Bills
          </a>
          {canPay && (
            <button
              type="button"
              onClick={() => onOpenPay(bill)}
              className="px-3.5 py-2 rounded-lg bg-[var(--highlight)] hover:brightness-95 text-white text-[13px] font-semibold"
            >
              {session.role === "student" ? "Submit Payment (Demo)" : "Record Payment"}
            </button>
          )}
          {(isPaid || approvedPayments.length > 0) && (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-[13px] font-semibold"
            >
              <Icon name="printer" />
              Print Receipt
            </button>
          )}
          {can(session.role, "edit_bill") && (
            <button
              type="button"
              onClick={() => onOpenEditBill(bill)}
              className="px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-[13px] font-semibold"
            >
              Edit
            </button>
          )}
          {can(session.role, "delete_bill") && (
            <button
              type="button"
              onClick={() => onDeleteBill(bill.id)}
              className="px-3.5 py-2 rounded-lg bg-[var(--destructive)] hover:brightness-95 text-white text-[13px] font-semibold"
            >
              Delete
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1.15fr] gap-4">
        <section className="print-card rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-[18px] shadow-xs">
          <div className="flex items-center justify-between gap-2.5 mb-3.5">
            <h2 className="text-lg font-semibold m-0">Invoice Details</h2>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold text-[var(--muted-foreground)] bg-[var(--muted)] border border-[var(--border)]">
              {bill.category}
            </span>
          </div>

          <div className="mb-4 rounded-lg bg-[var(--muted)] p-3">
            <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
              <span>Payment Progress</span>
              <span className="tabular text-[var(--highlight)]">{paidPct}% Paid</span>
            </div>
            <div className="h-2 w-full rounded-full bg-[var(--border)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--highlight)] transition-all"
                style={{ width: `${paidPct}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-[var(--muted-foreground)] mt-1.5 tabular">
              <span>Paid: <strong className="text-[var(--foreground)]">{formatMoney(paidCents)}</strong></span>
              <span>Remaining: <strong className="text-[var(--foreground)]">{formatMoney(remainingCents)}</strong></span>
            </div>
          </div>

          <div className="grid gap-2.5">
            <div className={rowCls}>
              <span className="text-[var(--muted-foreground)] text-[13px]">Student</span>
              <span className="font-semibold text-right">
                {student ? `${student.name} (${student.studentCode})` : "Unknown"}
              </span>
            </div>
            <div className={rowCls}>
              <span className="text-[var(--muted-foreground)] text-[13px]">Program</span>
              <span className="font-semibold text-right">{student?.program || "—"}</span>
            </div>
            <div className={rowCls}>
              <span className="text-[var(--muted-foreground)] text-[13px]">Total Amount</span>
              <span className="font-bold text-right tabular text-[var(--highlight)] text-lg">
                {formatMoney(bill.amountCents)}
              </span>
            </div>
            <div className={rowCls}>
              <span className="text-[var(--muted-foreground)] text-[13px]">Remaining Balance</span>
              <span className="font-bold text-right tabular">{formatMoney(remainingCents)}</span>
            </div>
            <div className={rowCls}>
              <span className="text-[var(--muted-foreground)] text-[13px]">Due Date</span>
              <span className="font-semibold text-right">{formatDate(bill.dueDate)}</span>
            </div>
            <div className={rowCls}>
              <span className="text-[var(--muted-foreground)] text-[13px]">Payment Status</span>
              <span className="text-right"><StatusBadge status={eff} /></span>
            </div>
            <div className={rowCls}>
              <span className="text-[var(--muted-foreground)] text-[13px]">Notes</span>
              <span className="font-semibold text-right">{bill.notes || "—"}</span>
            </div>
          </div>
        </section>

        <section className="print-card rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-[18px] shadow-xs">
          <div className="flex items-center justify-between gap-2.5 mb-3.5">
            <h2 className="text-lg font-semibold m-0">Payment History &amp; Receipts</h2>
            {isPaid ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold text-[var(--success)] bg-[var(--success-bg)] border border-emerald-700/25">
                Done
              </span>
            ) : (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold text-[var(--warning)] bg-[var(--warning-bg)] border border-amber-700/30">
                {paidCents > 0 ? "Partial" : "Pending"}
              </span>
            )}
          </div>

          {billPayments.length > 0 ? (
            <div className="grid gap-3">
              {billPayments.map((p) => {
                const stBadge = PAYMENT_STATUS_BADGE[p.status || "approved"] || PAYMENT_STATUS_BADGE.approved;
                return (
                  <div
                    key={p.id}
                    className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-bold tabular text-[15px] text-[var(--foreground)]">
                        {formatMoney(p.amountCents)}
                      </span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${stBadge.cls}`}
                      >
                        {stBadge.label}
                      </span>
                    </div>
                    <div className="text-xs text-[var(--muted-foreground)] flex flex-wrap justify-between gap-2">
                      <span>{p.method} · <span className="font-mono">{p.reference}</span></span>
                      <span title={formatDateTime(p.paidAt)}>{formatDateTime(p.paidAt)}</span>
                    </div>
                    {p.reviewNote && (
                      <div className="text-xs text-[var(--muted-foreground)] italic">Note: {p.reviewNote}</div>
                    )}
                    {p.status === "pending_verification" && can(session.role, "review_payment") && (
                      <div className="no-print flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onReviewPayment(p.id, "approved")}
                          className="px-2.5 py-1 rounded-md bg-[var(--success)] text-white text-xs font-semibold"
                        >
                          Approve Payment
                        </button>
                        <button
                          type="button"
                          onClick={() => onReviewPayment(p.id, "rejected")}
                          className="px-2.5 py-1 rounded-md border border-[var(--border)] text-[var(--destructive)] text-xs font-semibold"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title="Pending Payment"
              message="No payment has been recorded for this bill yet. Once paid or submitted, receipts appear here."
              action={
                canPay && (
                  <button
                    type="button"
                    onClick={() => onOpenPay(bill)}
                    className="px-3.5 py-2 rounded-lg bg-[var(--highlight)] text-white text-[13px] font-semibold"
                  >
                    {session.role === "student" ? "Submit Payment (Demo)" : "Record Payment"}
                  </button>
                )
              }
            />
          )}
        </section>
      </div>
    </>
  );
}
