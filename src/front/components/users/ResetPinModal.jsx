// ResetPinModal.jsx — the manager sets a new PIN for someone who forgot it.
// The reset is recorded in that person's history (never the PIN itself).
import { useEffect, useState } from "react";
import Modal from "../ui/Modal";
import { updateUser } from "../../services/usersApi";

export default function ResetPinModal({ user, onClose }) {
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setPin("");
    setError(null);
  }, [user]);

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await updateUser(user.id, { password: pin });
      onClose();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      show={Boolean(user)}
      title={`Reset PIN — ${user?.name ?? ""}`}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-light" onClick={onClose}>Cancel</button>
          <button type="submit" form="pin-form" className="btn btn-primary" disabled={busy || pin.length < 4}>{busy ? "Saving…" : "Set new PIN"}</button>
        </>
      }
    >
      <form id="pin-form" onSubmit={save}>
        <label className="form-label fw-semibold" htmlFor="new-pin">New password or PIN</label>
        <input id="new-pin" type="password" autoComplete="new-password" className={`form-control ${error ? "is-invalid" : ""}`} maxLength={128} value={pin} onChange={(e) => setPin(e.target.value)} autoFocus />
        <div className="form-text">At least 4 characters. This reset is written in the account's history.</div>
        {error && <div className="invalid-feedback d-block">{error.message}</div>}
      </form>
    </Modal>
  );
}
