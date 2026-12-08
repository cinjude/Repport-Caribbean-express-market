// ResultCard.jsx — the "Result" box on the right of the register report:
// totals and the big balanced / short / over box.
import DifferenceBox from "../ui/DifferenceBox";
import { formatCents } from "../../utils/money";

export default function ResultCard({ salesCents, cardCents, expectedCents, countedCents }) {
  return (
    <div className="card p-3 p-md-4">
      <div className="fw-bold mb-3">Result</div>
      <Row label="Total sales" value={formatCents(salesCents)} />
      <Row label="Credit / Debit / EBT" value={formatCents(-cardCents)} />
      <Row label="Cash expected" value={formatCents(expectedCents)} />
      <Row label="Cash counted" value={formatCents(countedCents)} />
      <div className="mt-3">
        <DifferenceBox cents={countedCents - expectedCents} />
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="d-flex justify-content-between py-1">
      <span className="text-secondary">{label}</span>
      <span className="fw-semibold">{value}</span>
    </div>
  );
}
