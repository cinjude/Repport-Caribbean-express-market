// PrintableRegisterReport.jsx — the paper version of the register report.
// It shows what is SAVED on the server (not what is being typed).
// The "print-area" class makes it the only thing on the page when printing.
import { BILLS } from "../../utils/constants";
import { formatSlashDay } from "../../utils/dates";
import { formatMoney, formatCents } from "../../utils/money";

export default function PrintableRegisterReport({ report }) {
  return (
    <div className="border rounded-3 p-3 small print-area">
      <div className="text-center">
        <div className="fw-bold">CARIBBEAN EXPRESS MARKET</div>
        <div>RAPPORT DE CAISSE</div>
      </div>
      <div className="d-flex justify-content-between mt-3">
        <span>Date: {formatSlashDay(report.report_date)}</span>
        <span>Register {report.register_number || "—"}</span>
      </div>
      <div className="mb-2">Cashier: {report.cashier?.name}</div>

      <div className="fw-bold border-top pt-2 mt-3">SALE</div>
      <Line label="Sale" value={formatMoney(report.total_sales)} />
      <Line label="Credit / Debit / EBT" value={formatMoney(report.card_total)} />
      <Line label="Cash" value={formatMoney(report.cash_expected)} />

      <div className="fw-bold border-top pt-2 mt-3">CASH</div>
      {BILLS.map((d) => {
        const quantity = report.bills.find((b) => b.denomination === d)?.quantity ?? 0;
        return (
          <div key={d} className="row g-0 py-1">
            <span className="col-3">{quantity}</span>
            <span className="col-4">× ${d}</span>
            <span className="col-5 text-end">{formatCents(d * 100 * quantity)}</span>
          </div>
        );
      })}
      <div className="border-top border-dark mt-1 pt-1">
        <Line label={<strong>TOTAL</strong>} value={<strong>{formatMoney(report.cash_counted)}</strong>} />
        <Line label="Difference" value={formatMoney(report.difference)} />
      </div>

      <div className="border-top border-secondary mt-5 pt-1 text-secondary text-end">Signature</div>
    </div>
  );
}

function Line({ label, value }) {
  return (
    <div className="d-flex justify-content-between py-1">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
