// OverviewPage.jsx — the manager's home: today in both departments,
// what waits for review, and shift notes.
import { Link } from "react-router-dom";
import useApi from "../../hooks/useApi";
import useGlobalReducer from "../../hooks/useGlobalReducer";
import NewNoteForm from "../../components/notes/NewNoteForm";
import DifferenceBadge from "../../components/ui/DifferenceBadge";
import ErrorAlert from "../../components/ui/ErrorAlert";
import Loading from "../../components/ui/Loading";
import PageHeader from "../../components/ui/PageHeader";
import Pill from "../../components/ui/Pill";
import { listThreads } from "../../services/notesApi";
import { getOverview } from "../../services/overviewApi";
import { formatShortDay, storeHour } from "../../utils/dates";
import { formatMoney, toCents } from "../../utils/money";
import { DEPARTMENT_LABELS } from "../../utils/roles";

function greeting() {
  const hour = storeHour();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

// Where the "Review" button goes, for each department.
const reviewLink = (item) =>
  item.department === "sales_register" ? `/register/reports/${item.id}` : `/transfer/${item.id}/report`;

export default function OverviewPage() {
  const { store } = useGlobalReducer();
  const { data, loading, error, reload } = useApi(getOverview, []);
  const { data: notes, reload: reloadNotes } = useApi(() => listThreads({ per_page: 5 }), []);

  if (loading && !data) return <Loading />;
  if (error) return <ErrorAlert error={error} onRetry={reload} />;

  const { today, waiting_for_review: waiting } = data;
  const transfer = today.transfer_day;

  return (
    <>
      <PageHeader
        eyebrow="Manager overview"
        title={`${greeting()}, ${store.user.name}`}
        subtitle="Both departments in one place. Review reports and leave notes for the people on shift."
      />

      <div className="row g-4 mb-4">
        {/* Sales register: every cashier's report for today */}
        <div className="col-lg-6">
          <div className="card h-100 p-3 p-md-4">
            <div className="text-uppercase small fw-bold text-primary">Sales register</div>
            <div className="fw-bold mb-3">Today · {formatShortDay(today.date)}</div>
            {today.register_reports.length === 0 && <p className="text-secondary small">No cashier has opened a report yet today.</p>}
            <div className="list-group list-group-flush">
              {today.register_reports.map((r) => (
                <Link key={r.id} to={`/register/reports/${r.id}`} className="list-group-item list-group-item-action px-0">
                  <div className="d-flex justify-content-between align-items-center gap-2">
                    <div>
                      <strong>{r.worked_by}</strong>
                      <span className="small text-secondary"> · Register {r.register_number || "—"}</span>
                      <div className="small text-secondary">Sales {formatMoney(r.total_sales)} · Cash {formatMoney(r.expected)}</div>
                    </div>
                    <DifferenceBadge cents={toCents(r.difference)} />
                  </div>
                </Link>
              ))}
            </div>
            <Link to="/register/reports" className="btn btn-outline-primary w-100 mt-auto">Open register reports</Link>
          </div>
        </div>

        {/* Money transfer: today's close */}
        <div className="col-lg-6">
          <div className="card h-100 p-3 p-md-4">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <div className="text-uppercase small fw-bold text-primary">Money transfer</div>
                <div className="fw-bold mb-3">Today · {formatShortDay(today.date)}</div>
              </div>
              {transfer && <DifferenceBadge cents={toCents(transfer.difference)} />}
            </div>
            {transfer ? (
              <div className="row g-3 mb-3">
                <Figure label="Grand total" value={formatMoney(transfer.expected)} />
                <Figure label="Refunds" value={`-${formatMoney(transfer.refunds)}`} className="text-refund" />
                <Figure label="Counted" value={formatMoney(transfer.counted)} />
              </div>
            ) : (
              <p className="text-secondary small">The agent hasn't opened today's close yet.</p>
            )}
            <Link to={transfer ? `/transfer/${transfer.id}/close` : "/transfer/days"} className="btn btn-outline-primary w-100 mt-auto">
              {transfer ? "Open daily close" : "See past days"}
            </Link>
          </div>
        </div>
      </div>

      {/* Waiting for review. On a phone, less important columns are hidden. */}
      <div className="card overflow-hidden mb-4">
        <div className="card-header bg-white d-flex justify-content-between align-items-center py-3">
          <div className="fw-bold">Reports waiting for your review</div>
          <span className="small text-secondary">{waiting.length} reports</span>
        </div>
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Date</th>
                <th>Department</th>
                <th className="d-none d-md-table-cell">Worked by</th>
                <th className="text-end d-none d-md-table-cell">Expected</th>
                <th className="text-end d-none d-md-table-cell">Counted</th>
                <th>Status</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {waiting.length === 0 && <tr><td colSpan={7} className="text-center text-secondary py-4">Nothing to review. 🎉</td></tr>}
              {waiting.map((item) => (
                <tr key={`${item.department}-${item.id}`}>
                  <td className="text-nowrap">{formatShortDay(item.date)}</td>
                  <td>{DEPARTMENT_LABELS[item.department]}</td>
                  <td className="d-none d-md-table-cell">{item.worked_by}</td>
                  <td className="text-end d-none d-md-table-cell">{formatMoney(item.expected)}</td>
                  <td className="text-end d-none d-md-table-cell">{formatMoney(item.counted)}</td>
                  <td><DifferenceBadge cents={toCents(item.difference)} /></td>
                  <td className="text-end"><Link to={reviewLink(item)} className="btn btn-primary btn-sm">Review</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card h-100 p-3 p-md-4">
            <div className="fw-bold">Leave a shift note</div>
            <div className="small text-secondary mb-3">The note shows on that person's screen for that day.</div>
            <NewNoteForm onSent={reloadNotes} />
          </div>
        </div>
        <div className="col-lg-6">
          <div className="card h-100 p-3 p-md-4">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <div className="fw-bold">Recent notes</div>
              <Link to="/notes" className="small">All notes</Link>
            </div>
            {notes?.items.length === 0 && <p className="small text-secondary mb-0">No notes yet.</p>}
            <div className="list-group list-group-flush">
              {notes?.items.map((n) => (
                <Link key={n.id} to="/notes" state={{ threadId: n.id }} className="list-group-item list-group-item-action px-0">
                  <div className="d-flex justify-content-between gap-2">
                    <span className="small">
                      <strong>{n.recipient?.name}</strong>
                      <span className="text-secondary"> · {DEPARTMENT_LABELS[n.department]} · {formatShortDay(n.shift_date)}</span>
                    </span>
                    <Pill variant={n.is_read ? "success" : "info"}>{n.is_read ? "Read" : "Unread"}</Pill>
                  </div>
                  <div className="small mt-1">{n.text}</div>
                  {n.replies?.length > 0 && (
                    <div className="small text-secondary mt-1">{n.replies.length} repl{n.replies.length > 1 ? "ies" : "y"}</div>
                  )}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function Figure({ label, value, className = "" }) {
  return (
    <div className="col-4">
      <div className="small text-secondary">{label}</div>
      <div className={`fs-5 fw-bold text-break ${className}`}>{value}</div>
    </div>
  );
}
