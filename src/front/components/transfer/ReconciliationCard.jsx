// ReconciliationCard.jsx — "Drawer reconciliation": expected vs counted.
import { Link } from "react-router-dom";
import DifferenceBadge from "../ui/DifferenceBadge";
import { formatCents, formatMoney, toCents } from "../../utils/money";

export default function ReconciliationCard({ day, countLink }) {
  const t = day.totals;
  const difference = toCents(t.difference);
  const names = day.advances.map((a) => a.person_name).join(", ");
  const differenceColor = difference < 0 ? "text-danger" : difference > 0 ? "text-warning-emphasis" : "text-success";

  return (
    <div className="card p-3 p-md-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div className="fw-bold">Drawer reconciliation</div>
        <DifferenceBadge cents={difference} />
      </div>
      <Row label="Expected (grand total)" value={formatMoney(t.expected_cash)} />
      <Row label="Bills counted" value={formatMoney(t.bills_total)} />
      {toCents(day.coins) > 0 && <Row label="Coins" value={formatMoney(day.coins)} />}
      <Row label={names ? `Advances (${names})` : "Advances"} value={formatMoney(t.advances_total)} />
      <Row label="Total counted" value={formatMoney(t.counted_cash)} />
      <div className="d-flex justify-content-between align-items-center border-top mt-2 pt-2">
        <span className="fw-semibold">Difference</span>
        <span className={`fs-5 fw-bold ${differenceColor}`}>{formatCents(difference)}</span>
      </div>
      <Link to={countLink} className="btn btn-outline-primary w-100 mt-3 d-print-none">Open cash count</Link>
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
