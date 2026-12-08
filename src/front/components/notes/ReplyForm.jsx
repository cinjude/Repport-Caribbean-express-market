// ReplyForm.jsx — a text box + "Send" to answer in a conversation.
import { useState } from "react";
import { replyToThread } from "../../services/notesApi";

export default function ReplyForm({ threadId, label = "Reply", onSent }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function send(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const thread = await replyToThread(threadId, text.trim());
      setText("");
      onSent?.(thread);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={send} className="mt-3">
      <label className="form-label small fw-semibold" htmlFor={`reply-${threadId}`}>{label}</label>
      <textarea
        id={`reply-${threadId}`}
        className={`form-control ${error ? "is-invalid" : ""}`}
        rows={2}
        maxLength={2000}
        placeholder="Write a reply…"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {error && <div className="invalid-feedback d-block">{error.message}</div>}
      <div className="text-end mt-2">
        <button type="submit" className="btn btn-primary" disabled={busy || !text.trim()}>
          {busy ? "Sending…" : "Send"}
        </button>
      </div>
    </form>
  );
}
