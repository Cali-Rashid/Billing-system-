import React from "react";
import { SERVICE } from "../shared/service.js";
import { can } from "../shared/session.js";
import { formatDateTime, formatMoney } from "../shared/utils.js";
import { KpiCard } from "../components/KpiCard.jsx";
import { TrendChart, StatusBreakdownChart } from "../components/Charts.jsx";
import { BillsTable } from "../components/BillsTable.jsx";
import { EmptyState } from "../components/EmptyState.jsx";
import { Icon } from "../components/Icon.jsx";

export function DashboardPage({
  db,
  session,
  onOpenNewBill,
  onOpenBulkBill,
  onOpenPay,
  onReviewPayment
}) {
  const scopedBills = SERVICE.scopeBillsForSession(db.bills, session);
  const studentsById = Object.fromEntries(db.students.map((s) => [s.id, s]));
  const kpis = SERVICE.computeKPIs(scopedBills);
  const trend = SERVICE.getMonthlyTrend(scopedBills, db.payments, 6);
  const breakdown = SERVICE.getStatusBreakdown(scopedBills);
  const recent = SERVICE.filterAndSortBills(scopedBills, studentsById, { sort: "dueDate", dir: "desc" }).slice(0, 6);
  const activeStudent = studentsById[session.studentId];
  const pendingApprovals = can(session.role, "review_payment")
    ? SERVICE.getPendingApprovals(db.payments, db.bills, db.students)
    : [];

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3.5">
        <div>
          <h1 className="text-2xl font-bold text-[var(--foreground)] m-0">
            {session.role === "student" ? "My Payment Overview" : "Billing Dashboard"}
          </h1>
          <p className="mt-1 mb-0 text-sm text-[var(--muted-foreground)]">
            {session.role === "student" ? (
              <>
                Track which of your bills are <mark>Done (Paid)</mark> and which are{" "}
                <span className="text-[var(--highlight)] font-semibold">Pending Payment</span>.
              </>
            ) : (
              <>
                School-wide fee billing, collections, and{" "}
                <span className="text-[var(--highlight)] font-semibold">pending student payments</span>.
              </>
            )}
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
          {can(session.role, "create_bill") ? (
            <button
              type="button"
              onClick={onOpenNewBill}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-[13px] font-semibold"
            >
              <Icon name="plus" />
              New Bill
            </button>
          ) : (
            <a
              href="#/bills?status=pending_all"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--highlight)] hover:brightness-95 text-white text-[13px] font-semibold"
            >
              View Pending Payments
            </a>
          )}
        </div>
      </div>

      {session.role === "student" && activeStudent && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 rounded-[10px] border border-[var(--highlight-border)] bg-[var(--highlight-bg)]">
          <div>
            <div className="font-bold text-[15px]">
              Signed in as <span className="text-[var(--highlight)]">{activeStudent.name}</span>{" "}
              <span className="font-mono text-xs text-[var(--muted-foreground)]">({activeStudent.studentCode})</span>
            </div>
            <div className="text-xs text-[var(--muted-foreground)]">
              {activeStudent.program} · Showing only your bills ({kpis.paidCount} Done, {kpis.pendingCount} Pending)
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href="#/bills?status=paid"
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-xs font-semibold text-[var(--foreground)]"
            >
              Done ({kpis.paidCount})
            </a>
            <a
              href="#/bills?status=pending_all"
              className="px-2.5 py-1.5 rounded-lg bg-[var(--highlight)] hover:brightness-95 text-white text-xs font-semibold"
            >
              Pending ({kpis.pendingCount})
            </a>
          </div>
        </div>
      )}

      {pendingApprovals.length > 0 && (
        <section className="rounded-[10px] border border-[var(--highlight-border)] bg-[var(--highlight-bg)] p-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Icon name="clock" className="w-4 h-4 text-[var(--highlight)]" />
              <h2 className="text-[15px] font-bold text-[var(--foreground)] m-0">
                Payment Approval Queue ({pendingApprovals.length})
              </h2>
            </div>
            <a
              href="#/bills"
              className="text-xs font-semibold text-[var(--highlight)] hover:underline"
            >
              Manage in Bills &rarr;
            </a>
          </div>
          <div className="grid gap-2">
            {pendingApprovals.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-[var(--foreground)]">
                    <a href={`#/bills/${item.bill.id}`} className="font-mono text-[var(--highlight)] hover:underline">
                      {item.bill.billNumber}
                    </a>{" "}
                    · {item.student?.name || "Student"} ·{" "}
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard
          label="Total Billed"
          value={formatMoney(kpis.totalBilledCents)}
          meta={`${kpis.totalCount} total bills`}
        />
        <KpiCard
          label="Total Paid (Done)"
          value={formatMoney(kpis.totalPaidCents)}
          accent
          meta={
            <>
              <span className="text-[var(--highlight)] font-semibold">▲ {kpis.collectionRatePct}% collected</span>
              <span>({kpis.paidCount} bills)</span>
            </>
          }
        />
        <KpiCard
          label="Pending Payment"
          value={formatMoney(kpis.pendingCents)}
          meta={`${kpis.pendingCount} awaiting payment`}
        />
        <KpiCard
          label="Overdue Balance"
          value={formatMoney(kpis.overdueCents)}
          meta={
            kpis.overdueCount > 0 ? (
              <span className="text-[var(--destructive)] font-semibold">▼ {kpis.overdueCount} overdue</span>
            ) : (
              "All current bills on track"
            )
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-4">
        <section className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-[18px] shadow-xs min-w-0">
          <div className="flex items-center justify-between gap-2.5 mb-3.5">
            <h2 className="text-lg font-semibold m-0">6-Month Billed vs. Paid</h2>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold text-[var(--highlight)] bg-[var(--highlight-bg)] border border-[var(--highlight-border)]">
              Collection Trend
            </span>
          </div>
          <div className="w-full overflow-hidden">
            <TrendChart buckets={trend} />
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-[var(--muted-foreground)] mt-2">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--chart-1)] inline-block" />
              Billed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--chart-2)] inline-block" />
              Paid (Done)
            </span>
          </div>
        </section>

        <section className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-[18px] shadow-xs min-w-0">
          <div className="flex items-center justify-between gap-2.5 mb-3.5">
            <h2 className="text-lg font-semibold m-0">Status Breakdown</h2>
            <span className="text-xs text-[var(--muted-foreground)]">By dollar volume</span>
          </div>
          <div className="w-full overflow-hidden">
            <StatusBreakdownChart breakdown={breakdown} />
          </div>
        </section>
      </div>

      <section className="rounded-[10px] border border-[var(--border)] bg-[var(--card)] p-[18px] shadow-xs min-w-0">
        <div className="flex items-center justify-between gap-2.5 mb-3.5">
          <h2 className="text-lg font-semibold m-0">Recent Bills</h2>
          <a
            href="#/bills"
            className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-xs font-semibold text-[var(--foreground)]"
          >
            View all bills
          </a>
        </div>
        {recent.length === 0 ? (
          <EmptyState
            title="No bills yet"
            message="Create a student bill to start tracking Done and Pending payments."
            action={
              can(session.role, "create_bill") && (
                <button
                  type="button"
                  onClick={onOpenNewBill}
                  className="px-3.5 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-[13px] font-semibold"
                >
                  Create First Bill
                </button>
              )
            }
          />
        ) : (
          <BillsTable rows={recent} payments={db.payments} session={session} compact onPay={onOpenPay} />
        )}
      </section>
    </>
  );
}
