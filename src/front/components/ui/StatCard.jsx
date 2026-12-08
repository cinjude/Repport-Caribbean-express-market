// StatCard.jsx — one number in a card ("Cash received $23,394.07").
// variant:
//   "primary" / "refund-solid" → the whole card is colored
//   "refund" / "danger" / "warning" / "success" → only the number is colored
const FILLED = { primary: "text-bg-primary", "refund-solid": "text-bg-refund" };

export default function StatCard({ label, value, hint, variant }) {
  const filled = FILLED[variant];
  const valueColor = !filled && variant ? `text-${variant === "warning" ? "warning-emphasis" : variant}` : "";
  return (
    <div className={`card h-100 p-3 ${filled ?? ""}`}>
      <div className={`small fw-semibold ${filled ? "opacity-75" : "text-secondary"}`}>{label}</div>
      <div className={`h3 fw-bold my-1 text-break ${valueColor}`}>{value}</div>
      {hint && <div className={`small ${filled ? "opacity-75" : "text-secondary"}`}>{hint}</div>}
    </div>
  );
}
