export const SERVICE = {
  getPaidCents(bill) {
    if (!bill) return 0;
    if (bill.status === "paid") return bill.amountCents || 0;
    if (Number.isInteger(bill.paidCents)) return Math.max(0, Math.min(bill.paidCents, bill.amountCents || 0));
    return 0;
  },

  getRemainingCents(bill) {
    if (!bill) return 0;
    return Math.max(0, (bill.amountCents || 0) - SERVICE.getPaidCents(bill));
  },

  effectiveStatus(bill, todayIso = new Date().toISOString().slice(0, 10)) {
    if (!bill) return "pending";
    const paid = SERVICE.getPaidCents(bill);
    if (bill.status === "paid" || (bill.amountCents > 0 && paid >= bill.amountCents)) return "paid";
    if (bill.status === "overdue") return "overdue";
    if (bill.dueDate && bill.dueDate < todayIso) return "overdue";
    if (paid > 0) return "partial";
    return "pending";
  },

  statusMeta(status) {
    if (status === "paid") return { label: "Done · Paid", short: "Paid", tone: "paid" };
    if (status === "partial") return { label: "Partial Paid", short: "Partial", tone: "partial" };
    if (status === "overdue") return { label: "Pending Payment (Overdue)", short: "Overdue", tone: "overdue" };
    return { label: "Pending Payment", short: "Pending", tone: "pending" };
  },

  scopeBillsForSession(bills, session) {
    if (session.role === "admin") return bills.slice();
    return bills.filter((b) => b.studentId === session.studentId);
  },

  computeKPIs(bills, todayIso = new Date().toISOString().slice(0, 10)) {
    let totalBilledCents = 0;
    let totalPaidCents = 0;
    let pendingCents = 0;
    let overdueCents = 0;
    let paidCount = 0;
    let pendingCount = 0;
    let overdueCount = 0;

    for (const bill of bills) {
      const eff = SERVICE.effectiveStatus(bill, todayIso);
      const paid = SERVICE.getPaidCents(bill);
      const remaining = SERVICE.getRemainingCents(bill);
      totalBilledCents += bill.amountCents;
      totalPaidCents += paid;
      if (eff === "paid") {
        paidCount++;
      } else {
        pendingCents += remaining;
        pendingCount++;
        if (eff === "overdue") {
          overdueCents += remaining;
          overdueCount++;
        }
      }
    }

    const collectionRatePct = totalBilledCents > 0
      ? Math.round((totalPaidCents / totalBilledCents) * 100)
      : 0;

    return {
      totalBilledCents,
      totalPaidCents,
      pendingCents,
      overdueCents,
      paidCount,
      pendingCount,
      overdueCount,
      totalCount: bills.length,
      collectionRatePct
    };
  },

  filterAndSortBills(bills, studentsById, query, todayIso = new Date().toISOString().slice(0, 10)) {
    const q = String(query.q ?? "").trim().toLowerCase();
    const statusFilter = query.status || "all";
    const categoryFilter = query.category || "all";
    const sortBy = query.sort || "dueDate";
    const dir = query.dir === "asc" ? 1 : -1;

    const enriched = bills.map((b) => ({
      ...b,
      paidCents: SERVICE.getPaidCents(b),
      remainingCents: SERVICE.getRemainingCents(b),
      effectiveStatus: SERVICE.effectiveStatus(b, todayIso),
      studentName: studentsById[b.studentId]?.name || "Unknown Student",
      studentCode: studentsById[b.studentId]?.studentCode || "—"
    }));

    const filtered = enriched.filter((b) => {
      if (statusFilter === "pending_all") {
        if (b.effectiveStatus === "paid") return false;
      } else if (statusFilter !== "all" && b.effectiveStatus !== statusFilter) {
        return false;
      }
      if (categoryFilter !== "all" && b.category !== categoryFilter) return false;
      if (q) {
        const hay = `${b.billNumber} ${b.title} ${b.category} ${b.studentName} ${b.studentCode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (sortBy === "amountCents") return (a.amountCents - b.amountCents) * dir;
      if (sortBy === "studentName") return a.studentName.localeCompare(b.studentName) * dir;
      if (sortBy === "status") return a.effectiveStatus.localeCompare(b.effectiveStatus) * dir;
      return String(a[sortBy] || "").localeCompare(String(b[sortBy] || "")) * dir;
    });

    return filtered;
  },

  getMonthlyTrend(bills, payments, monthsCount = 6, refDate = new Date()) {
    const buckets = [];
    for (let i = monthsCount - 1; i >= 0; i--) {
      const d = new Date(Date.UTC(refDate.getUTCFullYear(), refDate.getUTCMonth() - i, 1));
      const key = d.toISOString().slice(0, 7);
      const label = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
      buckets.push({ key, label, billedCents: 0, paidCents: 0 });
    }
    const map = Object.fromEntries(buckets.map((b) => [b.key, b]));

    for (const bill of bills) {
      const key = String(bill.dueDate || bill.createdAt || "").slice(0, 7);
      if (map[key]) map[key].billedCents += bill.amountCents;
    }
    const allowedBillIds = new Set(bills.map((b) => b.id));
    for (const pay of payments) {
      if (!allowedBillIds.has(pay.billId)) continue;
      if (pay.status && pay.status !== "approved") continue;
      const key = String(pay.paidAt || "").slice(0, 7);
      if (map[key]) map[key].paidCents += pay.amountCents;
    }
    return buckets;
  },

  getStatusBreakdown(bills, todayIso = new Date().toISOString().slice(0, 10)) {
    const groups = {
      paid: { key: "paid", label: "Done (Paid)", count: 0, amountCents: 0, color: "var(--chart-3)" },
      partial: { key: "partial", label: "Partial Paid", count: 0, amountCents: 0, color: "var(--chart-2)" },
      pending: { key: "pending", label: "Pending Payment", count: 0, amountCents: 0, color: "var(--chart-4)" },
      overdue: { key: "overdue", label: "Overdue", count: 0, amountCents: 0, color: "var(--chart-5)" }
    };
    for (const b of bills) {
      const st = SERVICE.effectiveStatus(b, todayIso);
      groups[st].count++;
      groups[st].amountCents += st === "paid" ? b.amountCents : SERVICE.getRemainingCents(b);
    }
    return groups.partial.count > 0
      ? [groups.paid, groups.partial, groups.pending, groups.overdue]
      : [groups.paid, groups.pending, groups.overdue];
  },

  getPendingApprovals(payments, bills, students) {
    const billsById = Object.fromEntries(bills.map((b) => [b.id, b]));
    const studentsById = Object.fromEntries(students.map((s) => [s.id, s]));
    return payments
      .filter((p) => p.status === "pending_verification")
      .map((p) => ({
        ...p,
        bill: billsById[p.billId] || null,
        student: studentsById[p.studentId] || null
      }))
      .filter((p) => p.bill);
  },

  getStudentSummaries(students, bills, todayIso = new Date().toISOString().slice(0, 10)) {
    return students.map((s) => {
      const own = bills.filter((b) => b.studentId === s.id);
      const kpi = SERVICE.computeKPIs(own, todayIso);
      return { ...s, ...kpi };
    });
  }
};
