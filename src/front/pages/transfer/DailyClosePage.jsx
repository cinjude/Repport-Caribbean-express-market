// DailyClosePage.jsx — the money transfer dashboard for one day:
// totals, one card per company, reconciliation, notes, latest refunds.
import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import CompanyCard from "../../components/transfer/CompanyCard";
import EntryModal from "../../components/transfer/EntryModal";
import ReconciliationCard from "../../components/transfer/ReconciliationCard";
import RefundModal from "../../components/transfer/RefundModal";
import TodaysRefundsCard from "../../components/transfer/TodaysRefundsCard";
import ShiftNotesPanel from "../../components/notes/ShiftNotesPanel";
import ConfirmModal from "../../components/ui/ConfirmModal";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import StatusBadge from "../../components/ui/StatusBadge";
import { closeDay } from "../../services/transferApi";
import { formatDay } from "../../utils/dates";
import { formatCents, formatMoney, toCents } from "../../utils/money";

export default function DailyClosePage() {
  const { day, reload, isOpen, isManager, basePath } = useOutletContext();
  const [editing, setEditing] = useState(null); // the entry in the "Add entry" popup
  const [refundModal, setRefundModal] = useState(null); // { companyId } when open
  const [confirmClose, setConfirmClose] = useState(false);

  const t = day.totals;
  const activeRefunds = day.refunds.filter((r) => !r.is_voided);
  const refundCount = (companyId) => activeRefunds.filter((r) => r.company?.id === companyId).length;
  const activeCompanies = day.entries.filter(
    (e) => toCents(e.cash_amount) > 0 || toCents(e.card_amount) > 0 || toCents(e.refunds_total) > 0
  ).length;
  const difference = toCents(t.difference);

  return (
    <>
      <PageHeader
        eyebrow={formatDay(day.business_date)}
        badge={<StatusBadge status={day.status} />}
        title="Daily Close"
        actions={
          isOpen && (
            <>
              <button type="button" className="btn btn-outline-refund" onClick={() => setRefundModal({})}>Record refund</button>
              <button type="button" className="btn btn-primary" onClick={() => setConfirmClose(true)}>Close day</button>
            </>
          )
        }
      />

      {/* 2 cards per row on a phone (col-6), 4 on a big screen (col-xl-3) */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-xl-3">
          <StatCard
            label="Cash received"
            value={formatMoney(t.gross_cash)}
            hint={toCents(t.card_subtracted) > 0 ? `Report totals · ${formatMoney(t.card_subtracted)} card subtracted` : "All companies, before refunds"}
          />
        </div>
        <div className="col-6 col-xl-3">
          <StatCard label="Refunds paid out" value={`-${formatMoney(t.refunds_total)}`} hint={`${activeRefunds.length} refunds today`} variant="refund" />
        </div>
        <div className="col-6 col-xl-3">
          <StatCard label="Expected in drawer" value={formatMoney(t.expected_cash)} hint="Grand total · card sales excluded" variant="primary" />
        </div>
        <div className="col-6 col-xl-3">
          <StatCard
            label="Over / short"
            value={formatCents(difference)}
            hint={`Counted ${formatMoney(t.counted_cash)}`}
            variant={difference < 0 ? "danger" : difference > 0 ? "warning" : "success"}
          />
        </div>
      </div>

      <div className="row g-4">
        <div className="col-xl-8">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h5 fw-bold mb-0">Transfer companies</h2>
            <span className="small text-secondary">{activeCompanies} of {day.entries.length} active today</span>
          </div>
          <div className="row g-3">
            {day.entries.map((entry) => (
              <div key={entry.id} className="col-md-6">
                <CompanyCard
                  entry={entry}
                  refundCount={refundCount(entry.company.id)}
                  disabled={!isOpen}
                  onEdit={() => setEditing(entry)}
                  onRefund={() => setRefundModal({ companyId: entry.company.id })}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="col-xl-4 d-flex flex-column gap-4">
          <ReconciliationCard day={day} countLink={`${basePath}/count`} />
          {!isManager && <ShiftNotesPanel subtitle="Notes from the manager about this day." />}
          <TodaysRefundsCard day={day} refundsLink={`${basePath}/refunds`} />
        </div>
      </div>

      <EntryModal show={Boolean(editing)} dayId={day.id} entry={editing} onClose={() => setEditing(null)} onSaved={reload} />

      <RefundModal
        show={Boolean(refundModal)}
        day={day}
        defaultCompanyId={refundModal?.companyId}
        onClose={() => setRefundModal(null)}
        onSaved={reload}
      />

      <ConfirmModal
        show={confirmClose}
        title="Close today's money transfer?"
        confirmText="Close day"
        onConfirm={async () => {
          await closeDay(day.id);
          await reload();
        }}
        onClose={() => setConfirmClose(false)}
      >
        <p>After closing, nothing can change unless a manager reopens the day.</p>
        <div className="d-flex justify-content-between"><span>Expected</span><strong>{formatMoney(t.expected_cash)}</strong></div>
        <div className="d-flex justify-content-between"><span>Counted</span><strong>{formatMoney(t.counted_cash)}</strong></div>
        <div className="d-flex justify-content-between"><span>Difference</span><strong>{formatCents(difference)}</strong></div>
        {difference !== 0 && !day.note && (
          <div className="alert alert-warning mt-3 mb-0 small">
            The drawer isn't balanced: a note is required. Add it on the <Link to={`${basePath}/count`}>Cash count</Link> screen.
          </div>
        )}
      </ConfirmModal>
    </>
  );
}
