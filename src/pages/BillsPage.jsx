import React from "react";
import { CONFIG } from "../shared/config.js";
import { SERVICE } from "../shared/service.js";
import { can } from "../shared/session.js";
import { exportBillsCsv } from "../shared/csv.js";
import { formatDateTime, formatMoney } from "../shared/utils.js";
import { BillsTable } from "../components/BillsTable.jsx";
import { EmptyState } from "../components/EmptyState.jsx";
import { Icon } from "../components/Icon.jsx";

export function BillsPage({
  db,
  session,
  query,
  onSetQuery,
  onClearFilters,
  onOpenNewBill,
  onOpenBulkBill,
  onOpenEditBill,
  onOpenPay,
  onReviewPayment,
  onToast
}) {
  const status = query.status || "all";
  const category = query.category || "all";
  const search = query.q || "";
  const sort = query.sort || "dueDate";
  const dir = query.dir || "desc";
  const page = Math.max(1, Number(query.page) || 1);

  const scoped = SERVICE.scopeBillsForSession(db.bills, session);
  const studentsById = Object.fromEntries(db.students.map((s) => [s.id, s]));
  const filtered = SERVICE.filterAndSortBills(scoped, studentsById, { q: search, status, category, sort, dir });
  const totalPages = Math.max(1, Math.ceil(filtered.length / CONFIG.pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * CONFIG.pageSize, safePage * CONFIG.pageSize);
  const pendingApprovals = can(session.role, "review_payment")
    ? SERVICE.getPendingApprovals(db.payments, db.bills, db.students)
    : [];

  const tabs = [
    { id: "all", label: "All" },
    { id: "paid", label: "Done (Paid)" },
    { id: "partial", label: "Partial" },
    { id: "pending_all", label: "Pending Payment" },
    { id: "overdue", label: "Overdue" }
  ];

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3.5">
        <div>
          <h1 className="text-2xl font-bold text-[var(--foreground)] m-0">
            {session.role === "student" ? "My Bills & Payment Status" : "Bills & Payments"}
          </h1>
          <p className="mt-1 mb-0 text-sm text-[var(--muted-foreground)]">
            Filter between <mark>Done (Paid)</mark>, partial installments, and{" "}
            <span className="text-[var(--highlight)] font-semibold">Pending Payment</span> invoices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {can(session.role, "bulk_assign_bills") && (
            <button
              type="button"
              onClick={onOpenBulkBill}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-[13px] font-semibold"
            >
              <Icon name="layers" />
              Bulk Assign
            </button>
          )}
          {can(session.role, "create_bill") && (
            <button
              type="button"
              onClick={onOpenNewBill}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-[13px] font-semibold"
            >
              <Icon name="plus" />
              New Bill
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              exportBillsCsv(filtered, studentsById, db.payments);
              onToast(`Exported ${filtered.length} bills to CSV.`, "success");
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-[13px] font-semibold"
          >
            <Icon name="download" />
            Export CSV
          </button>
        </div>
      </div>

      {pendingApprovals.length > 0 && (
        <section className="rounded-[10px] border border-[var(--highlight-border)] bg-[var(--highlight-bg)] p-4 shadow-xs">
          <div className="flex items-center gap-2 mb-2.5">
            <Icon name="clock" className="w-4 h-4 text-[var(--highlight)]" />
            <h2 className="text-[15px] font-bold text-[var(--foreground)] m-0">
              Pending Payment Verifications ({pendingApprovals.length})
            </h2>
          </div>
          <div className="grid gap-2">
            {pendingApprovals.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-[var(--foreground)]">
                    <a href={`#/bills/${item.bill.id}`} className="font-mono text-[var(--highlight)] hover:underline">
                      {item.bill.billNumber}
                    </a>{" "}
                    · {item.bill.title} · {item.student?.name || "Student"} ·{" "}
                    <span className="tabular font-bold">{formatMoney(item.amountCents)}</span>
                  </div>
                  <div className="text-xs text-[var(--muted-foreground)]">
                    {item.method} · Ref: <span className="font-mono">{item.reference}</span> · Submitted{" "}
                    {formatDateTime(item.paidAt)}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onReviewPayment(item.id, "approved")}
                    className="px-2.5 py-1.5 rounded-lg bg-[var(--success)] hover:brightness-95 text-white text-xs font-semibold"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => onReviewPayment(item.id, "rejected")}
                    className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--destructive-bg)] text-[var(--destructive)] text-xs font-semibold"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-[18px] shadow-xs min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3.5">
          <div
            className="inline-flex flex-wrap bg-[var(--muted)] p-1 rounded-[9px] border border-[var(--border)] gap-0.5"
            role="tablist"
            aria-label="Filter by payment status"
          >
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={status === t.id}
                onClick={() => onSetQuery({ status: t.id, page: 1 })}
                className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  status === t.id
                    ? "bg-[var(--card)] text-[var(--highlight)] shadow-xs"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="bill-search" className="sr-only">Search bills</label>
            <input
              id="bill-search"
              type="search"
              placeholder="Search bill #, student, title..."
              value={search}
              onChange={(e) => onSetQuery({ q: e.target.value, page: 1 })}
              className="w-[220px] px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] text-[13px]"
            />
            <label htmlFor="bill-category" className="sr-only">Category filter</label>
            <select
              id="bill-category"
              value={category}
              onChange={(e) => onSetQuery({ category: e.target.value, page: 1 })}
              className="w-[150px] px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] text-[13px]"
            >
              <option value="all">All categories</option>
              {CONFIG.categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {scoped.length === 0 ? (
          <EmptyState
            title="No bills found"
            message="There are no bills assigned yet."
            action={
              can(session.role, "create_bill") && (
                <button
                  type="button"
                  onClick={onOpenNewBill}
                  className="px-3.5 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-[13px] font-semibold"
                >
                  Create Bill
                </button>
              )
            }
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No matching bills"
            message="Try adjusting your search or status filters."
            action={
              <button
                type="button"
                onClick={onClearFilters}
                className="px-3.5 py-2 rounded-lg bg-[var(--highlight)] text-white text-[13px] font-semibold"
              >
                Clear filters
              </button>
            }
          />
        ) : (
          <>
            <BillsTable
              rows={paged}
              payments={db.payments}
              session={session}
              sort={sort}
              dir={dir}
              onSort={(col) => {
                const nextDir = sort === col && dir === "asc" ? "desc" : "asc";
                onSetQuery({ sort: col, dir: nextDir });
              }}
              onPay={onOpenPay}
              onEdit={onOpenEditBill}
            />
            <div className="flex flex-wrap items-center justify-between gap-2.5 mt-3 text-xs text-[var(--muted-foreground)]">
              <span>
                Showing {(safePage - 1) * CONFIG.pageSize + 1}–{Math.min(safePage * CONFIG.pageSize, filtered.length)} of{" "}
                {filtered.length} bills
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => onSetQuery({ page: safePage - 1 })}
                  className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] disabled:opacity-50 text-xs font-semibold text-[var(--foreground)]"
                >
                  Previous
                </button>
                <span className="px-2">Page {safePage} / {totalPages}</span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => onSetQuery({ page: safePage + 1 })}
                  className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] disabled:opacity-50 text-xs font-semibold text-[var(--foreground)]"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </>
  );
}
