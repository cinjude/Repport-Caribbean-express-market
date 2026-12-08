// ThreadView.jsx — one full conversation on the Shift notes screen.
// Opening it marks it as read. The two people in it can reply.
import { useEffect } from "react";
import useApi from "../../hooks/useApi";
import useGlobalReducer from "../../hooks/useGlobalReducer";
import { getThread, markThreadRead } from "../../services/notesApi";
import { formatShortDay } from "../../utils/dates";
import { DEPARTMENT_LABELS } from "../../utils/roles";
import ErrorAlert from "../ui/ErrorAlert";
import Loading from "../ui/Loading";
import NoteMessages from "./NoteMessages";
import ReplyForm from "./ReplyForm";

export default function ThreadView({ threadId, onChanged }) {
  const { store } = useGlobalReducer();
  const { data: thread, setData, loading, error } = useApi(() => getThread(threadId), [threadId]);

  useEffect(() => {
    if (thread && thread.unread_count > 0) {
      markThreadRead(thread.id)
        .then((updated) => {
          setData(updated);
          onChanged?.();
        })
        .catch(() => { });
    }
  }, [thread, setData, onChanged]);

  if (loading && !thread) return <Loading />;
  if (error) return <ErrorAlert error={error} />;
  if (!thread) return null;

  const canReply = [thread.author?.id, thread.recipient?.id].includes(store.user.id);

  return (
    <div>
      <div className="small text-secondary mb-3">
        {thread.author?.name} → {thread.recipient?.name} · {DEPARTMENT_LABELS[thread.department]} · shift of {formatShortDay(thread.shift_date)}
      </div>
      <NoteMessages thread={thread} meId={store.user.id} />
      {canReply ? (
        <ReplyForm
          threadId={thread.id}
          onSent={(updated) => {
            setData(updated);
            onChanged?.();
          }}
        />
      ) : (
        <p className="small text-secondary mt-3 mb-0">Only the two people in this conversation can reply.</p>
      )}
    </div>
  );
}
