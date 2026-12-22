// EndOfDayReportPage.jsx — the printable end-of-day report.
//   - Agent: closes the day from here.
//   - Manager: reviews (locks) or reopens it, and sees the full history.
import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import HistoryPanel from "../../components/history/HistoryPanel";
import ConfirmModal from "../../components/ui/ConfirmModal";
import BrandLogo from "../../components/ui/BrandLogo";
import DifferenceBadge from "../../components/ui/DifferenceBadge";
import ReasonModal from "../../components/ui/ReasonModal";
import { closeDay, getDayHistory, reopenDay, reviewDay } from "../../services/transferApi";
import { BILLS } from "../../utils/constants";
import { formatSlashDay } from "../../utils/dates";
import { formatCents, formatMoney, toCents } from "../../utils/money";

export default function EndOfDayReportPage() {
  const { day, reload, isOpen, isManager, basePath } = useOutletContext();
  const [modal, setModal] = useState(null); // "close" | "review" | "reopen"
  const [historyVersion, setHistoryVersion] = useState(0);
  const t = day.totals;
  const difference = toCents(t.difference);

  const afterAction = async () => {
    await reload();
    setHistoryVersion((v) => v + 1);
  };

  return (
    
    <>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4 d-print-none">
        <Link to={`${basePath}/count`} className="link-primary fw-semibold text-decoration-none">← Back to cash count</Link>
        <div className="d-grid d-sm-flex gap-2">
          <button type="button" className="btn btn-light border" onClick={() => window.print()}>Print / PDF</button>
          {isOpen && <button type="button" className="btn btn-primary" onClick={() => setModal("close")}>Close day</button>}
          {isManager && day.status === "closed" && (
            <>
              <button type="button" className="btn btn-outline-warning" onClick={() => setModal("reopen")}>Reopen</button>
              <button type="button" className="btn btn-primary" onClick={() => setModal("review")}>Review & lock day</button>
            </>
          )}
        </div>
      </div>

      <div className="card p-3 p-md-5 print-area">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 border-bottom border-dark pb-3 mb-4">
          <div className="d-flex align-items-center gap-3">
            <BrandLogo size={52} dark />
            <div>
              <div className="h4 fw-bold mb-0">Caribbean Express Market</div>
              <div className="text-secondary">End-of-day cash report</div>
            </div>
          </div>
          <div className="text-sm-end">
            <div className="h5 fw-bold mb-1">{formatSlashDay(day.business_date)}</div>
            <DifferenceBadge cents={difference} />
          </div>
        </div>

        <h3 className="h6 text-uppercase fw-bold text-primary mt-3 mb-3">Companies</h3>
        <div className="table-responsive">
          <table className="table align-middle">
            <thead className="table-light">
              <tr>
                <th>Company</th>
                <th className="text-end">Total received</th>
                <th className="text-end">Card in total</th>
                <th className="text-end">Refunds</th>
                <th className="text-end">Net cash</th>
                <th className="text-end">Card (not in drawer)</th>
              </tr>
            </thead>
            <tbody>
              {day.entries.map((e) => (
                <tr key={e.id}>
                  <td>{e.company.name}</td>
                  <td className="text-end">{formatMoney(e.cash_amount)}</td>

                  <td className="text-end text-refund">{toCents(e.card_subtracted) ? `-${formatMoney(e.card_subtracted)}` : "—"}</td>
                  <td className="text-end text-refund">{toCents(e.refunds_total) ? `-${formatMoney(e.refunds_total)}` : "—"}</td>
                  <td className="text-end fw-semibold">{formatMoney(e.net_cash)}</td>

                  <td className="text-end">{!e.company.card_in_total && toCents(e.card_amount) ? formatMoney(e.card_amount) : "—"}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="table-light fw-bold">
                <td>Grand total</td>
                <td className="text-end">{formatMoney(t.gross_cash)}</td>
                <td className="text-end text-refund">-{formatMoney(t.card_subtracted)}</td>
                <td className="text-end text-refund">-{formatMoney(t.refunds_total)}</td>
                <td className="text-end text-primary">{formatMoney(t.expected_cash)}</td>
                <td className="text-end">{formatCents(toCents(t.card_total) - toCents(t.card_subtracted))}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {toCents(t.card_subtracted) > 0 && (
          <p className="small text-secondary">
            Card in total: some companies (Ria) report one grand total that includes their card sales.
            Card money is not in the drawer, so it is subtracted from the net cash.
          </p>
        )}

        <div className="row g-4 mt-1">
          <div className="col-md-6">
            <h3 className="h6 text-uppercase fw-bold text-primary mt-3 mb-3">Cash count</h3>
            <table className="table align-middle">
              <thead className="table-light"><tr><th>Bill</th><th className="text-end">Qty</th><th className="text-end">Amount</th></tr></thead>
              <tbody>
                {BILLS.map((d) => {
                  const quantity = day.bills.find((b) => b.denomination === d)?.quantity ?? 0;
                  return (
                    <tr key={d}>
                      <td className="fw-semibold">${d}</td>
                      <td className="text-end">{quantity}</td>
                      <td className="text-end">{formatCents(d * 100 * quantity)}</td>
                    </tr>
                  );
                })}
                {toCents(day.coins) > 0 && (
                  <tr><td className="fw-semibold">Coins</td><td /><td className="text-end">{formatMoney(day.coins)}</td></tr>
                )}
              </tbody>
              <tfoot>
                <tr className="fw-bold"><td>Total bills</td><td /><td className="text-end">{formatMoney(t.bills_total)}</td></tr>
              </tfoot>
            </table>
          </div>

          <div className="col-md-6">
            <h3 className="h6 text-uppercase fw-bold text-primary mt-3 mb-3">Advances & reconciliation</h3>
            <table className="table align-middle">
              <tbody>
                {day.advances.length === 0 && <tr><td className="text-secondary">No advances</td><td /></tr>}
                {day.advances.map((a) => (
                  <tr key={a.id}><td>{a.person_name}</td><td className="text-end">{formatMoney(a.amount)}</td></tr>
                ))}
                <tr className="fw-bold"><td>Total advances</td><td className="text-end">{formatMoney(t.advances_total)}</td></tr>
              </tbody>
            </table>
            <div className="bg-body-tertiary rounded-3 p-3">
              <Line label="Bills + coins + advances" value={formatMoney(t.counted_cash)} strong />
              <Line label="Expected (grand total)" value={formatMoney(t.expected_cash)} strong />
              <div className="border-top my-2" />
              <div className="d-flex justify-content-between align-items-center">
                <span className="fw-bold">Difference</span>
                <span className={`fs-4 fw-bold ${difference < 0 ? "text-danger" : difference > 0 ? "text-warning-emphasis" : "text-success"}`}>
                  {formatCents(difference)}
                </span>
              </div>
              <Line label="Change fund kept (not counted)" value={formatMoney(day.change_fund)} />
            </div>
          </div>
        </div>

        {day.note && (
          <div className="mt-3">
            <h3 className="h6 text-uppercase fw-bold text-primary mt-3 mb-3">Note</h3>
            <p className="mb-0">{day.note}</p>
          </div>
        )}

        <div className="row g-4 mt-3">
          <div className="col-6"><div className="border-top border-secondary mt-5 pt-1 small text-secondary">Agent signature · {day.agent?.name}</div></div>
          <div className="col-6"><div className="border-top border-secondary mt-5 pt-1 small text-secondary">Manager signature</div></div>
        </div>
      </div>

      {isManager && (
        <div className="mt-4">
          <HistoryPanel load={() => getDayHistory(day.id)} version={historyVersion} title="Day history" />
        </div>
      )}

      <ConfirmModal
        show={modal === "close"}
        title="Close this day?"
        confirmText="Close day"
        onConfirm={async () => { await closeDay(day.id); await afterAction(); }}
        onClose={() => setModal(null)}
      >
        After closing, nothing can change unless a manager reopens the day.
        {difference !== 0 && !day.note && (
          <div className="alert alert-warning mt-3 mb-0 small">
            The drawer isn't balanced: add a note on the <Link to={`${basePath}/count`}>Cash count</Link> screen first.
          </div>
        )}
      </ConfirmModal>

      <ConfirmModal
        show={modal === "review"}
        title="Review and lock this day?"
        confirmText="Review & lock"
        onConfirm={async () => { await reviewDay(day.id); await afterAction(); }}
        onClose={() => setModal(null)}
      >
        A reviewed day is locked forever. Check the numbers and the history first.
      </ConfirmModal>

      <ReasonModal
        show={modal === "reopen"}
        title="Reopen this day"
        label="Why are you reopening the day?"
        help="The reason and the totals as they were closed are kept in the history."
        confirmText="Reopen day"
        variant="warning"
        onConfirm={async (reason) => { await reopenDay(day.id, reason); await afterAction(); }}
        onClose={() => setModal(null)}
      />
    </>
  );
}

function Line({ label, value, strong }) {
  return (
    <div className="d-flex justify-content-between py-1">
      <span className="text-secondary">{label}</span>
      <span className={strong ? "fw-semibold" : "text-secondary"}>{value}</span>
    </div>
  );
}
