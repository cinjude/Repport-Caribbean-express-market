// StatusBadge.jsx — the colored pill for a report or day status.
import Pill from "./Pill";

const STATUSES = {
  draft: ["Draft — not submitted", "warning"],
  submitted: ["Submitted — waiting for review", "info"],
  reviewed: ["Reviewed — locked", "success"],
  open: ["Day open", "success"],
  closed: ["Closed — waiting for review", "info"],
};

export default function StatusBadge({ status }) {
  const [label, variant] = STATUSES[status] ?? [status, "secondary"];
  return <Pill variant={variant}>{label}</Pill>;
}
