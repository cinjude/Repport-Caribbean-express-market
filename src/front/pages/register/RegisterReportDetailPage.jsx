// RegisterReportDetailPage.jsx — one register report, by id.
//   - Cashier: her own past reports (read only once submitted).
//   - Manager: any report + Review, Reopen (with a reason) and the History.
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import useApi from "../../hooks/useApi";
import useGlobalReducer from "../../hooks/useGlobalReducer";
import RegisterReportView from "../../components/register/RegisterReportView";
import HistoryPanel from "../../components/history/HistoryPanel";
import ConfirmModal from "../../components/ui/ConfirmModal";
import ErrorAlert from "../../components/ui/ErrorAlert";
import Loading from "../../components/ui/Loading";
import ReasonModal from "../../components/ui/ReasonModal";
import { getReport, getReportHistory, reopenReport, reviewReport, submitReport } from "../../services/registerApi";
import { ROLES } from "../../utils/roles";

export default function RegisterReportDetailPage() {
  const { reportId } = useParams();
  const { store } = useGlobalReducer();
  const { data: report, setData: setReport, loading, error, reload } = useApi(() => getReport(reportId), [reportId]);
  const [modal, setModal] = useState(null); // "submit" | "review" | "reopen" | null
  const [historyVersion, setHistoryVersion] = useState(0);

  if (loading && !report) return <Loading />;
  if (error) return <ErrorAlert error={error} onRetry={reload} />;

  const isManager = store.user.role === ROLES.MANAGER;
  const isOwner = report.cashier?.id === store.user.id;
  const canEdit = report.status === "draft" && (isManager || isOwner);

  // After any action: keep the new report and refresh the history.
  const afterAction = (updated) => {
    setReport(updated);
    setHistoryVersion((v) => v + 1);
  };

  const actions = (
    <>
      <Link to="/register/reports" className="btn btn-light border">← All reports</Link>
      <button type="button" className="btn btn-light border" onClick={() => window.print()}>
        <i className="bi bi-printer me-2" />Print
      </button>
      {isOwner && report.status === "draft" && (
        <button type="button" className="btn btn-primary" onClick={() => setModal("submit")}>Submit report</button>
      )}
      {isManager && report.status === "submitted" && (
        <>
          <button type="button" className="btn btn-outline-warning" onClick={() => setModal("reopen")}>Reopen</button>
          <button type="button" className="btn btn-primary" onClick={() => setModal("review")}>Review & lock</button>
        </>
      )}
    </>
  );

  return (
    <>
      <RegisterReportView
        report={report}
        onReportChange={(r) => afterAction(r)}
        canEdit={canEdit}
        actions={actions}
        aside={isManager ? <HistoryPanel load={() => getReportHistory(report.id)} version={historyVersion} /> : null}
      />

      <ConfirmModal
        show={modal === "submit"}
        title="Submit this report?"
        confirmText="Submit report"
        onConfirm={async () => afterAction(await submitReport(report.id))}
        onClose={() => setModal(null)}
      >
        After you submit, you can't change it anymore.
      </ConfirmModal>

      <ConfirmModal
        show={modal === "review"}
        title="Review and lock this report?"
        confirmText="Review & lock"
        onConfirm={async () => afterAction(await reviewReport(report.id))}
        onClose={() => setModal(null)}
      >
        A reviewed report is locked forever. Check the numbers and the history first.
      </ConfirmModal>

      <ReasonModal
        show={modal === "reopen"}
        title="Send the report back to the cashier"
        label="Why are you reopening this report?"
        help="The reason and the numbers as they were submitted are kept in the history."
        confirmText="Reopen report"
        variant="warning"
        onConfirm={async (reason) => afterAction(await reopenReport(report.id, reason))}
        onClose={() => setModal(null)}
      />
    </>
  );
}
