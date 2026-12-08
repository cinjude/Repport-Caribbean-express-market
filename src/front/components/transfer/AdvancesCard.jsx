// AdvancesCard.jsx — cash taken out by staff (Jude $57, Theo $10).
// An advance counts as money in the drawer (the paper sheet does the same).
import { useState } from "react";
import Avatar from "../ui/Avatar";
import MoneyInput from "../ui/MoneyInput";
import { addAdvance, deleteAdvance } from "../../services/transferApi";
import { fieldError } from "../../utils/errors";
import { formatMoney } from "../../utils/money";
import { initials } from "../../utils/text";

export default function AdvancesCard({ day, disabled, onChanged }) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function add(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await addAdvance(day.id, { person_name: name.trim(), amount });
      setName("");
      setAmount("");
      await onChanged();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  async function remove(advance) {
    if (!window.confirm(`Remove ${advance.person_name}'s advance of ${formatMoney(advance.amount)}?`)) return;
    setError(null);
    try {
      await deleteAdvance(advance.id);
      await onChanged();
    } catch (err) {
      setError(err);
    }
  }

  return (
    <div className="card h-100 p-3 p-md-4">
      <div className="fw-bold">Advances & vouchers</div>
      <div className="small text-secondary mb-2">Cash taken out by staff — counts as money in the drawer.</div>

      <ul className="list-group list-group-flush">
        {day.advances.map((a) => (
          <li key={a.id} className="list-group-item px-0 d-flex align-items-center gap-3">
            <Avatar size={28}>{initials(a.person_name)}</Avatar>
            <span className="flex-grow-1">{a.person_name}</span>
            <span className="fw-semibold">{formatMoney(a.amount)}</span>
            {!disabled && (
              <button type="button" className="btn btn-sm btn-link text-secondary" aria-label={`Remove ${a.person_name}`} onClick={() => remove(a)}>
                <i className="bi bi-x-lg" />
              </button>
            )}
          </li>
        ))}
      </ul>

      {!disabled && (
        <form onSubmit={add} className="border-top pt-3 mt-2">
          <label className="form-label small" htmlFor="advance-name">Name</label>
          <input
            id="advance-name"
            className={`form-control mb-2 ${fieldError(error, "person_name") ? "is-invalid" : ""}`}
            placeholder="Employee"
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <label className="form-label small" htmlFor="advance-amount">Amount</label>
          <div className="d-flex gap-2">
            <div className="flex-grow-1">
              <MoneyInput id="advance-amount" value={amount} onChange={setAmount} invalid={!!fieldError(error, "amount")} />
            </div>
            <button type="submit" className="btn btn-outline-primary" disabled={busy || !name.trim() || !amount}>Add</button>
          </div>
          {error && <div className="small text-danger mt-2">{error.message}</div>}
        </form>
      )}
    </div>
  );
}
