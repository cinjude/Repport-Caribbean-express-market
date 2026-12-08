// HistoryPanel.jsx — a card that loads and shows a history.
//
//   <HistoryPanel load={() => getReportHistory(id)} version={historyVersion} />
//
// "version": change it (+1) after an action, and the history reloads.
import useApi from "../../hooks/useApi";
import ErrorAlert from "../ui/ErrorAlert";
import Loading from "../ui/Loading";
import HistoryList from "./HistoryList";

export default function HistoryPanel({ load, version = 0, title = "History", showNumbers = true }) {
  const { data, loading, error, reload } = useApi(load, [version]);

  return (
    <div className="card p-3 p-md-4 d-print-none">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <div className="fw-bold">{title}</div>
        <span className="small text-secondary">Who did what, when</span>
      </div>
      {loading && !data ? <Loading /> : <HistoryList events={data?.events} showNumbers={showNumbers} />}
      <ErrorAlert error={error} onRetry={reload} className="mt-2 mb-0" />
    </div>
  );
}
