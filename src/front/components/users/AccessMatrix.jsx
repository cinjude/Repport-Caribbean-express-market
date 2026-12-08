// AccessMatrix.jsx — the "Who can open what" table (from utils/constants.js).
// "table-responsive": on a phone the table scrolls sideways instead of breaking the page.
import { ACCESS_MATRIX } from "../../utils/constants";

function Cell({ value }) {
  const [kind, label] = value;
  if (kind === "none") return <span className="text-secondary">— No access</span>;
  if (kind === "part") return <span className="text-info-emphasis"><i className="bi bi-circle-half me-1" />{label}</span>;
  return <span className="text-success"><i className="bi bi-check2 me-1" />{label}</span>;
}

export default function AccessMatrix() {
  return (
    <div className="card overflow-hidden">
      <div className="card-header bg-white fw-bold py-3">Who can open what</div>
      <div className="table-responsive">
        <table className="table align-middle mb-0 text-nowrap">
          <thead className="table-light">
            <tr><th>Screen</th><th>Manager</th><th>Transfer agent</th><th>Sales cashier</th></tr>
          </thead>
          <tbody>
            {ACCESS_MATRIX.map((row) => (
              <tr key={row.screen}>
                <td>{row.screen}</td>
                <td><Cell value={row.manager} /></td>
                <td><Cell value={row.agent} /></td>
                <td><Cell value={row.cashier} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
