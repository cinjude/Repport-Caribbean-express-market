// UserFormModal.jsx — the manager creates a new staff account.
import { useEffect, useState } from "react";
import Modal from "../ui/Modal";
import { createUser } from "../../services/usersApi";
import { fieldError } from "../../utils/errors";
import { ROLE_LABELS, ROLES } from "../../utils/roles";

const EMPTY = { name: "", username: "", role: ROLES.CASHIER, password: "" };

export default function UserFormModal({ show, onClose, onCreated }) {
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (show) {
      setForm(EMPTY);
      setError(null);
    }
  }, [show]);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const user = await createUser({ ...form, username: form.username.trim().toLowerCase() });
      onCreated(user);
      onClose();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  const invalid = (field) => (fieldError(error, field) ? "is-invalid" : "");

  return (
    <Modal
      show={show}
      title="Add user"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-light" onClick={onClose}>Cancel</button>
          <button type="submit" form="user-form" className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Create account"}</button>
        </>
      }
    >
      <form id="user-form" onSubmit={save} className="d-flex flex-column gap-3">
        <div>
          <label className="form-label fw-semibold" htmlFor="user-name">Full name</label>
          <input id="user-name" className={`form-control ${invalid("name")}`} maxLength={100} value={form.name} onChange={set("name")} autoFocus />
          <div className="invalid-feedback">{fieldError(error, "name")}</div>
        </div>
        <div>
          <label className="form-label fw-semibold" htmlFor="user-username">Username</label>
          <input id="user-username" className={`form-control ${invalid("username")}`} maxLength={50} value={form.username} onChange={set("username")} placeholder="e.g. rose" />
          <div className="form-text">Lowercase letters, numbers, dot, dash or underscore. Used to sign in.</div>
          <div className="invalid-feedback">{fieldError(error, "username")}</div>
        </div>
        <div>
          <label className="form-label fw-semibold" htmlFor="user-role">Role</label>
          <select id="user-role" className={`form-select ${invalid("role")}`} value={form.role} onChange={set("role")}>
            {Object.values(ROLES).map((role) => (
              <option key={role} value={role}>{ROLE_LABELS[role]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="form-label fw-semibold" htmlFor="user-pin">Password or PIN</label>
          <input id="user-pin" type="password" autoComplete="new-password" className={`form-control ${invalid("password")}`} maxLength={128} value={form.password} onChange={set("password")} />
          <div className="form-text">At least 4 characters. Give it to the person privately.</div>
          <div className="invalid-feedback">{fieldError(error, "password")}</div>
        </div>
        {error && !error.field && <div className="alert alert-danger mb-0">{error.message}</div>}
      </form>
    </Modal>
  );
}
