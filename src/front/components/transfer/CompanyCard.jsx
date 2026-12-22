// CompanyCard.jsx — one company on the Daily Close (Girosol, Vigo, Ria...).
// A company with no activity today is shown lighter ("opacity-75").
import Avatar from "../ui/Avatar";
import { formatMoney, toCents } from "../../utils/money";
import { initials } from "../../utils/text";

export default function CompanyCard({ entry, refundCount, disabled, onEdit, onRefund }) {
  const cash = toCents(entry.cash_amount);
  const card = toCents(entry.card_amount);
  const refunds = toCents(entry.refunds_total);
  const active = cash > 0 || card > 0 || refunds > 0;

  return (
    <div className={`card h-100 p-3 ${active ? "" : "opacity-75"}`}>
      <div className="d-flex align-items-center gap-3 mb-3">
        <Avatar>{initials(entry.company.name)}</Avatar>
        <div>
          <div className="fw-semibold">{entry.company.name}</div>
          <div className="small text-secondary">{active ? "Active today" : "No activity today"}</div>
        </div>
      </div>

      <Row label={entry.company.card_in_total ? "Total (from the report)" : "Received"} value={formatMoney(entry.cash_amount)} />

      {entry.company.card_in_total ? (
        <Row label="Card sales · subtracted" value={<span className="text-refund">{card ? `-${formatMoney(entry.card_amount)}` : "$0.00"}</span>} />
      ) : (
        entry.company.accepts_card && <Row label="Card · not in drawer" value={formatMoney(entry.card_amount)} />
      )}
      <Row
        label={refundCount ? `Refunds (${refundCount})` : "Refunds"}
        value={<span className="text-refund">{refunds ? `-${formatMoney(entry.refunds_total)}` : "$0.00"}</span>}
      />
      <div className="d-flex justify-content-between align-items-center border-top mt-2 pt-2">
        <span className="fw-semibold">Net cash</span>
        <span className="fs-5 fw-bold">{formatMoney(entry.net_cash)}</span>
      </div>

      <div className="row g-2 mt-auto pt-3 d-print-none">
        <div className="col-6">
          <button type="button" className="btn btn-outline-secondary w-100" onClick={onEdit} disabled={disabled}>Add entry</button>
        </div>
        <div className="col-6">
          <button type="button" className="btn btn-outline-refund w-100" onClick={onRefund} disabled={disabled}>Refund</button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="d-flex justify-content-between small py-1">
      <span className="text-secondary">{label}</span>
      <span>{value}</span>
    </div>
  );
}
