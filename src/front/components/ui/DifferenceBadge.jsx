// DifferenceBadge.jsx — "Balanced" / "Short -$0.65" / "Over +$1.00"
import Pill from "./Pill";
import { formatCents, formatSigned } from "../../utils/money";

export default function DifferenceBadge({ cents }) {
  if (cents === 0) return <Pill variant="success">Balanced</Pill>;
  if (cents < 0) return <Pill variant="danger">Short {formatCents(cents)}</Pill>;
  return <Pill variant="warning">Over {formatSigned(cents)}</Pill>;
}
