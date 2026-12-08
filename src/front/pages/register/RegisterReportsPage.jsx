// RegisterReportsPage.jsx — the list of register reports.
//   - Cashier: "My past reports" (the API only sends her own).
//   - Manager: every cashier, with filters.
import { useState } from "react";
import { Link } from "react-router-dom";
import useApi from "../../hooks/useApi";
import useGlobalReducer from "../../hooks/useGlobalReducer";
import DifferenceBadge from "../../components/ui/DifferenceBadge";
import ErrorAlert from "../../components/ui/ErrorAlert";
import Loading from "../../components/ui/Loading";
import PageHeader from "../../components/ui/PageHeader";
import Pagination from "../../components/ui/Pagination";
import StatusBadge from "../../components/ui/StatusBadge";
import { listReports } from "../../services/registerApi";
import { listUsers } from "../../services/usersApi";
import { formatShortDay } from "../../utils/dates";
import { formatMoney, toCents } from "../../utils/money";
import { ROLES } from "../../utils/roles";

const NO_FILTERS = { from: "", to: "", status: "", cashier_id: "" };

export default function RegisterReportsPage() {
  const { store } = useGlobalReducer();
  const isManager = store.user.role === ROLES.MANAGER;
  const [filters, setFilters] = useState(NO_FILTERS);
  const [page, setPage] = useState(1);

  const { data, loading, error, reload } = useApi(() => listReports({ ...filters, page }), [filters, page]);
  const { data: cashiers } = useApi(() => (isManager ? listUsers({ role: ROLES.CASHIER }) : Promise.resolve([])), [isManager]);

  const setFilter = (field) => (e) => {
    setFilters({ ...filters, [field]: e.target.value });
    setPage(1); // new filter → back to the first page
  };

  return (
    <>
      <PageHeader
        eyebrow="Sales register"
        title={isManager ? "Register reports" : "My past reports"}
        subtitle={isManager ? "Every cashier's report. Open one to review it." : "Your reports, newest first."}
      />

      <div className="card p-3 p-md-4 mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-sm-6 col-lg-3">
            <label className="form-label small" htmlFor="f-from">From</label>
            <input id="f-from" type="date" className="form-control" value={filters.from} onChange={setFilter("from")} />
          </div>
          <div className="col-sm-6 col-lg-3">
            <label className="form-label small" htmlFor="f-to">To</label>
            <input id="f-to" type="date" className="form-control" value={filters.to} onChange={setFilter("to")} />
          </div>
          <div className="col-sm-6 col-lg-2">
            <label className="form-label small" htmlFor="f-status">Status</label>
            <select id="f-status" className="form-select" value={filters.status} onChange={setFilter("status")}>
              <option value="">All</option>
              <option value="draft">Draft</option>
              <option value="submitted">Submitted</option>
              <option value="reviewed">Reviewed</option>
            </select>
          </div>
          {isManager && (
            <div className="col-sm-6 col-lg-3">
              <label className="form-label small" htmlFor="f-cashier">Cashier</label>
              <select id="f-cashier" className="form-select" value={filters.cashier_id} onChange={setFilter("cashier_id")}>
                <option value="">All cashiers</option>
                {(cashiers ?? []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          )}
          <div className="col-lg-1">
            <button type="button" className="btn btn-link" onClick={() => { setFilters(NO_FILTERS); setPage(1); }}>Clear</button>
          </div>
        </div>
      </div>

      <ErrorAlert error={error} onRetry={reload} />

      <div className="card overflow-hidden">
        {loading && !data ? (
          <Loading />
        ) : (
          <div className="table-responsive">
            <table className="table align-middle table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>Date</th>
                  {isManager && <th>Cashier</th>}
                  <th className="d-none d-md-table-cell">Register</th>
                  <th className="text-end d-none d-md-table-cell">Total sales</th>
                  <th className="text-end d-none d-md-table-cell">Expected</th>
                  <th className="text-end d-none d-md-table-cell">Counted</th>
                  <th>Result</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data?.items.length === 0 && (
                  <tr><td colSpan={9} className="text-center text-secondary py-4">No reports found.</td></tr>
                )}
                {data?.items.map((r) => (
                  <tr key={r.id}>
                    <td className="text-nowrap">{formatShortDay(r.report_date)}</td>
                    {isManager && <td>{r.cashier?.name}</td>}
                    <td className="d-none d-md-table-cell">{r.register_number || "—"}</td>
                    <td className="text-end d-none d-md-table-cell">{formatMoney(r.total_sales)}</td>
                    <td className="text-end d-none d-md-table-cell">{formatMoney(r.cash_expected)}</td>
                    <td className="text-end d-none d-md-table-cell">{formatMoney(r.cash_counted)}</td>
                    <td><DifferenceBadge cents={toCents(r.difference)} /></td>
                    <td><StatusBadge status={r.status} /></td>
                    <td className="text-end">
                      <Link to={`/register/reports/${r.id}`} className="btn btn-sm btn-primary">
                        {isManager && r.status === "submitted" ? "Review" : "Open"}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={data?.page} pages={data?.pages} onChange={setPage} />
      </div>
    </>
  );
}
