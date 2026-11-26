"use client";

import { useEffect, useId } from "react";

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Keep it",
  onConfirm,
  onCancel,
}) {
  const titleId = useId();
  const messageId = useId();

  useEffect(() => {
    if (!open) return undefined;

    function handleKey(event) {
      if (event.key === "Escape") onCancel();
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={messageId}>
      <div className="modal">
        <h3 id={titleId}>{title}</h3>
        <p id={messageId} className="muted">{message}</p>
        <div className="modal-actions">
          <button className="btn btn-outline btn-small" onClick={onCancel}>
            {cancelText}
          </button>
          <button className="btn btn-primary btn-small" onClick={onConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
