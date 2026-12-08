// NewNoteForm.jsx — the manager writes a note to a cashier or an agent.
// The department is set by the backend from the person's role.
import { useState } from "react";
import useApi from "../../hooks/useApi";
import { createNote } from "../../services/notesApi";
import { listUsers } from "../../services/usersApi";
import { storeToday } from "../../utils/dates";
import { fieldError } from "../../utils/errors";
import { ROLES } from "../../utils/roles";

export default function NewNoteForm({ onSent }) {
  const { data: users } = useApi(() => listUsers({ active: 1 }), []);
  const staff = (users ?? []).filter((u) => u.role !== ROLES.MANAGER);

  const [recipientId, setRecipientId] = useState("");
  const [shiftDate, setShiftDate] = useState(storeToday());
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [sent, setSent] = useState(false);

  async function send(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setSent(false);
    try {
      const note = await createNote({ recipient_id: Number(recipientId), shift_date: shiftDate, text: text.trim() });
      setText("");
      setSent(true);
      onSent?.(note);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={send}>
      <div className="row g-3">
        <div className="col-md-7">
          <label className="form-label small fw-semibold" htmlFor="note-to">To</label>
          <select
            id="note-to"
            className={`form-select ${fieldError(error, "recipient_id") ? "is-invalid" : ""}`}
            value={recipientId}
            onChange={(e) => setRecipientId(e.target.value)}
            required
          >
            <option value="">Choose a person…</option>
            {staff.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} — {u.role === ROLES.CASHIER ? "Sales register" : "Money transfer"}
              </option>
            ))}
          </select>
          <div className="invalid-feedback">{fieldError(error, "recipient_id")}</div>
        </div>
        <div className="col-md-5">
          <label className="form-label small fw-semibold" htmlFor="note-date">Shift date</label>
          <input id="note-date" type="date" className="form-control" value={shiftDate} onChange={(e) => setShiftDate(e.target.value)} />
        </div>
        <div className="col-12">
          <label className="form-label small fw-semibold" htmlFor="note-text">Message</label>
          <textarea
            id="note-text"
            className={`form-control ${fieldError(error, "text") ? "is-invalid" : ""}`}
            rows={3}
            maxLength={2000}
            placeholder="What should they know about this day?"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="invalid-feedback">{fieldError(error, "text")}</div>
        </div>
      </div>
      {error && !error.field && <div className="alert alert-danger mt-3 mb-0">{error.message}</div>}
      <div className="d-flex justify-content-end align-items-center gap-3 mt-3">
        {sent && <span className="small text-success">Note sent.</span>}
        <button type="submit" className="btn btn-primary" disabled={busy || !recipientId || !text.trim()}>
          {busy ? "Sending…" : "Send note"}
        </button>
      </div>
    </form>
  );
}
