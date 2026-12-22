// TodaysRefundsCard.jsx — the 3 latest refunds, with a link to all of them.
import { Link } from "react-router-dom";
import Avatar from "../ui/Avatar";
import { formatMoney } from "../../utils/money";

export default function TodaysRefundsCard({ day, refundsLink, onEdit }) {
  const active = day.refunds.filter((r) => !r.is_voided);
  const latest = [...active].reverse().slice(0, 3);

  return (
    <div className="card p-3 p-md-4">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <div className="fw-bold">Today's refunds</div>
        <Link to={refundsLink} className="small">View all</Link>
      </div>
      {latest.length === 0 && <p className="small text-secondary mb-0">No refunds today.</p>}
      <ul className="list-group list-group-flush">
        {latest.map((r) => (
          <li key={r.id} className={`list-group-item px-0 d-flex align-items-center gap-3 ${onEdit ? "list-group-item-action" : ""}`}
            role={onEdit ? "button" : undefined}
            onClick={onEdit ? () => onEdit(r) : undefined}
          >
            <Avatar size={32} color="refund"><i className="bi bi-arrow-counterclockwise" /></Avatar>
            <div className="flex-grow-1">
              <div className="fw-semibold">{r.company?.name}</div>
              <div className="small text-secondary">{r.reason} · Ref {r.reference || "—"}</div>
            </div>
            <span className="text-refund fw-semibold text-nowrap">-{formatMoney(r.amount)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
