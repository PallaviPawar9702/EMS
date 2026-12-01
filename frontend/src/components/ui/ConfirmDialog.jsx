import { useId } from "react";
import { createPortal } from "react-dom";

const ConfirmDialog = ({
  title,
  message,
  confirmLabel = "Confirm",
  tone = "primary",
  busy = false,
  onCancel,
  onConfirm,
}) => {
  const id = useId();
  return createPortal(
    <div className="dialog-backdrop">
      <section
        className="confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-message`}
      >
        <h2 id={`${id}-title`}>{title}</h2>
        <p id={`${id}-message`}>{message}</p>
        <div className="confirm-dialog-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button type="button" className={`btn btn-${tone}`} onClick={onConfirm} disabled={busy}>
            {busy ? "Saving..." : confirmLabel}
          </button>
        </div>
      </section>
    </div>,
    document.body
  );
};

export default ConfirmDialog;
