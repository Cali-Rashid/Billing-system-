import React, { useState } from "react";
import { Modal } from "./Modal.jsx";

export function ConfirmModal({ title, message, confirmLabel, onConfirm, onClose }) {
  const [saving, setSaving] = useState(false);

  const handleConfirm = async () => {
    setSaving(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose}>
      <p className="m-0 text-sm text-[var(--foreground)]">{message}</p>
      <div className="flex justify-end gap-2 mt-4">
        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          className="px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)] disabled:opacity-50 text-[13px] font-semibold"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={handleConfirm}
          className="px-3.5 py-2 rounded-lg bg-[var(--destructive)] hover:brightness-95 disabled:opacity-60 text-white text-[13px] font-semibold"
        >
          {saving ? "Working..." : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
