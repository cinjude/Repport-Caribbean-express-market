// ConfirmModal.jsx — "Are you sure?" before an important action.
// onConfirm can be async: the button shows "Working…" and errors appear inside.
import { useEffect, useState } from "react";
import Modal from "./Modal";

export default function ConfirmModal({ show, title, children, confirmText = "Confirm", variant = "primary", onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (show) setError(null);
  }, [show]);

  async function confirm() {
    setBusy(true);
    setError(null);
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      show={show}
      title={title}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-light" onClick={onClose}>Cancel</button>
          <button type="button" className={`btn btn-${variant}`} onClick={confirm} disabled={busy}>
            {busy ? "Working…" : confirmText}
          </button>
        </>
      }
    >
      {children}
      {error && <div className="alert alert-danger mt-3 mb-0">{error.message}</div>}
    </Modal>
  );
}
