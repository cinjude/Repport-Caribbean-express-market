// CashCountPage.jsx — count every bill in the transfer drawer.
//
// The bills, coins, change fund and note are kept in LOCAL state while typing
// (totals update live). "Save count" sends them to the API.
// Advances are saved right away (they have their own add/remove buttons).
import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import BillCountTable from "../../components/bills/BillCountTable";
import AdvancesCard from "../../components/transfer/AdvancesCard";
import DifferenceBox from "../../components/ui/DifferenceBox";
import MoneyInput from "../../components/ui/MoneyInput";
import PageHeader from "../../components/ui/PageHeader";
import { updateDay, updateDayBills } from "../../services/transferApi";
import { formatDay } from "../../utils/dates";
import { fieldError } from "../../utils/errors";
import { billsFromServer, billsToServer, billsTotalCents, formatCents, formatMoney, toCents } from "../../utils/money";

export default function CashCountPage() {
  const { day, reload, isOpen, basePath } = useOutletContext();
  const navigate = useNavigate();

  const [quantities, setQuantities] = useState(() => billsFromServer(day.bills));
  const [coins, setCoins] = useState(day.coins);
  const [changeFund, setChangeFund] = useState(day.change_fund);
  const [note, setNote] = useState(day.note ?? "");
  const [dirty, setDirty] = useState(false); // typed but not saved yet
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  // Another day opened → start from its saved values.
  useEffect(() => {
    setQuantities(billsFromServer(day.bills));
    setCoins(day.coins);
    setChangeFund(day.change_fund);
    setNote(day.note ?? "");
    setDirty(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day.id]);

  const edit = (setter) => (value) => {
    setter(value);
    setDirty(true);
    setSaved(false);
  };

  // ---- live totals (cents) ----
  const billsCents = billsTotalCents(quantities);
  const advancesCents = day.advances.reduce((sum, a) => sum + toCents(a.amount), 0);
  const countedCents = billsCents + toCents(coins) + advancesCents;
  const expectedCents = toCents(day.totals.expected_cash);

  async function save() {
    setSaving(true);
    setError(null);
    try {
      await updateDayBills(day.id, billsToServer(quantities));
      await updateDay(day.id, { coins: coins || "0", change_fund: changeFund || "0", note });
      await reload();
      setDirty(false);
      setSaved(true);
      return true;
    } catch (err) {
      setError(err);
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function continueToReport() {
    if (isOpen && dirty && !(await save())) return; // don't leave with unsaved numbers
    navigate(`${basePath}/report`);
  }

  function clearCount() {
    if (!window.confirm("Clear every bill quantity? Nothing is saved until you press Save count.")) return;
    setQuantities(billsFromServer([]));
    setDirty(true);
  }

  return (
    <>
      <PageHeader
        eyebrow={formatDay(day.business_date)}
        title="Cash Count"
        subtitle="Count every bill in the drawer. Totals update as you type."
        actions={
          isOpen && (
            <>
              <button type="button" className="btn btn-light border" onClick={clearCount}>Clear count</button>
              <button type="button" className="btn btn-primary" onClick={save} disabled={saving || !dirty}>
                {saving ? "Saving…" : "Save count"}
              </button>
            </>
          )
        }
      />

      {error && !["coins", "change_fund", "note"].includes(error.field) && <div className="alert alert-danger">{error.message}</div>}
      {dirty && <div className="alert alert-warning py-2 small">You have changes that are not saved yet.</div>}
      {saved && !dirty && <div className="alert alert-success py-2 small">Count saved.</div>}

      <div className="row g-4">
        <div className="col-xl-8 d-flex flex-column gap-4">
          <BillCountTable
            title="Bills"
            showNames
            totalLabel="Total bills"
            quantities={quantities}
            onChange={(d, value) => edit(setQuantities)((q) => ({ ...q, [d]: value }))}
            disabled={!isOpen}
          />

          <div className="row g-4">
            <div className="col-md-6">
              <AdvancesCard day={day} disabled={!isOpen} onChanged={reload} />
            </div>
            <div className="col-md-6">
              <div className="card p-3 p-md-4 h-100">
                <div className="fw-bold mb-3">Coins & change</div>
                <label className="form-label small" htmlFor="coins">Coins counted (adds to total)</label>
                <MoneyInput id="coins" value={coins} onChange={edit(setCoins)} disabled={!isOpen} invalid={!!fieldError(error, "coins")} />
                <div className="invalid-feedback d-block mb-3">{fieldError(error, "coins")}</div>
                <label className="form-label small" htmlFor="change-fund">Change fund kept for tomorrow</label>
                <MoneyInput id="change-fund" value={changeFund} onChange={edit(setChangeFund)} disabled={!isOpen} invalid={!!fieldError(error, "change_fund")} />
                <div className="invalid-feedback d-block">{fieldError(error, "change_fund")}</div>
                <div className="small text-secondary mt-2">The change fund is recorded but not added to the counted total.</div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-4">
          <div className="card p-3 p-md-4">
            <div className="fw-bold mb-3">Count summary</div>
            <Row label="Bills" value={formatCents(billsCents)} />
            <Row label="Coins" value={formatCents(toCents(coins))} />
            <Row label="Advances & vouchers" value={formatCents(advancesCents)} />
            <div className="border-top my-2" />
            <Row label={<strong>Total counted</strong>} value={<strong>{formatCents(countedCents)}</strong>} />
            <Row label="Expected (grand total)" value={formatMoney(day.totals.expected_cash)} />
            <div className="my-3">
              <DifferenceBox cents={countedCents - expectedCents} />
            </div>

            <label className="form-label small fw-semibold" htmlFor="day-note">Note for the manager</label>
            <textarea
              id="day-note"
              className={`form-control ${fieldError(error, "note") ? "is-invalid" : ""}`}
              rows={3}
              maxLength={2000}
              placeholder="Explain any difference…"
              value={note}
              disabled={!isOpen}
              onChange={(e) => edit(setNote)(e.target.value)}
            />
            <div className="form-text">Required to close the day if the drawer isn't balanced.</div>

            <button type="button" className="btn btn-primary btn-lg w-100 mt-3" onClick={continueToReport} disabled={saving}>
              Continue to end-of-day report
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function Row({ label, value }) {
  return (
    <div className="d-flex justify-content-between py-1">
      <span className="text-secondary">{label}</span>
      <span>{value}</span>
    </div>
  );
}
