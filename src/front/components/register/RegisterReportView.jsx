// RegisterReportView.jsx — the whole register report screen.
// Used by the cashier (today's report) AND the manager (any report).
//
// How saving works:
//   - What the cashier types is kept in local state → totals update as she types.
//   - When she LEAVES an input (onBlur), only that value is sent to the API.
//   - The API answers with the saved report → we keep it with onReportChange().
//   The server is the source of truth: it re-checks every number.
import { useEffect, useState } from "react";
import BillCountTable from "../bills/BillCountTable";
import MoneyInput from "../ui/MoneyInput";
import PageHeader from "../ui/PageHeader";
import StatusBadge from "../ui/StatusBadge";
import PrintableRegisterReport from "./PrintableRegisterReport";
import ResultCard from "./ResultCard";
import { updateReport, updateReportBills } from "../../services/registerApi";
import { formatDay } from "../../utils/dates";
import { fieldError } from "../../utils/errors";
import { billsFromServer, billsTotalCents, formatCents, toCents, toInt } from "../../utils/money";

export default function RegisterReportView({ report, onReportChange, canEdit, actions, aside }) {
  const [sales, setSales] = useState(report.total_sales);
  const [card, setCard] = useState(report.card_total);
  const [registerNumber, setRegisterNumber] = useState(report.register_number ?? "");
  const [quantities, setQuantities] = useState(() => billsFromServer(report.bills));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // Another report opened → start again from its saved values.
  useEffect(() => {
    setSales(report.total_sales);
    setCard(report.card_total);
    setRegisterNumber(report.register_number ?? "");
    setQuantities(billsFromServer(report.bills));
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [report.id]);

  async function save(apiCall) {
    setSaving(true);
    setError(null);
    try {
      onReportChange(await apiCall());
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  }

  // ---- save only what changed, when the input is left ----
  const saveSales = () => toCents(sales) !== toCents(report.total_sales) && save(() => updateReport(report.id, { total_sales: sales || "0" }));
  const saveCard = () => toCents(card) !== toCents(report.card_total) && save(() => updateReport(report.id, { card_total: card || "0" }));
  const saveRegister = () => registerNumber !== (report.register_number ?? "") && save(() => updateReport(report.id, { register_number: registerNumber }));

  function saveBillLine(denomination) {
    const typed = toInt(quantities[denomination]);
    const saved = report.bills.find((b) => b.denomination === denomination)?.quantity ?? 0;
    if (typed !== saved) save(() => updateReportBills(report.id, [{ denomination, quantity: typed }]));
  }

  // ---- live totals, from what is typed (in cents) ----
  const salesCents = toCents(sales);
  const cardCents = toCents(card);
  const expectedCents = salesCents - cardCents;
  const countedCents = billsTotalCents(quantities);

  return (
    <>
      <PageHeader
        eyebrow={formatDay(report.report_date)}
        badge={<StatusBadge status={report.status} />}
        title="Register Report"
        subtitle="Rapport de caisse — enter the totals from the POS, then count your cash."
        actions={actions}
      />

      {error && !["total_sales", "card_total"].includes(error.field) && (
        <div className="alert alert-danger d-print-none">{error.message}</div>
      )}

      <div className="row g-4">
        <div className="col-lg-8 d-flex flex-column gap-4">
          {/* Step 1 — POS totals */}
          <div className="card p-3 p-md-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div className="d-flex align-items-center gap-2">
                <span className="badge rounded-pill text-bg-primary">1</span>
                <span className="fw-bold">Sales from the POS</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <label htmlFor="register-number" className="small text-secondary">Register #</label>
                <input
                  id="register-number"
                  className="form-control form-control-sm"
                  style={{ width: 70 }}
                  maxLength={10}
                  value={registerNumber}
                  disabled={!canEdit}
                  onChange={(e) => setRegisterNumber(e.target.value)}
                  onBlur={saveRegister}
                />
              </div>
            </div>

            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold mb-0" htmlFor="total-sales">Total sales (POS)</label>
                <div className="small text-secondary mb-2">Type the total from the POS end-of-day report</div>
                <MoneyInput id="total-sales" large value={sales} onChange={setSales} onBlur={saveSales} disabled={!canEdit} invalid={!!fieldError(error, "total_sales")} />
                <div className="invalid-feedback d-block">{fieldError(error, "total_sales")}</div>
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold mb-0" htmlFor="card-total">Credit / Debit / EBT</label>
                <div className="small text-secondary mb-2">Type the card + EBT total from the POS</div>
                <MoneyInput id="card-total" large value={card} onChange={setCard} onBlur={saveCard} disabled={!canEdit} invalid={!!fieldError(error, "card_total")} />
                <div className="invalid-feedback d-block">{fieldError(error, "card_total")}</div>
              </div>
              <div className="col-md-6">
                <div className="fw-semibold">Cash expected</div>
                <div className="small text-secondary mb-2">Calculated for you — no typing</div>
                <div className="bg-primary-subtle text-primary-emphasis rounded-3 p-3 fs-3 fw-bold">
                  <i className="bi bi-lock me-2" />
                  {formatCents(expectedCents)}
                </div>
              </div>
            </div>
            <div className="small text-secondary mt-3">Cash expected = total sales − credit/debit/EBT.</div>
          </div>

          {/* Step 2 — bill count */}
          <BillCountTable
            title={
              <span className="d-flex align-items-center gap-2">
                <span className="badge rounded-pill text-bg-primary">2</span> Count your cash
              </span>
            }
            quantities={quantities}
            onChange={(d, value) => setQuantities((q) => ({ ...q, [d]: value }))}
            onBlurLine={saveBillLine}
            disabled={!canEdit}
          />

          <div className="small text-secondary d-print-none">
            {saving ? "Saving…" : canEdit ? "Changes are saved when you leave a box." : "This report can't be changed anymore."}
          </div>
        </div>

        <div className="col-lg-4 d-flex flex-column gap-4">
          <ResultCard salesCents={salesCents} cardCents={cardCents} expectedCents={expectedCents} countedCents={countedCents} />

          <div className="card p-3 p-md-4">
            <div className="d-flex justify-content-between align-items-start mb-3 d-print-none">
              <div>
                <div className="fw-bold">Printable report</div>
                <div className="small text-secondary">This is exactly what prints.</div>
              </div>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>Print</button>
            </div>
            <PrintableRegisterReport report={report} />
          </div>

          {aside}
        </div>
      </div>
    </>
  );
}
