
export default function Pill({ variant = "secondary", children }) {
  return <span className={`badge rounded-pill bg-${variant}-subtle text-${variant}-emphasis`}>{children}</span>;
}
