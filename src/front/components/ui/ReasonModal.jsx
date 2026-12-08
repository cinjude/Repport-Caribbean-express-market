// ReasonModal.jsx — ask for a reason before reopening or voiding.
// The reason is saved in the history, so it is required.
import { useEffect, useState } from "react";
import Modal from "./Modal";

export default function ReasonModal({ show, title, label, help, confirmText = "Confirm", variant = "primary", onConfirm, onClose }) {
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (show) {
      setReason("");
      setError(null);
    }
  }, [show]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onConfirm(reason.trim());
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
          <button type="submit" form="reason-form" className={`btn btn-${variant}`} disabled={busy || !reason.trim()}>
            {busy ? "Saving…" : confirmText}
          </button>
        </>
      }
    >
      <form id="reason-form" onSubmit={submit}>
        <label className="form-label" htmlFor="reason-input">{label}</label>
        <textarea
          id="reason-input"
          className={`form-control ${error ? "is-invalid" : ""}`}
          rows={3}
          maxLength={255}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          autoFocus
        />
        {help && <div className="form-text">{help}</div>}
        {error && <div className="invalid-feedback d-block">{error.message}</div>}
      </form>
    </Modal>
  );
}
