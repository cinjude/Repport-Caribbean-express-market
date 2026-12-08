// Pill.jsx — a small colored label, made with Bootstrap's "badge".
//   <Pill variant="success">Balanced</Pill>
// variant: success | danger | warning | info | secondary
export default function Pill({ variant = "secondary", children }) {
  return <span className={`badge rounded-pill bg-${variant}-subtle text-${variant}-emphasis`}>{children}</span>;
}
