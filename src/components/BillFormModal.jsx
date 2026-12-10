import React, { useState } from "react";
import { CONFIG } from "../shared/config.js";
import { Modal } from "./Modal.jsx";

export function BillFormModal({ students, defaultStudentId, existingBill, onSubmit, onClose }) {
  const defaultDue = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
  const [form, setForm] = useState({
    studentId: existingBill?.studentId || defaultStudentId || students[0]?.id || "",
    title: existingBill?.title || "",
    category: existingBill?.category || CONFIG.categories[0],
    amount: existingBill ? (existingBill.amountCents / 100).toFixed(2) : "",
    dueDate: existingBill?.dueDate || defaultDue,
    status: existingBill?.status || "pending",
    notes: existingBill?.notes || ""
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    const res = await onSubmit(form, existingBill?.id || null);
    if (!res.ok) {
      setSaving(false);
      setErrors(res.fieldErrors || {});
      return;
    }
    onClose();
  };

  const inputCls =
    "w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] text-[13px] focus:outline-none focus:border-[var(--highlight)] focus:ring-2 focus:ring-[var(--highlight-bg)]";

  return (
    <Modal title={existingBill ? `Edit ${existingBill.billNumber}` : "Create Student Bill"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5" noValidate>
        <div className="sm:col-span-2 flex flex-col gap-1">
          <label htmlFor="bf-student" className="text-xs font-semibold">Student</label>
          <select
            id="bf-student"
            className={inputCls}
            value={form.studentId}
            onChange={(e) => setForm({ ...form, studentId: e.target.value })}
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.studentCode})
              </option>
            ))}
          </select>
          <span className="text-xs text-[var(--destructive)] min-h-4">{errors.studentId || ""}</span>
        </div>

        <div className="sm:col-span-2 flex flex-col gap-1">
          <label htmlFor="bf-title" className="text-xs font-semibold">Bill Title / Description</label>
          <input
            id="bf-title"
            className={inputCls}
            placeholder="e.g. Spring Semester Tuition"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <span className="text-xs text-[var(--destructive)] min-h-4">{errors.title || ""}</span>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="bf-category" className="text-xs font-semibold">Category</label>
          <select
            id="bf-category"
            className={inputCls}
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {CONFIG.categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <span className="text-xs text-[var(--destructive)] min-h-4">{errors.category || ""}</span>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="bf-amount" className="text-xs font-semibold">Amount (USD)</label>
          <input
            id="bf-amount"
            className={`${inputCls} tabular`}
            placeholder="250.00"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
          />
          <span className="text-xs text-[var(--destructive)] min-h-4">{errors.amount || ""}</span>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="bf-due" className="text-xs font-semibold">Due Date</label>
          <input
            id="bf-due"
            type="date"
            className={inputCls}
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
          />
          <span className="text-xs text-[var(--destructive)] min-h-4">{errors.dueDate || ""}</span>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="bf-status" className="text-xs font-semibold">Status</label>
          <select
            id="bf-status"
            className={inputCls}
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="pending">Pending Payment</option>
            <option value="paid">Done (Paid)</option>
            <option value="overdue">Overdue</option>
          </select>
          <span className="text-xs text-[var(--destructive)] min-h-4">{errors.status || ""}</span>
        </div>

        <div className="sm:col-span-2 flex flex-col gap-1">
          <label htmlFor="bf-notes" className="text-xs font-semibold">Notes (optional)</label>
          <input
            id="bf-notes"
            className={inputCls}
            placeholder="Optional billing note"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </div>

        <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] text-[13px] font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-60 text-[var(--primary-foreground)] text-[13px] font-semibold"
          >
            {saving ? "Saving..." : existingBill ? "Save Changes" : "Create Bill"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
