// ShiftNotesPage.jsx — every conversation (list) and the open one.
//   - Manager: sees all conversations and can start a new one.
//   - Staff:   sees their own and replies.
//
// Computer: list on the left, conversation on the right.
// Phone:    the list OR the conversation (with a "← Conversations" button).
//           "d-none d-lg-block" = hidden on phones, visible on computers.
import { useCallback, useState } from "react";
import { useLocation } from "react-router-dom";
import useApi from "../../hooks/useApi";
import useGlobalReducer from "../../hooks/useGlobalReducer";
import useRefreshUnread from "../../hooks/useRefreshUnread";
import NewNoteForm from "../../components/notes/NewNoteForm";
import ThreadView from "../../components/notes/ThreadView";
import ErrorAlert from "../../components/ui/ErrorAlert";
import Loading from "../../components/ui/Loading";
import Modal from "../../components/ui/Modal";
import PageHeader from "../../components/ui/PageHeader";
import Pagination from "../../components/ui/Pagination";
import Pill from "../../components/ui/Pill";
import { listThreads } from "../../services/notesApi";
import { formatShortDay } from "../../utils/dates";
import { DEPARTMENT_LABELS, ROLES } from "../../utils/roles";

export default function ShiftNotesPage() {
  const { store } = useGlobalReducer();
  const location = useLocation();
  const refreshUnread = useRefreshUnread();
  const isManager = store.user.role === ROLES.MANAGER;

  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(location.state?.threadId ?? null);
  const [writing, setWriting] = useState(false);

  const { data, loading, error, reload } = useApi(
    () => listThreads({ page, per_page: 20, unread: unreadOnly ? 1 : undefined }),
    [page, unreadOnly]
  );

  // Something changed in a conversation (read, reply): refresh list + badge.
  // useCallback keeps the same function between renders (ThreadView depends on it).
  const onThreadChanged = useCallback(() => {
    reload();
    refreshUnread();
  }, [reload, refreshUnread]);

  // Who is "the other person" in a conversation, from my point of view.
  const otherPerson = (t) => (t.author?.id === store.user.id ? t.recipient : t.author);

  return (
    <>
      <PageHeader
        eyebrow="Team"
        title="Shift notes"
        subtitle={isManager ? "Notes to the people on shift, and their replies." : "Notes from the managers. Only you and the managers see these."}
        actions={isManager && <button type="button" className="btn btn-primary" onClick={() => setWriting(true)}>New note</button>}
      />

      <div className="row g-4">
        {/* The list. On a phone: hidden while a conversation is open. */}
        <div className={`col-lg-5 ${selectedId ? "d-none d-lg-block" : ""}`}>
          <div className="card overflow-hidden">
            <div className="card-header bg-white d-flex justify-content-between align-items-center py-3">
              <div className="fw-bold">Conversations</div>
              <div className="form-check form-switch mb-0">
                <input
                  id="unread-only"
                  className="form-check-input"
                  type="checkbox"
                  role="switch"
                  checked={unreadOnly}
                  onChange={(e) => { setUnreadOnly(e.target.checked); setPage(1); }}
                />
                <label className="form-check-label small" htmlFor="unread-only">Unread only</label>
              </div>
            </div>
            {loading && !data && <Loading />}
            <ErrorAlert error={error} onRetry={reload} className="m-3" />
            {data?.items.length === 0 && <p className="small text-secondary p-3 mb-0">No conversations.</p>}
            <div className="list-group list-group-flush">
              {data?.items.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`list-group-item list-group-item-action py-3 ${t.id === selectedId ? "active" : ""}`}
                  onClick={() => setSelectedId(t.id)}
                >
                  <div className="d-flex justify-content-between gap-2">
                    <strong>{isManager ? `${t.author?.name} → ${t.recipient?.name}` : otherPerson(t)?.name}</strong>
                    {t.unread_count > 0 && <Pill variant="info">{t.unread_count} new</Pill>}
                  </div>
                  <div className="small opacity-75">{DEPARTMENT_LABELS[t.department]} · {formatShortDay(t.shift_date)}</div>
                  <div className="small text-truncate">{t.text}</div>
                </button>
              ))}
            </div>
            <Pagination page={data?.page} pages={data?.pages} onChange={setPage} />
          </div>
        </div>

        {/* The open conversation. On a phone: only when one is chosen. */}
        <div className={`col-lg-7 ${selectedId ? "" : "d-none d-lg-block"}`}>
          <div className="card p-3 p-md-4">
            {selectedId ? (
              <>
                <button type="button" className="btn btn-link px-0 mb-2 d-lg-none text-start" onClick={() => setSelectedId(null)}>
                  ← Conversations
                </button>
                <ThreadView key={selectedId} threadId={selectedId} onChanged={onThreadChanged} />
              </>
            ) : (
              <p className="text-secondary mb-0">Choose a conversation to read it.</p>
            )}
          </div>
        </div>
      </div>

      {isManager && (
        <Modal show={writing} title="New shift note" onClose={() => setWriting(false)} size="lg">
          <NewNoteForm
            onSent={(note) => {
              setWriting(false);
              setSelectedId(note.id);
              reload();
            }}
          />
        </Modal>
      )}
    </>
  );
}
