// RefundsPage.jsx — every refund paid from the drawer on this day.
//   - Agent: records refunds.
//   - Manager: also edits and voids them (voided = kept in history, not counted).
import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import RefundModal from "../../components/transfer/RefundModal";
import Avatar from "../../components/ui/Avatar";
import PageHeader from "../../components/ui/PageHeader";
import Pill from "../../components/ui/Pill";
import StatCard from "../../components/ui/StatCard";
import ReasonModal from "../../components/ui/ReasonModal";
import { voidRefund } from "../../services/transferApi";
import { formatDay, formatTime } from "../../utils/dates";
import { formatCents, formatMoney, toCents } from "../../utils/money";
import { initials } from "../../utils/text";

export default function RefundsPage() {
  const { day, reload, isOpen, isManager } = useOutletContext();
  const [search, setSearch] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [showVoided, setShowVoided] = useState(false);
  const [recording, setRecording] = useState(false);
  const [editing, setEditing] = useState(null);
  const [voiding, setVoiding] = useState(null);

  const active = day.refunds.filter((r) => !r.is_voided);
  const totalCents = active.reduce((sum, r) => sum + toCents(r.amount), 0);

  // One card per company that had refunds, then one card for all the others.
  const withRefunds = day.entries.filter((e) => toCents(e.refunds_total) > 0);
  const withoutRefunds = day.entries.filter((e) => toCents(e.refunds_total) === 0);

  // Search + company filter + voided toggle, all done in the browser.
  const visible = useMemo(() => {
    const text = search.trim().toLowerCase();
    return day.refunds.filter((r) => {
      if (!showVoided && r.is_voided) return false;
      if (companyId && String(r.company?.id) !== companyId) return false;
      if (!text) return true;
      return [r.reference, r.reason, r.note, r.company?.name].some((v) => v?.toLowerCase().includes(text));
    });
  }, [day.refunds, search, companyId, showVoided]);

  const canEdit = isManager && isOpen; // backend: edit only while the day is open
  const canVoid = isManager && day.status !== "reviewed"; // backend: void until reviewed

  return (
    <>
      <PageHeader
        eyebrow={formatDay(day.business_date)}
        title="Refunds"
        subtitle="Every refund paid from the drawer today, by company."
        actions={isOpen && <button type="button" className="btn btn-refund" onClick={() => setRecording(true)}>Record refund</button>}
      />

      {/* 2 cards per row on a phone (col-6), 4 on a big screen (col-xl-3) */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-xl-3">
          <StatCard label="Total refunded" value={`-${formatCents(totalCents)}`} hint={`${active.length} refunds`} variant="refund-solid" />
        </div>
        {withRefunds.map((e) => (
          <div key={e.id} className="col-6 col-xl-3">
            <StatCard
              label={e.company.name}
              value={`-${formatMoney(e.refunds_total)}`}
              hint={`${active.filter((r) => r.company?.id === e.company.id).length} refund(s)`}
              variant="refund"
            />
          </div>
        ))}
        {withoutRefunds.length > 0 && (
          <div className="col-12 col-sm-6 col-xl-3">
            <StatCard label={withoutRefunds.map((e) => e.company.name).join(" · ")} value="$0.00" hint="No refunds" />
          </div>
        )}
      </div>

      <div className="d-flex flex-wrap gap-2 mb-3">
        <div className="input-group flex-grow-1" style={{ minWidth: 220 }}>
          <span className="input-group-text bg-white"><i className="bi bi-search" /></span>
          <input className="form-control" placeholder="Search by reference # or reason" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search refunds" />
        </div>
        <select className="form-select w-auto" value={companyId} onChange={(e) => setCompanyId(e.target.value)} aria-label="Company">
          <option value="">All companies</option>
          {day.entries.map((e) => <option key={e.company.id} value={e.company.id}>{e.company.name}</option>)}
        </select>
        <div className="form-check form-switch align-self-center">
          <input id="show-voided" className="form-check-input" type="checkbox" checked={showVoided} onChange={(e) => setShowVoided(e.target.checked)} />
          <label className="form-check-label small" htmlFor="show-voided">Show voided</label>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="table-responsive">
          <table className="table align-middle mb-0 align-middle">
            <thead className="table-light">
              <tr>
                <th className="d-none d-md-table-cell">Time</th>
                <th>Company</th>
                <th className="d-none d-md-table-cell">Reference #</th>
                <th className="d-none d-sm-table-cell">Reason</th>
                <th className="d-none d-lg-table-cell">Recorded by</th>
                <th className="text-end">Amount</th>
                {isManager && <th className="text-end">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 && (
                <tr><td colSpan={7} className="text-center text-secondary py-4">No refunds to show.</td></tr>
              )}
              {visible.map((r) => (
                <tr key={r.id} className={r.is_voided ? "opacity-50" : ""}>
                  <td className="d-none d-md-table-cell">{formatTime(r.created_at)}</td>
                  <td>
                    <span className="d-flex align-items-center gap-2">
                      <Avatar size={28}>{initials(r.company?.name)}</Avatar>
                      {r.company?.name}
                    </span>
                  </td>
                  <td className="d-none d-md-table-cell">{r.reference || "—"}</td>
                  <td className="d-none d-sm-table-cell"><Pill>{r.reason}</Pill></td>
                  <td className="d-none d-lg-table-cell">{r.created_by?.name}</td>
                  <td className="text-end text-refund fw-semibold">
                    <span className={r.is_voided ? "text-decoration-line-through" : ""}>-{formatMoney(r.amount)}</span>
                    {r.is_voided && <div className="small text-secondary fw-normal">Voided: {r.void_reason}</div>}
                  </td>
                  {isManager && (
                    <td className="text-end text-nowrap">
                      {!r.is_voided && (
                        <>
                          {canEdit && <button type="button" className="btn btn-sm btn-light border me-2" onClick={() => setEditing(r)}>Edit</button>}
                          {canVoid && <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setVoiding(r)}>Void</button>}
                        </>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
            <tfoot>
              {/* One cell across the whole table, so it fits whatever columns are hidden */}
              <tr>
                <td colSpan={7}>
                  <div className="d-flex justify-content-between fw-bold">
                    <span>Total refunds today</span>
                    <span className="text-refund">-{formatCents(totalCents)}</span>
                  </div>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
      <p className="small text-secondary mt-3">
        Voiding a refund puts the amount back into the company's net cash and is kept in the history with who did it and when.
      </p>

      <RefundModal show={recording} day={day} onClose={() => setRecording(false)} onSaved={reload} />
      <RefundModal show={Boolean(editing)} day={day} refund={editing} onClose={() => setEditing(null)} onSaved={reload} />
      <ReasonModal
        show={Boolean(voiding)}
        title={`Void refund — ${voiding?.company?.name ?? ""} ${voiding ? formatMoney(voiding.amount) : ""}`}
        label="Why are you voiding this refund?"
        help="The refund stays in the history, but no longer counts in the totals."
        confirmText="Void refund"
        variant="danger"
        onConfirm={async (reason) => {
          await voidRefund(voiding.id, reason);
          await reload();
        }}
        onClose={() => setVoiding(null)}
      />
    </>
  );
}
