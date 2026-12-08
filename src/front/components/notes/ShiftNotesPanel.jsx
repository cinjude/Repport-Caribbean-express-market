// ShiftNotesPanel.jsx — the "Shift notes" card on the cashier's report
// and on the agent's daily close: the latest conversation + a reply box.
//
// Note: only a MANAGER can start a conversation (backend rule).
// Staff answer in the conversation the manager started.
import { useEffect } from "react";
import { Link } from "react-router-dom";
import useApi from "../../hooks/useApi";
import useGlobalReducer from "../../hooks/useGlobalReducer";
import useRefreshUnread from "../../hooks/useRefreshUnread";
import { listThreads, markThreadRead } from "../../services/notesApi";
import Loading from "../ui/Loading";
import Pill from "../ui/Pill";
import NoteMessages from "./NoteMessages";
import ReplyForm from "./ReplyForm";

export default function ShiftNotesPanel({ subtitle = "Only you and the managers see these." }) {
  const { store } = useGlobalReducer();
  const refreshUnread = useRefreshUnread();
  const { data, setData, loading } = useApi(() => listThreads({ per_page: 1 }), []);
  const thread = data?.items?.[0];

  // Opening the panel = reading the note.
  useEffect(() => {
    if (thread && thread.unread_count > 0) {
      markThreadRead(thread.id).then(refreshUnread).catch(() => { });
    }
  }, [thread, refreshUnread]);

  // After a reply, the API sends the whole conversation back: show it.
  const replaceThread = (updated) => setData({ ...data, items: [updated] });

  return (
    <div className="card p-3 p-md-4 d-print-none">
      <div className="d-flex justify-content-between align-items-start">
        <div>
          <div className="fw-bold">Shift notes</div>
          <div className="small text-secondary mb-3">{subtitle}</div>
        </div>
        {thread?.unread_count > 0 && <Pill variant="info">{thread.unread_count} new</Pill>}
      </div>

      {loading && !data && <Loading />}

      {thread ? (
        <>
          <NoteMessages thread={thread} meId={store.user.id} />
          <ReplyForm threadId={thread.id} label="Reply to the manager" onSent={replaceThread} />
        </>
      ) : (
        !loading && <p className="small text-secondary mb-0">No notes yet. When a manager writes to you, it shows here and you can reply.</p>
      )}

      <div className="mt-3">
        <Link to="/notes" className="small">All notes →</Link>
      </div>
    </div>
  );
}
