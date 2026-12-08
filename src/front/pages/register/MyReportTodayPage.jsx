// MyReportTodayPage.jsx — the cashier's report for TODAY.
// Opening the page calls POST /today: it finds today's report, or creates it.
import { useState } from "react";
import useApi from "../../hooks/useApi";
import RegisterReportView from "../../components/register/RegisterReportView";
import ShiftNotesPanel from "../../components/notes/ShiftNotesPanel";
import ConfirmModal from "../../components/ui/ConfirmModal";
import DifferenceBadge from "../../components/ui/DifferenceBadge";
import ErrorAlert from "../../components/ui/ErrorAlert";
import Loading from "../../components/ui/Loading";
import { openTodayReport, submitReport } from "../../services/registerApi";
import { formatMoney, toCents } from "../../utils/money";

export default function MyReportTodayPage() {
  const { data: report, setData: setReport, loading, error, reload } = useApi(openTodayReport, []);
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (loading && !report) return <Loading text="Opening today's report…" />;
  if (error) return <ErrorAlert error={error} onRetry={reload} />;

  const isDraft = report.status === "draft";

  const actions = (
    <>
      <button type="button" className="btn btn-light border" onClick={() => window.print()}>
        <i className="bi bi-printer me-2" />Print report
      </button>
      {isDraft && (
        <button type="button" className="btn btn-primary" onClick={() => setConfirmOpen(true)}>Submit report</button>
      )}
    </>
  );

  return (
    <>
      <RegisterReportView
        report={report}
        onReportChange={setReport}
        canEdit={isDraft}
        actions={actions}
        aside={<ShiftNotesPanel />}
      />

      <ConfirmModal
        show={confirmOpen}
        title="Submit your report?"
        confirmText="Submit report"
        onConfirm={async () => setReport(await submitReport(report.id))}
        onClose={() => setConfirmOpen(false)}
      >
        <p>After you submit, you can't change it anymore. Only a manager can send it back to you.</p>
        <div className="d-flex justify-content-between"><span>Cash expected</span><strong>{formatMoney(report.cash_expected)}</strong></div>
        <div className="d-flex justify-content-between"><span>Cash counted</span><strong>{formatMoney(report.cash_counted)}</strong></div>
        <div className="d-flex justify-content-between align-items-center mt-2">
          <span>Result</span>
          <DifferenceBadge cents={toCents(report.difference)} />
        </div>
      </ConfirmModal>
    </>
  );
}
