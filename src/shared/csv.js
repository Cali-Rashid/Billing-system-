import { SERVICE } from "./service.js";
import { formatDateTime } from "./utils.js";

export function buildBillsCsvString(bills, studentsById, payments) {
  const csvCell = (val) => {
    const s = String(val ?? "").replace(/"/g, '""');
    return /[,"\n\r]/.test(s) ? `"${s}"` : s;
  };
  const paymentsByBill = {};
  for (const p of payments) {
    if (p.status && p.status !== "approved") continue;
    if (!paymentsByBill[p.billId]) paymentsByBill[p.billId] = [];
    paymentsByBill[p.billId].push(p);
  }
  const today = new Date().toISOString().slice(0, 10);
  const headers = [
    "Bill #", "Student Name", "Student ID", "Program", "Title", "Category",
    "Total (USD)", "Paid (USD)", "Remaining (USD)", "Due Date", "Status",
    "Latest Method", "Latest Reference #", "Last Paid At"
  ];
  const lines = [headers.map(csvCell).join(",")];
  for (const b of bills) {
    const st = studentsById[b.studentId] || {};
    const list = paymentsByBill[b.id] || [];
    const latest = list[0] || {};
    const eff = SERVICE.effectiveStatus(b, today);
    const paidCents = SERVICE.getPaidCents(b);
    const remainingCents = SERVICE.getRemainingCents(b);
    const row = [
      b.billNumber,
      st.name || "Unknown",
      st.studentCode || "—",
      st.program || "—",
      b.title,
      b.category,
      (b.amountCents / 100).toFixed(2),
      (paidCents / 100).toFixed(2),
      (remainingCents / 100).toFixed(2),
      b.dueDate,
      eff,
      latest.method || "—",
      latest.reference || "—",
      latest.paidAt ? formatDateTime(latest.paidAt) : "—"
    ];
    lines.push(row.map(csvCell).join(","));
  }
  return lines.join("\r\n");
}

export function exportBillsCsv(bills, studentsById, payments) {
  const csv = buildBillsCsvString(bills, studentsById, payments);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `UOH-Bills-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
