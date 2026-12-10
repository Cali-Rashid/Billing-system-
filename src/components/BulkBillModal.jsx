import React, { useMemo, useState } from "react";
import { CONFIG } from "../shared/config.js";
import { Modal } from "./Modal.jsx";

export function BulkBillModal({ students, onSubmit, onClose }) {
  const defaultDue = new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10);
  const programs = useMemo(
    () => Array.from(new Set(students.map((s) => s.program).filter(Boolean))).sort(),
    [students]
  );

  const [form, setForm] = useState({
    program: "__ALL__",
    title: "",
    category: CONFIG.categories[0],
    amount: "",
    dueDate: defaultDue,
    notes: ""
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const targetCount = useMemo(() => {
    if (form.program === "__ALL__") return students.length;
    return students.filter((s) => s.program === form.program).length;
  }, [students, form.program]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    const res = await onSubmit(form);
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
    <Modal title="Bulk Assign Fee by Program" onClose={onClose}>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5" noValidate>
        <div className="sm:col-span-2 flex flex-col gap-1">
          <label htmlFor="bb-program" className="text-xs font-semibold">Target Program / Group</label>
          <select
            id="bb-program"
            className={inputCls}
            value={form.program}
            onChange={(e) => setForm({ ...form, program: e.target.value })}
          >
            <option value="__ALL__">All Students ({students.length})</option>
            {programs.map((p) => (
              <option key={p} value={p}>
                {p} ({students.filter((s) => s.program === p).length})
              </option>
            ))}
          </select>
          <span className="text-xs text-[var(--muted-foreground)]">
            Will generate <strong className="text-[var(--highlight)]">{targetCount}</strong> individual{" "}
            {targetCount === 1 ? "bill" : "bills"} marked Pending Payment.
          </span>
          <span className="text-xs text-[var(--destructive)] min-h-4">{errors.program || ""}</span>
        </div>

        <div className="sm:col-span-2 flex flex-col gap-1">
          <label htmlFor="bb-title" className="text-xs font-semibold">Fee Title / Description</label>
          <input
            id="bb-title"
            className={inputCls}
            placeholder="e.g. Spring Semester Registration Fee"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <span className="text-xs text-[var(--destructive)] min-h-4">{errors.title || ""}</span>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="bb-category" className="text-xs font-semibold">Category</label>
          <select
            id="bb-category"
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
          <label htmlFor="bb-amount" className="text-xs font-semibold">Amount per Student (USD)</label>
          <input
            id="bb-amount"
            className={`${inputCls} tabular`}
            placeholder="150.00"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
          />
          <span className="text-xs text-[var(--destructive)] min-h-4">{errors.amount || ""}</span>
        </div>

        <div className="sm:col-span-2 flex flex-col gap-1">
          <label htmlFor="bb-due" className="text-xs font-semibold">Due Date</label>
          <input
            id="bb-due"
            type="date"
            className={inputCls}
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
          />
          <span className="text-xs text-[var(--destructive)] min-h-4">{errors.dueDate || ""}</span>
        </div>

        <div className="sm:col-span-2 flex flex-col gap-1">
          <label htmlFor="bb-notes" className="text-xs font-semibold">Notes (optional)</label>
          <input
            id="bb-notes"
            className={inputCls}
            placeholder="Batch fee note"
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
            disabled={saving || targetCount === 0}
            className="px-3.5 py-2 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-60 text-[var(--primary-foreground)] text-[13px] font-semibold"
          >
            {saving ? "Assigning..." : `Assign to ${targetCount} Students`}
          </button>
        </div>
      </form>
    </Modal>
  );
}
