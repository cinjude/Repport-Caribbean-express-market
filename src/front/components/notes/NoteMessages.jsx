// NoteMessages.jsx — the messages of one conversation (first note + replies).
// My messages are on the right, in teal; the others on the left, in grey.
import Avatar from "../ui/Avatar";
import { formatDateTime } from "../../utils/dates";
import { ROLE_LABELS } from "../../utils/roles";
import { initials } from "../../utils/text";

export default function NoteMessages({ thread, meId }) {
  const messages = [thread, ...(thread.replies ?? [])];
  return (
    <div className="d-flex flex-column gap-3">
      {messages.map((note) => {
        const mine = note.author?.id === meId;
        return (
          <div key={note.id} className={`d-flex gap-2 ${mine ? "flex-row-reverse" : ""}`}>
            <Avatar dark={note.author?.role === "manager"}>{initials(note.author?.name)}</Avatar>
            <div className={`rounded-4 px-3 py-2 ${mine ? "bg-primary-subtle" : "bg-body-secondary"}`} style={{ maxWidth: "85%" }}>
              <div className="small">
                <strong>{mine ? "You" : note.author?.name}</strong>
                <span className="text-secondary"> · {ROLE_LABELS[note.author?.role] ?? ""} · {formatDateTime(note.created_at)}</span>
              </div>
              <div style={{ whiteSpace: "pre-wrap" }}>{note.text}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
