import React, { useState } from "react";
import { Modal } from "./Modal.jsx";

export function StudentModal({ onSubmit, onClose }) {
  const [form, setForm] = useState({ studentCode: "", name: "", email: "", program: "" });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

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
    <Modal title="Add Student" onClose={onClose}>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5" noValidate>
        <div className="flex flex-col gap-1">
          <label htmlFor="sf-code" className="text-xs font-semibold">Student ID</label>
          <input
            id="sf-code"
            className={`${inputCls} font-mono`}
            placeholder="STU-2026-06"
            value={form.studentCode}
            onChange={(e) => setForm({ ...form, studentCode: e.target.value })}
          />
          <span className="text-xs text-[var(--destructive)] min-h-4">{errors.studentCode || ""}</span>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="sf-name" className="text-xs font-semibold">Full Name</label>
          <input
            id="sf-name"
            className={inputCls}
            placeholder="Hodan Ismail"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <span className="text-xs text-[var(--destructive)] min-h-4">{errors.name || ""}</span>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="sf-email" className="text-xs font-semibold">Email</label>
          <input
            id="sf-email"
            type="email"
            className={inputCls}
            placeholder="hodan@hargaisa.edu"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <span className="text-xs text-[var(--destructive)] min-h-4">{errors.email || ""}</span>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="sf-prog" className="text-xs font-semibold">Program / Grade</label>
          <input
            id="sf-prog"
            className={inputCls}
            placeholder="B.Sc. Data Science"
            value={form.program}
            onChange={(e) => setForm({ ...form, program: e.target.value })}
          />
          <span className="text-xs text-[var(--destructive)] min-h-4">{errors.program || ""}</span>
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
            className="px-3.5 py-2 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-60 text-[var(--primary-foreground)] text-[13px] font-semibold"
          >
            {saving ? "Adding..." : "Add Student"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
