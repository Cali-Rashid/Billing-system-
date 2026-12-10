import { SCHEMAS } from "./schemas.js";
import { SERVICE } from "./service.js";
import { buildBillsCsvString } from "./csv.js";
import { can } from "./session.js";

export function runSelfTests() {
  const cases = [];
  const assert = (cond, msg) => {
    if (!cond) throw new Error(msg || "Assertion failed");
  };
  const test = (name, fn) => {
    try {
      fn();
      cases.push({ name, ok: true });
    } catch (err) {
      cases.push({ name, ok: false, error: err.message });
    }
  };

  test("SCHEMAS.validateBill rejects negative or zero amount", () => {
    const res = SCHEMAS.validateBill({ studentId: "stu-1", title: "Lab", category: "Lab Fee", amount: "0", dueDate: "2026-12-01" });
    assert(!res.ok && res.fieldErrors.amount, "Expected amount error");
  });

  test("SCHEMAS.validateBill converts dollar input to integer cents", () => {
    const res = SCHEMAS.validateBill({ studentId: "stu-1", title: "Tuition Fee", category: "Tuition", amount: "1250.50", dueDate: "2026-12-01" });
    assert(res.ok && res.data.amountCents === 125050, "Expected 125050 cents");
  });

  test("SCHEMAS.validateBulkBill validates program, amount, and date", () => {
    const bad = SCHEMAS.validateBulkBill({ program: "", title: "Hi", category: "Tuition", amount: "-5", dueDate: "bad" });
    assert(!bad.ok && bad.fieldErrors.program && bad.fieldErrors.title && bad.fieldErrors.amount && bad.fieldErrors.dueDate, "Expected bulk validation errors");
    const good = SCHEMAS.validateBulkBill({ program: "__ALL__", title: "Sports Fee", category: "Other", amount: "45.00", dueDate: "2026-12-15" });
    assert(good.ok && good.data.amountCents === 4500, "Expected valid bulk bill payload");
  });

  test("SCHEMAS.validateStudent validates code and email", () => {
    const bad = SCHEMAS.validateStudent({ name: "A", studentCode: "x", email: "bad", program: "" });
    assert(!bad.ok && bad.fieldErrors.name && bad.fieldErrors.email, "Expected field errors");
    const good = SCHEMAS.validateStudent({ name: "Ali Rashid", studentCode: "stu-99", email: "ali@hargaisa.edu", program: "CS" });
    assert(good.ok && good.data.studentCode === "STU-99", "Expected normalized student code");
  });

  test("SCHEMAS.validatePayment checks method, reference, and balance cap", () => {
    const bad = SCHEMAS.validatePayment({ billId: "b1", studentId: "s1", amountCents: 1000, method: "Crypto", reference: "1" });
    assert(!bad.ok && bad.fieldErrors.method && bad.fieldErrors.reference, "Expected validation failure");
    const over = SCHEMAS.validatePayment({ billId: "b1", studentId: "s1", amount: "150.00", maxAmountCents: 10000, method: "Card", reference: "TXN-123" });
    assert(!over.ok && over.fieldErrors.amount, "Expected balance cap rejection");
  });

  test("SERVICE.effectiveStatus handles paid, partial, pending, and overdue", () => {
    assert(SERVICE.effectiveStatus({ status: "pending", dueDate: "2026-01-01" }, "2026-06-01") === "overdue", "Expected overdue");
    assert(SERVICE.effectiveStatus({ status: "paid", dueDate: "2026-01-01" }, "2026-06-01") === "paid", "Paid stays paid");
    assert(SERVICE.effectiveStatus({ status: "pending", dueDate: "2026-12-01" }, "2026-06-01") === "pending", "Future remains pending");
    assert(SERVICE.effectiveStatus({ status: "partial", amountCents: 10000, paidCents: 4000, dueDate: "2026-12-01" }, "2026-06-01") === "partial", "Expected partial");
    assert(SERVICE.effectiveStatus({ status: "partial", amountCents: 10000, paidCents: 10000, dueDate: "2026-12-01" }, "2026-06-01") === "paid", "Full paidCents becomes paid");
  });

  test("SERVICE.computeKPIs calculates totals, partial balances, and collection rate", () => {
    const sample = [
      { amountCents: 10000, status: "paid", dueDate: "2026-05-01" },
      { amountCents: 5000, paidCents: 2000, status: "partial", dueDate: "2026-07-01" },
      { amountCents: 5000, status: "pending", dueDate: "2026-01-01" }
    ];
    const kpi = SERVICE.computeKPIs(sample, "2026-06-01");
    assert(kpi.totalBilledCents === 20000, "Total billed mismatch");
    assert(kpi.totalPaidCents === 12000, "Total paid mismatch");
    assert(kpi.pendingCents === 8000, "Pending mismatch");
    assert(kpi.overdueCents === 5000, "Overdue mismatch");
    assert(kpi.collectionRatePct === 60, "Collection rate mismatch");
  });

  test("SERVICE.getPendingApprovals isolates unverified student submissions", () => {
    const approvals = SERVICE.getPendingApprovals(
      [
        { id: "p1", billId: "b1", studentId: "s1", status: "pending_verification", amountCents: 5000 },
        { id: "p2", billId: "b2", studentId: "s1", status: "approved", amountCents: 5000 }
      ],
      [{ id: "b1", billNumber: "BILL-1" }, { id: "b2", billNumber: "BILL-2" }],
      [{ id: "s1", name: "Ali Rashid" }]
    );
    assert(approvals.length === 1 && approvals[0].id === "p1", "Expected 1 pending approval");
  });

  test("SERVICE.scopeBillsForSession isolates student bills", () => {
    const bills = [{ id: "1", studentId: "stu-1" }, { id: "2", studentId: "stu-2" }];
    const studentScoped = SERVICE.scopeBillsForSession(bills, { role: "student", studentId: "stu-1" });
    assert(studentScoped.length === 1 && studentScoped[0].id === "1", "Student must only see own bills");
  });

  test("session.can enforces role permissions and student ownership", () => {
    assert(can("student", "pay_own_bill", { bill: { studentId: "stu-1" }, studentId: "stu-1" }), "Owner should pay");
    assert(!can("student", "pay_own_bill", { bill: { studentId: "stu-2" }, studentId: "stu-1" }), "Non-owner blocked");
    assert(!can("student", "view_students"), "Student cannot view directory");
    assert(!can("student", "review_payment"), "Student cannot review payments");
    assert(!can("student", "reset_demo"), "Student cannot reset demo data");
    assert(can("admin", "bulk_assign_bills"), "Admin can bulk assign bills");
  });

  test("buildBillsCsvString escapes commas and quotes", () => {
    const csv = buildBillsCsvString(
      [{ id: "b1", billNumber: "BILL-1", studentId: "s1", title: 'Lab, "Special"', category: "Lab Fee", amountCents: 1500, dueDate: "2026-12-01", status: "pending" }],
      { s1: { name: "Ali Rashid", studentCode: "STU-1", program: "CS" } },
      []
    );
    assert(csv.includes('"Lab, ""Special"""'), "Expected RFC-4180 CSV escaping");
  });

  return cases;
}
