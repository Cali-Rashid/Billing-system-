import React from "react";
import { formatDate, formatMoney } from "../shared/utils.js";
import { can } from "../shared/session.js";
import { StatusBadge } from "./StatusBadge.jsx";

export function BillsTable({
  rows,
  payments = [],
  session,
  compact = false,
  sort = "dueDate",
  dir = "desc",
  onSort,
  onPay,
  onEdit
}) {
  const pendingReviewBillIds = new Set(
    payments.filter((p) => p.status === "pending_verification").map((p) => p.billId)
  );
  const sortInd = (col) => (sort === col ? (dir === "asc" ? " ▲" : " ▼") : "");
  const SortHeader = ({ col, label }) => (
    <button
      type="button"
      onClick={() => onSort?.(col)}
      className={`inline-flex items-center gap-1 font-semibold ${
        sort === col ? "text-[var(--highlight)]" : "text-[var(--muted-foreground)]"
      }`}
    >
      {label}
      {sortInd(col)}
    </button>
  );

  return (
    <div className="w-full overflow-x-auto border border-[var(--border)] rounded-[9px]">
      <table className="w-full border-collapse text-left text-[13px]">
        <thead>
          <tr className="bg-[var(--muted)] border-b border-[var(--border)]">
            <th className="px-3 py-2.5 text-xs font-semibold whitespace-nowrap">
              <SortHeader col="billNumber" label="Bill #" />
            </th>
            {session.role === "admin" && (
              <th className="px-3 py-2.5 text-xs font-semibold whitespace-nowrap">
                <SortHeader col="studentName" label="Student" />
              </th>
            )}
            <th className="px-3 py-2.5 text-xs font-semibold text-[var(--muted-foreground)] whitespace-nowrap">
              Description
            </th>
            <th className="px-3 py-2.5 text-xs font-semibold whitespace-nowrap">
              <SortHeader col="dueDate" label="Due Date" />
            </th>
            <th className="px-3 py-2.5 text-xs font-semibold whitespace-nowrap">
              <SortHeader col="amountCents" label="Amount" />
            </th>
            <th className="px-3 py-2.5 text-xs font-semibold whitespace-nowrap">
              <SortHeader col="status" label="Status" />
            </th>
            <th className="px-3 py-2.5 text-xs font-semibold text-[var(--muted-foreground)] text-right whitespace-nowrap">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((b) => {
            const canPay =
              b.effectiveStatus !== "paid" &&
              (can(session.role, "record_payment") ||
                can(session.role, "pay_own_bill", { bill: b, studentId: session.studentId }));
            const hasPendingReview = pendingReviewBillIds.has(b.id);

            return (
              <tr
                key={b.id}
                className="border-b last:border-b-0 border-[var(--border)] hover:bg-[var(--muted)] transition-colors"
              >
                <td className="px-3 py-2.5 font-mono whitespace-nowrap">
                  <a href={`#/bills/${b.id}`} className="text-[var(--highlight)] hover:underline font-medium">
                    {b.billNumber}
                  </a>
                </td>
                {session.role === "admin" && (
                  <td className="px-3 py-2.5">
                    <div className="font-semibold text-[var(--foreground)]">{b.studentName}</div>
                    <div className="text-xs text-[var(--muted-foreground)] font-mono">{b.studentCode}</div>
                  </td>
                )}
                <td className="px-3 py-2.5">
                  <div className="font-semibold text-[var(--foreground)]">{b.title}</div>
                  <div className="text-xs text-[var(--muted-foreground)]">{b.category}</div>
                </td>
                <td className="px-3 py-2.5 tabular whitespace-nowrap">{formatDate(b.dueDate)}</td>
                <td className="px-3 py-2.5 tabular whitespace-nowrap">
                  <div className="font-bold">{formatMoney(b.amountCents)}</div>
                  {b.paidCents > 0 && b.paidCents < b.amountCents && (
                    <div className="text-[11px] text-[var(--highlight)]">
                      {formatMoney(b.paidCents)} paid · {formatMoney(b.remainingCents)} left
                    </div>
                  )}
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex flex-col items-start gap-1">
                    <StatusBadge status={b.effectiveStatus} />
                    {hasPendingReview && (
                      <span className="text-[11px] font-semibold text-[var(--highlight)]">
                        Verification pending
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center justify-end gap-1.5">
                    <a
                      href={`#/bills/${b.id}`}
                      className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-xs font-semibold text-[var(--foreground)] whitespace-nowrap"
                    >
                      View
                    </a>
                    {canPay && (
                      <button
                        type="button"
                        onClick={() => onPay?.(b)}
                        className="inline-flex items-center px-2.5 py-1.5 rounded-lg bg-[var(--highlight)] hover:brightness-95 text-white text-xs font-semibold whitespace-nowrap"
                      >
                        {session.role === "student" ? "Pay Now" : "Record Payment"}
                      </button>
                    )}
                    {!compact && can(session.role, "edit_bill") && (
                      <button
                        type="button"
                        onClick={() => onEdit?.(b)}
                        className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-xs font-semibold text-[var(--foreground)] whitespace-nowrap"
                      >
                        Edit
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
