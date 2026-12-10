import { CONFIG } from "./config.js";
import { SCHEMAS } from "./schemas.js";
import { createSeedData } from "./seed.js";
import { SERVICE } from "./service.js";
import { uid } from "./utils.js";

const DB_KEY = CONFIG.storagePrefix + "db";
let memoryFallback = null;

function migrate(rawObj) {
  if (!rawObj || typeof rawObj !== "object") return createSeedData();
  const data = { ...rawObj };
  if (!data.schemaVersion) data.schemaVersion = 1;
  if (!Array.isArray(data.students)) data.students = [];
  if (!Array.isArray(data.bills)) data.bills = [];
  if (!Array.isArray(data.payments)) data.payments = [];
  if (!data.settings) data.settings = { theme: "light", schoolName: "University of Hargaisa" };

  if (data.schemaVersion < 2) {
    if (!data.settings.schoolName || data.settings.schoolName === "Northbridge Academy") {
      data.settings.schoolName = "University of Hargaisa";
    }
    const v1ToV2Students = {
      "stu-1": { old: "Maya Patel", name: "Ali Rashid", email: "ali.rashid@hargaisa.edu" },
      "stu-2": { old: "Liam O'Connor", name: "Guuleed Maxamuud", email: "guuleed.maxamuud@hargaisa.edu" },
      "stu-3": { old: "Sofia Chen", name: "Fahad Ali", email: "fahad.ali@hargaisa.edu" },
      "stu-4": { old: "Noah Kim", name: "Maxamed Mowleed", email: "maxamed.mowleed@hargaisa.edu" },
      "stu-5": { old: "Zara Al-Mansoor", name: "Khalid Sulub", email: "khalid.sulub@hargaisa.edu" }
    };
    data.students = data.students.map((s) => {
      const map = v1ToV2Students[s.id];
      if (map && s.name === map.old) {
        return { ...s, name: map.name, email: map.email, updatedAt: new Date().toISOString() };
      }
      return s;
    });
    data.schemaVersion = 2;
  }

  if (data.schemaVersion < 3) {
    data.payments = data.payments.map((p) => ({
      ...p,
      status: p.status || "approved",
      reviewNote: p.reviewNote || ""
    }));
    data.bills = data.bills.map((b) => {
      const paidFromPayments = data.payments
        .filter((p) => p.billId === b.id && p.status === "approved")
        .reduce((sum, p) => sum + (p.amountCents || 0), 0);
      const paidCents = b.status === "paid" ? b.amountCents : Math.min(b.amountCents, paidFromPayments);
      return {
        ...b,
        paidCents: Number.isInteger(b.paidCents) ? b.paidCents : paidCents
      };
    });
    data.schemaVersion = 3;
  }

  return data;
}

function writeRaw(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
    memoryFallback = db;
    return { ok: true };
  } catch {
    memoryFallback = db;
    return { ok: false, error: "Browser storage is full or unavailable. Changes are kept in memory for this session." };
  }
}

function readRaw() {
  try {
    const text = localStorage.getItem(DB_KEY);
    if (!text) {
      const seeded = createSeedData();
      writeRaw(seeded);
      return seeded;
    }
    const parsed = JSON.parse(text);
    const migrated = migrate(parsed);
    if (parsed?.schemaVersion !== migrated.schemaVersion) writeRaw(migrated);
    return migrated;
  } catch {
    if (!memoryFallback) memoryFallback = createSeedData();
    return memoryFallback;
  }
}

function applyApprovedPaymentToBill(bill, paidDeltaCents) {
  const nextPaid = Math.min(bill.amountCents, SERVICE.getPaidCents(bill) + paidDeltaCents);
  const nextStatus = nextPaid >= bill.amountCents ? "paid" : nextPaid > 0 ? "partial" : "pending";
  return {
    ...bill,
    paidCents: nextPaid,
    status: nextStatus,
    updatedAt: new Date().toISOString()
  };
}

export const STORE = {
  async getSnapshot() {
    return { ok: true, data: readRaw() };
  },

  async createStudent(input) {
    const parsed = SCHEMAS.validateStudent(input);
    if (!parsed.ok) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors };
    const db = readRaw();
    if (db.students.some((s) => s.studentCode === parsed.data.studentCode)) {
      return { ok: false, error: "Student ID already exists.", fieldErrors: { studentCode: "This Student ID is already in use." } };
    }
    db.students.unshift(parsed.data);
    const saved = writeRaw(db);
    if (!saved.ok) return { ok: false, error: saved.error };
    return { ok: true, data: parsed.data };
  },

  async getBill(id) {
    const db = readRaw();
    const bill = db.bills.find((b) => b.id === id);
    if (!bill) return { ok: false, error: "Bill not found." };
    const student = db.students.find((s) => s.id === bill.studentId) || null;
    const payments = db.payments.filter((p) => p.billId === bill.id);
    return { ok: true, data: { bill, student, payment: payments[0] || null, payments } };
  },

  async createBill(input) {
    const parsed = SCHEMAS.validateBill(input);
    if (!parsed.ok) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors };
    const db = readRaw();
    if (!db.students.some((s) => s.id === parsed.data.studentId)) {
      return { ok: false, error: "Student not found.", fieldErrors: { studentId: "Selected student does not exist." } };
    }
    db.bills.unshift(parsed.data);
    const saved = writeRaw(db);
    if (!saved.ok) return { ok: false, error: saved.error };
    return { ok: true, data: parsed.data };
  },

  async createBulkBills(input) {
    const parsed = SCHEMAS.validateBulkBill(input);
    if (!parsed.ok) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors };
    const db = readRaw();
    const targets = parsed.data.program === "__ALL__"
      ? db.students
      : db.students.filter((s) => s.program === parsed.data.program);

    if (targets.length === 0) {
      return { ok: false, error: "No students match that program.", fieldErrors: { program: "No students found for selection." } };
    }

    const usedNumbers = new Set(db.bills.map((b) => b.billNumber));
    let nextNum = 1001 + db.bills.length;
    const now = new Date().toISOString();
    const created = targets.map((stu) => {
      while (usedNumbers.has(`BILL-${nextNum}`)) nextNum++;
      const billNumber = `BILL-${nextNum}`;
      usedNumbers.add(billNumber);
      nextNum++;
      return {
        id: uid(),
        billNumber,
        studentId: stu.id,
        title: parsed.data.title,
        category: parsed.data.category,
        amountCents: parsed.data.amountCents,
        paidCents: 0,
        dueDate: parsed.data.dueDate,
        status: "pending",
        notes: parsed.data.notes,
        createdAt: now,
        updatedAt: now
      };
    });

    db.bills = [...created, ...db.bills];
    const saved = writeRaw(db);
    if (!saved.ok) return { ok: false, error: saved.error };
    return { ok: true, data: created };
  },

  async updateBill(id, input) {
    const db = readRaw();
    const idx = db.bills.findIndex((b) => b.id === id);
    if (idx === -1) return { ok: false, error: "Bill not found." };
    const existing = db.bills[idx];
    const parsed = SCHEMAS.validateBill({
      ...existing,
      ...input,
      id: existing.id,
      billNumber: existing.billNumber,
      paidCents: existing.paidCents,
      createdAt: existing.createdAt
    });
    if (!parsed.ok) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors };
    db.bills[idx] = parsed.data;
    const saved = writeRaw(db);
    if (!saved.ok) return { ok: false, error: saved.error };
    return { ok: true, data: parsed.data };
  },

  async removeBill(id) {
    const db = readRaw();
    if (!db.bills.some((b) => b.id === id)) return { ok: false, error: "Bill not found." };
    db.bills = db.bills.filter((b) => b.id !== id);
    db.payments = db.payments.filter((p) => p.billId !== id);
    const saved = writeRaw(db);
    if (!saved.ok) return { ok: false, error: saved.error };
    return { ok: true, data: { id } };
  },

  async recordPayment(input) {
    const db = readRaw();
    const billIdx = db.bills.findIndex((b) => b.id === input?.billId);
    if (billIdx === -1) return { ok: false, error: "Bill not found." };
    const bill = db.bills[billIdx];
    const remaining = SERVICE.getRemainingCents(bill);
    if (remaining <= 0 || bill.status === "paid") {
      return { ok: false, error: "This bill is already marked Paid (Done)." };
    }

    const paymentStatus = input?.submitForApproval ? "pending_verification" : "approved";
    const parsed = SCHEMAS.validatePayment({
      ...input,
      billId: bill.id,
      studentId: bill.studentId,
      amountCents: Number.isInteger(input?.amountCents) ? input.amountCents : undefined,
      amount: input?.amount !== undefined ? input.amount : (remaining / 100).toFixed(2),
      maxAmountCents: remaining,
      status: paymentStatus
    });
    if (!parsed.ok) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors };

    db.payments.unshift(parsed.data);
    if (paymentStatus === "approved") {
      db.bills[billIdx] = applyApprovedPaymentToBill(bill, parsed.data.amountCents);
    }
    const saved = writeRaw(db);
    if (!saved.ok) return { ok: false, error: saved.error };
    return { ok: true, data: { bill: db.bills[billIdx], payment: parsed.data } };
  },

  async reviewPayment(paymentId, decision, reviewNote = "") {
    if (!["approved", "rejected"].includes(decision)) {
      return { ok: false, error: "Invalid review decision." };
    }
    const db = readRaw();
    const payIdx = db.payments.findIndex((p) => p.id === paymentId);
    if (payIdx === -1) return { ok: false, error: "Payment record not found." };
    const payment = db.payments[payIdx];
    if (payment.status !== "pending_verification") {
      return { ok: false, error: "This payment has already been reviewed." };
    }
    const billIdx = db.bills.findIndex((b) => b.id === payment.billId);
    if (billIdx === -1) return { ok: false, error: "Linked bill not found." };

    db.payments[payIdx] = {
      ...payment,
      status: decision,
      reviewNote: String(reviewNote ?? "").trim().slice(0, 200)
    };
    if (decision === "approved") {
      db.bills[billIdx] = applyApprovedPaymentToBill(db.bills[billIdx], payment.amountCents);
    }

    const saved = writeRaw(db);
    if (!saved.ok) return { ok: false, error: saved.error };
    return { ok: true, data: { payment: db.payments[payIdx], bill: db.bills[billIdx] } };
  },

  async saveSettings(patch) {
    const db = readRaw();
    db.settings = {
      ...db.settings,
      ...patch,
      schoolName: String(patch?.schoolName ?? db.settings.schoolName ?? "University of Hargaisa").trim().slice(0, 80) || "University of Hargaisa"
    };
    const saved = writeRaw(db);
    if (!saved.ok) return { ok: false, error: saved.error };
    return { ok: true, data: db.settings };
  },

  async resetDemoData() {
    const currentSettings = readRaw().settings;
    const fresh = createSeedData();
    fresh.settings = { ...currentSettings, schoolName: fresh.settings.schoolName };
    const saved = writeRaw(fresh);
    if (!saved.ok) return { ok: false, error: saved.error };
    return { ok: true, data: fresh };
  }
};
