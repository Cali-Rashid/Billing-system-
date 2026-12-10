import { CONFIG } from "./config.js";
import { parseDollarsToCents, uid } from "./utils.js";

export const SCHEMAS = {
  validateStudent(input) {
    const fieldErrors = {};
    const name = String(input?.name ?? "").trim();
    const studentCode = String(input?.studentCode ?? "").trim().toUpperCase();
    const email = String(input?.email ?? "").trim();
    const program = String(input?.program ?? "").trim();

    if (name.length < 2) fieldErrors.name = "Student name must be at least 2 characters.";
    if (!/^[A-Z0-9-]{3,20}$/.test(studentCode)) {
      fieldErrors.studentCode = "Student ID must be 3–20 letters, numbers, or dashes.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fieldErrors.email = "Enter a valid email address.";
    }
    if (program.length < 2) fieldErrors.program = "Program or grade is required.";

    if (Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors };
    const now = new Date().toISOString();
    return {
      ok: true,
      data: {
        id: input?.id || uid(),
        studentCode,
        name,
        email,
        program,
        createdAt: input?.createdAt || now,
        updatedAt: now
      }
    };
  },

  validateBill(input) {
    const fieldErrors = {};
    const studentId = String(input?.studentId ?? "").trim();
    const title = String(input?.title ?? "").trim();
    const category = String(input?.category ?? "").trim();
    const dueDate = String(input?.dueDate ?? "").trim();
    const status = String(input?.status ?? "pending").trim();
    const amountCents = Number.isInteger(input?.amountCents)
      ? input.amountCents
      : parseDollarsToCents(input?.amount);
    const paidCents = Number.isInteger(input?.paidCents) ? Math.max(0, input.paidCents) : 0;

    if (!studentId) fieldErrors.studentId = "Select a student.";
    if (title.length < 3) fieldErrors.title = "Bill description must be at least 3 characters.";
    if (!CONFIG.categories.includes(category)) fieldErrors.category = "Select a valid category.";
    if (!Number.isInteger(amountCents) || amountCents <= 0 || amountCents > 100000000) {
      fieldErrors.amount = "Enter a valid positive amount (up to $1,000,000.00).";
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
      fieldErrors.dueDate = "Enter a valid due date (YYYY-MM-DD).";
    }
    if (!CONFIG.statuses.includes(status)) {
      fieldErrors.status = "Invalid status.";
    }

    if (Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors };
    const now = new Date().toISOString();
    const normalizedPaid = status === "paid" ? amountCents : Math.min(paidCents, amountCents);
    return {
      ok: true,
      data: {
        id: input?.id || uid(),
        billNumber: String(input?.billNumber || ("BILL-" + Math.floor(1000 + Math.random() * 9000))),
        studentId,
        title,
        category,
        amountCents,
        paidCents: normalizedPaid,
        dueDate,
        status,
        notes: String(input?.notes ?? "").trim().slice(0, 300),
        createdAt: input?.createdAt || now,
        updatedAt: now
      }
    };
  },

  validateBulkBill(input) {
    const fieldErrors = {};
    const program = String(input?.program ?? "").trim();
    const title = String(input?.title ?? "").trim();
    const category = String(input?.category ?? "").trim();
    const dueDate = String(input?.dueDate ?? "").trim();
    const amountCents = Number.isInteger(input?.amountCents)
      ? input.amountCents
      : parseDollarsToCents(input?.amount);

    if (!program) fieldErrors.program = "Select a program or All Students.";
    if (title.length < 3) fieldErrors.title = "Fee description must be at least 3 characters.";
    if (!CONFIG.categories.includes(category)) fieldErrors.category = "Select a valid category.";
    if (!Number.isInteger(amountCents) || amountCents <= 0 || amountCents > 100000000) {
      fieldErrors.amount = "Enter a valid positive amount (up to $1,000,000.00).";
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
      fieldErrors.dueDate = "Enter a valid due date (YYYY-MM-DD).";
    }

    if (Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors };
    return {
      ok: true,
      data: {
        program,
        title,
        category,
        amountCents,
        dueDate,
        notes: String(input?.notes ?? "").trim().slice(0, 300)
      }
    };
  },

  validatePayment(input) {
    const fieldErrors = {};
    const billId = String(input?.billId ?? "").trim();
    const studentId = String(input?.studentId ?? "").trim();
    const method = String(input?.method ?? "").trim();
    const reference = String(input?.reference ?? "").trim();
    const status = String(input?.status ?? "approved").trim();
    const amountCents = Number.isInteger(input?.amountCents)
      ? input.amountCents
      : parseDollarsToCents(input?.amount);
    const maxAmountCents = Number.isInteger(input?.maxAmountCents) ? input.maxAmountCents : null;

    if (!billId) fieldErrors.billId = "Bill ID is required.";
    if (!studentId) fieldErrors.studentId = "Student ID is required.";
    if (!Number.isInteger(amountCents) || amountCents <= 0) {
      fieldErrors.amount = "Enter a payment amount greater than zero.";
    } else if (maxAmountCents !== null && amountCents > maxAmountCents) {
      fieldErrors.amount = "Payment amount cannot exceed the remaining balance.";
    }
    if (!CONFIG.paymentMethods.includes(method)) {
      fieldErrors.method = "Select a valid payment method.";
    }
    if (reference.length < 3) {
      fieldErrors.reference = "Reference number must be at least 3 characters.";
    }
    if (!CONFIG.paymentStatuses.includes(status)) {
      fieldErrors.status = "Invalid payment status.";
    }

    if (Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors };
    const now = new Date().toISOString();
    return {
      ok: true,
      data: {
        id: input?.id || uid(),
        billId,
        studentId,
        amountCents,
        method,
        reference,
        status,
        reviewNote: String(input?.reviewNote ?? "").trim().slice(0, 200),
        paidAt: input?.paidAt || now,
        createdAt: input?.createdAt || now
      }
    };
  }
};
