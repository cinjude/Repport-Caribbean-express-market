// TransferDaysPage.jsx — (manager) every money-transfer day: the end-of-day reports.
import { useState } from "react";
import { Link } from "react-router-dom";
import useApi from "../../hooks/useApi";
import DifferenceBadge from "../../components/ui/DifferenceBadge";
import ErrorAlert from "../../components/ui/ErrorAlert";
import Loading from "../../components/ui/Loading";
import PageHeader from "../../components/ui/PageHeader";
import Pagination from "../../components/ui/Pagination";
import StatusBadge from "../../components/ui/StatusBadge";
import { listDays } from "../../services/transferApi";
import { formatShortDay } from "../../utils/dates";
import { formatMoney, toCents } from "../../utils/money";

const NO_FILTERS = { from: "", to: "", status: "" };

export default function TransferDaysPage() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useApi(() => listDays({ ...filters, page }), [filters, page]);

  const setFilter = (field) => (e) => {
    setFilters({ ...filters, [field]: e.target.value });
    setPage(1);
  };

  return (
    <>
      <PageHeader eyebrow="Money transfer" title="End-of-day reports" subtitle="Every daily close. Open one to check, review or reopen it." />

      <div className="card p-3 p-md-4 mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-sm-4 col-lg-3">
            <label className="form-label small" htmlFor="d-from">From</label>
            <input id="d-from" type="date" className="form-control" value={filters.from} onChange={setFilter("from")} />
          </div>
          <div className="col-sm-4 col-lg-3">
            <label className="form-label small" htmlFor="d-to">To</label>
            <input id="d-to" type="date" className="form-control" value={filters.to} onChange={setFilter("to")} />
          </div>
          <div className="col-sm-4 col-lg-3">
            <label className="form-label small" htmlFor="d-status">Status</label>
            <select id="d-status" className="form-select" value={filters.status} onChange={setFilter("status")}>
              <option value="">All</option>
              <option value="open">Open</option>
              <option value="closed">Closed — to review</option>
              <option value="reviewed">Reviewed</option>
            </select>
          </div>
          <div className="col-lg-3">
            <button type="button" className="btn btn-link" onClick={() => { setFilters(NO_FILTERS); setPage(1); }}>Clear filters</button>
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
                  <th>Date</th><th className="d-none d-md-table-cell">Agent</th>
                  <th className="text-end d-none d-md-table-cell">Expected</th><th className="text-end d-none d-md-table-cell">Counted</th>
                  <th>Result</th><th>Status</th><th />
                </tr>
              </thead>
              <tbody>
                {data?.items.length === 0 && <tr><td colSpan={7} className="text-center text-secondary py-4">No days found.</td></tr>}
                {data?.items.map((d) => (
                  <tr key={d.id}>
                    <td className="text-nowrap">{formatShortDay(d.business_date)}</td>
                    <td className="d-none d-md-table-cell">{d.agent?.name}</td>
                    <td className="text-end d-none d-md-table-cell">{formatMoney(d.totals.expected_cash)}</td>
                    <td className="text-end d-none d-md-table-cell">{formatMoney(d.totals.counted_cash)}</td>
                    <td><DifferenceBadge cents={toCents(d.totals.difference)} /></td>
                    <td><StatusBadge status={d.status} /></td>
                    <td className="text-end">
                      <Link to={`/transfer/${d.id}/report`} className="btn btn-sm btn-primary">
                        {d.status === "closed" ? "Review" : "Open"}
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
