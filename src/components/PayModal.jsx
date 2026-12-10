import React, { useState } from "react";
import { CONFIG } from "../shared/config.js";
import { SERVICE } from "../shared/service.js";
import { formatMoney } from "../shared/utils.js";
import { Modal } from "./Modal.jsx";

export function PayModal({ bill, student, role, onConfirm, onClose }) {
  const paidCents = SERVICE.getPaidCents(bill);
  const remainingCents = SERVICE.getRemainingCents(bill);
  const isStudent = role === "student";

  const [amount, setAmount] = useState(() => (remainingCents / 100).toFixed(2));
  const [method, setMethod] = useState(isStudent ? "Student Portal" : CONFIG.paymentMethods[0]);
  const [reference, setReference] = useState(() => "TXN-" + Math.floor(10000 + Math.random() * 90000));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    const res = await onConfirm({
      billId: bill.id,
      amount,
      method,
      reference,
      submitForApproval: isStudent
    });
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
    <Modal
      title={isStudent ? `Submit Payment · ${bill.billNumber}` : `Record Payment · ${bill.billNumber}`}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5" noValidate>
        <div className="sm:col-span-2 rounded-lg bg-[var(--muted)] p-3 flex flex-col gap-1">
          <div className="font-bold text-[var(--foreground)]">{bill.title}</div>
          <div className="text-xs text-[var(--muted-foreground)] flex flex-wrap gap-x-3 gap-y-1">
            <span>{student?.name || "Student"}</span>
            <span>Total: <strong className="tabular">{formatMoney(bill.amountCents)}</strong></span>
            {paidCents > 0 && (
              <span>Paid: <strong className="tabular text-[var(--success)]">{formatMoney(paidCents)}</strong></span>
            )}
            <span>
              Remaining:{" "}
              <strong className="text-[var(--highlight)] tabular">{formatMoney(remainingCents)}</strong>
            </span>
          </div>
          {isStudent && (
            <div className="text-[11px] text-[var(--muted-foreground)] mt-1">
              Submitted references go to the Bursar approval queue before marking the bill Paid.
            </div>
          )}
        </div>

        <div className="sm:col-span-2 flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="pf-amount" className="text-xs font-semibold">Payment Amount (USD)</label>
            <div className="flex items-center gap-1.5">
              {remainingCents >= 200 && (
                <button
                  type="button"
                  onClick={() => setAmount((Math.round(remainingCents / 2) / 100).toFixed(2))}
                  className="text-[11px] px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] font-semibold"
                >
                  50% Installment
                </button>
              )}
              <button
                type="button"
                onClick={() => setAmount((remainingCents / 100).toFixed(2))}
                className="text-[11px] px-2 py-0.5 rounded border border-[var(--highlight-border)] bg-[var(--highlight-bg)] text-[var(--highlight)] font-semibold"
              >
                Full Balance
              </button>
            </div>
          </div>
          <input
            id="pf-amount"
            className={`${inputCls} tabular`}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <span className="text-xs text-[var(--destructive)] min-h-4">{errors.amount || ""}</span>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="pf-method" className="text-xs font-semibold">Payment Method</label>
          <select id="pf-method" className={inputCls} value={method} onChange={(e) => setMethod(e.target.value)}>
            {CONFIG.paymentMethods.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          <span className="text-xs text-[var(--destructive)] min-h-4">{errors.method || ""}</span>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="pf-ref" className="text-xs font-semibold">Reference / Receipt #</label>
          <input
            id="pf-ref"
            className={`${inputCls} font-mono`}
            value={reference}
            onChange={(e) => setReference(e.target.value)}
          />
          <span className="text-xs text-[var(--destructive)] min-h-4">{errors.reference || ""}</span>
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
            className="px-3.5 py-2 rounded-lg bg-[var(--highlight)] hover:brightness-95 disabled:opacity-60 text-white text-[13px] font-semibold"
          >
            {saving
              ? "Processing..."
              : isStudent
              ? "Submit for Verification"
              : "Confirm Payment"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
