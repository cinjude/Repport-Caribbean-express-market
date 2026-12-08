// HistoryList.jsx — "who did what, when" for a report, a day or a user.
// The same component shows all 3 histories (ReportEvent, TransferDayEvent, UserEvent).
import Avatar from "../ui/Avatar";
import DifferenceBadge from "../ui/DifferenceBadge";
import { formatDateTime } from "../../utils/dates";
import { formatMoney, toCents } from "../../utils/money";

// Same values as ReportAction / DayAction / UserAction in models/base.py
const ACTIONS = {
  opened: ["Opened", "bi-door-open"],
  edited: ["Edited", "bi-pencil"],
  bills_edited: ["Bills counted", "bi-cash-stack"],
  submitted: ["Submitted", "bi-send"],
  reopened: ["Reopened", "bi-arrow-repeat"],
  reviewed: ["Reviewed", "bi-check2-circle"],
  closed: ["Closed", "bi-lock"],
  entry_added: ["Company added", "bi-plus-square"],
  entry_edited: ["Company amounts", "bi-pencil"],
  refund_added: ["Refund added", "bi-arrow-counterclockwise"],
  refund_edited: ["Refund edited", "bi-pencil"],
  refund_voided: ["Refund voided", "bi-x-circle"],
  advance_added: ["Advance added", "bi-person-plus"],
  advance_removed: ["Advance removed", "bi-person-dash"],
  created: ["Account created", "bi-person-plus"],
  updated: ["Account changed", "bi-pencil"],
  password_reset: ["PIN reset", "bi-key"],
};

// The actions that matter most get a color, so they stand out.
const IMPORTANT = ["reopened", "refund_voided", "refund_edited", "password_reset"];

export default function HistoryList({ events, showNumbers = false }) {
  if (!events?.length) return <p className="small text-secondary mb-0">Nothing recorded yet.</p>;

  return (
    <ul className="list-group list-group-flush">
      {events.map((event) => {
        const [label, icon] = ACTIONS[event.action] ?? [event.action, "bi-dot"];
        const important = IMPORTANT.includes(event.action);
        // Register events send cash_expected/cash_counted, day events expected_cash/counted_cash.
        const expected = event.cash_expected ?? event.expected_cash;
        const counted = event.cash_counted ?? event.counted_cash;
        return (
          <li key={event.id} className={`list-group-item px-0 d-flex gap-3 ${important ? "bg-warning-subtle px-2 rounded-3" : ""}`}>
            <Avatar size={30}><i className={`bi ${icon}`} /></Avatar>
            <div className="flex-grow-1">
              <div className="d-flex flex-wrap justify-content-between gap-1">
                <strong>{label}</strong>
                <span className="small text-secondary">{formatDateTime(event.created_at)}</span>
              </div>
              <div className="small text-secondary">by {event.by?.name ?? "—"}</div>
              {event.note && <div className="small mt-1">{event.note}</div>}
              {showNumbers && expected !== undefined && (
                <div className="small text-secondary mt-1 d-flex flex-wrap align-items-center gap-2">
                  <span>Expected {formatMoney(expected)}</span>
                  <span>· Counted {formatMoney(counted)}</span>
                  <DifferenceBadge cents={toCents(event.difference)} />
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
