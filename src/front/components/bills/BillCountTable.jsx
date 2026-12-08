// BillCountTable.jsx — the bill count ($100 × 7 = $700.00 ...).
// Used by BOTH the cashier's register report and the transfer cash count.
//
// quantities: { 100: "7", 50: "1", ... }  (text, exactly what the inputs hold)
// onChange(denomination, text)   → the parent keeps the state
// onBlurLine(denomination)       → optional: save when leaving an input
//
// Each line is a Bootstrap row: [ $100 Hundreds ] [ × 7 ] [ $700.00 ]
// On a phone the bill name is hidden ("d-none d-sm-inline") to save space.
import { BILLS, BILL_NAMES } from "../../utils/constants";
import { billsCount, billsTotalCents, formatCents, toInt } from "../../utils/money";

export default function BillCountTable({ title, quantities, onChange, onBlurLine, disabled, showNames = false, totalLabel = "Total cash" }) {
  return (
    <div className="card overflow-hidden">
      <div className="card-header bg-white d-flex justify-content-between align-items-center py-3">
        <div className="fw-bold">{title}</div>
        <span className="small text-secondary">{billsCount(quantities)} bills</span>
      </div>

      <ul className="list-group list-group-flush">
        {BILLS.map((denomination) => (
          <li key={denomination} className="list-group-item">
            <div className="row g-2 align-items-center">
              <div className="col-4 col-sm-5 d-flex align-items-center gap-3">
                <span className="badge bg-primary-subtle text-primary-emphasis border border-primary-subtle fs-6 px-3 py-2">${denomination}</span>
                {showNames && <span className="small text-secondary d-none d-sm-inline">{BILL_NAMES[denomination]}</span>}
              </div>
              <div className="col-4 col-sm-3 d-flex align-items-center gap-2">
                <span className="small text-secondary">×</span>
                <input
                  type="text"
                  inputMode="numeric"
                  className="form-control fw-semibold"
                  aria-label={`Number of $${denomination} bills`}
                  value={quantities[denomination] ?? ""}
                  disabled={disabled}
                  onChange={(e) => onChange(denomination, e.target.value.replace(/\D/g, "").slice(0, 6))}
                  onBlur={() => onBlurLine?.(denomination)}
                />
              </div>
              <div className="col-4 text-end fw-semibold">{formatCents(denomination * 100 * toInt(quantities[denomination]))}</div>
            </div>
          </li>
        ))}
        <li className="list-group-item bg-body-tertiary d-flex justify-content-between fw-bold fs-5 py-3">
          <span>{totalLabel}</span>
          <span>{formatCents(billsTotalCents(quantities))}</span>
        </li>
      </ul>
    </div>
  );
}
