// RefundModal.jsx — record a new refund, or edit one (manager).
//
//   new:   <RefundModal day={day} defaultCompanyId={3} ... />
//   edit:  <RefundModal day={day} refund={refund} ... />
import { useEffect, useState } from "react";
import useApi from "../../hooks/useApi";
import Modal from "../ui/Modal";
import MoneyInput from "../ui/MoneyInput";
import { createRefund, getRefundReasons, updateRefund } from "../../services/transferApi";
import { fieldError } from "../../utils/errors";
import { formatMoney } from "../../utils/money";

export default function RefundModal({ show, day, refund, defaultCompanyId, onClose, onSaved }) {
  const isEdit = Boolean(refund);
  const { data: reasons } = useApi(getRefundReasons, []);

  const [companyId, setCompanyId] = useState("");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("Other");
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  // Fill the form each time it opens.
  useEffect(() => {
    if (!show) return;
    setError(null);
    setCompanyId(String(refund?.company?.id ?? defaultCompanyId ?? ""));
    setAmount(refund?.amount ?? "");
    setReason(refund?.reason ?? "Other");
    setReference(refund?.reference ?? "");
    setNote(refund?.note ?? "");
  }, [show, refund, defaultCompanyId]);

  const entry = day.entries.find((e) => String(e.company.id) === companyId);

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const data = { amount, reason, reference, note };
      if (isEdit) await updateRefund(refund.id, data);
      else await createRefund(day.id, { ...data, company_id: Number(companyId) });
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
      title={isEdit ? "Edit refund" : "Record refund"}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-light" onClick={onClose}>Cancel</button>
          <button type="submit" form="refund-form" className="btn btn-refund" disabled={busy || !companyId || !amount}>
            {busy ? "Saving…" : isEdit ? "Save changes" : "Record refund"}
          </button>
        </>
      }
    >
      <form id="refund-form" onSubmit={save} className="d-flex flex-column gap-3">
        <div>
          <label className="form-label fw-semibold" htmlFor="refund-company">Company</label>
          <select
            id="refund-company"
            className={`form-select ${fieldError(error, "company_id") ? "is-invalid" : ""}`}
            value={companyId}
            disabled={isEdit}
            onChange={(e) => setCompanyId(e.target.value)}
          >
            <option value="">Choose…</option>
            {day.entries.map((e) => (
              <option key={e.company.id} value={e.company.id}>{e.company.name}</option>
            ))}
          </select>
          <div className="invalid-feedback">{fieldError(error, "company_id")}</div>
          {entry && <div className="form-text">{entry.company.name} has {formatMoney(entry.net_cash)} net cash today.</div>}
        </div>

        <div>
          <label className="form-label fw-semibold" htmlFor="refund-amount">Amount</label>
          <MoneyInput id="refund-amount" value={amount} onChange={setAmount} invalid={!!fieldError(error, "amount")} />
          <div className="invalid-feedback d-block">{fieldError(error, "amount")}</div>
        </div>

        <div>
          <label className="form-label fw-semibold" htmlFor="refund-reason">Reason</label>
          <select
            id="refund-reason"
            className={`form-select ${fieldError(error, "reason") ? "is-invalid" : ""}`}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          >
            {(reasons ?? [reason]).map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <div className="invalid-feedback">{fieldError(error, "reason")}</div>
        </div>

        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label fw-semibold" htmlFor="refund-ref">Reference #</label>
            <input id="refund-ref" className="form-control" maxLength={100} value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Receipt or transfer #" />
          </div>
          <div className="col-md-6">
            <label className="form-label fw-semibold" htmlFor="refund-note">Note</label>
            <input id="refund-note" className="form-control" maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional" />
          </div>
        </div>

        {error && !error.field && <div className="alert alert-danger mb-0">{error.message}</div>}
      </form>
    </Modal>
  );
}
