// EntryModal.jsx — type the totals received today for ONE company.
// It REPLACES the amount (it doesn't add to it): type the full day's total.
import { useEffect, useState } from "react";
import Modal from "../ui/Modal";
import MoneyInput from "../ui/MoneyInput";
import { updateEntry } from "../../services/transferApi";
import { fieldError } from "../../utils/errors";

export default function EntryModal({ show, dayId, entry, onClose, onSaved }) {
  const [cash, setCash] = useState("");
  const [card, setCard] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (show && entry) {
      setCash(entry.cash_amount);
      setCard(entry.card_amount);
      setError(null);
    }
  }, [show, entry]);

  if (!entry) return null;

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const data = { cash_amount: cash || "0" };
      if (entry.company.accepts_card) data.card_amount = card || "0";
      await updateEntry(dayId, entry.id, data);
      await onSaved();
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
      title={`${entry.company.name} — today's totals`}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-light" onClick={onClose}>Cancel</button>
          <button type="submit" form="entry-form" className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Save"}</button>
        </>
      }
    >
      <form id="entry-form" onSubmit={save}>
        <p className="small text-secondary">Type the full total for today from the {entry.company.name} system. It replaces the amount saved before.</p>
        <label className="form-label fw-semibold" htmlFor="entry-cash">Cash received</label>
        <MoneyInput id="entry-cash" value={cash} onChange={setCash} invalid={!!fieldError(error, "cash_amount")} autoFocus />
        <div className="invalid-feedback d-block mb-3">{fieldError(error, "cash_amount")}</div>

        {entry.company.accepts_card && (
          <>
            <label className="form-label fw-semibold" htmlFor="entry-card">Card (not in the drawer)</label>
            <MoneyInput id="entry-card" value={card} onChange={setCard} invalid={!!fieldError(error, "card_amount")} />
            <div className="invalid-feedback d-block">{fieldError(error, "card_amount")}</div>
          </>
        )}
        {error && !error.field && <div className="alert alert-danger mt-3 mb-0">{error.message}</div>}
      </form>
    </Modal>
  );
}
