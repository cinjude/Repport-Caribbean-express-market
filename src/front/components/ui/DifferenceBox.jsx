// DifferenceBox.jsx — the big green / red / yellow box, made with Bootstrap "alert".
import { formatCents, formatSigned } from "../../utils/money";

export default function DifferenceBox({ cents }) {
  if (cents === 0) {
    return (
      <div className="alert alert-success mb-0">
        <div className="small fw-bold text-uppercase">Balanced — cash matches</div>
        <div className="fs-2 fw-bold">{formatCents(0)}</div>
      </div>
    );
  }
  const short = cents < 0;
  return (
    <div className={`alert mb-0 ${short ? "alert-danger" : "alert-warning"}`}>
      <div className="small fw-bold text-uppercase">{short ? "Drawer is short" : "Drawer is over"}</div>
      <div className="fs-2 fw-bold">{short ? formatCents(cents) : formatSigned(cents)}</div>
      <div className="small">{short ? "Less cash than expected." : "More cash than expected."} Recount or add a note.</div>
    </div>
  );
}
