// Avatar.jsx — a round circle with initials or an icon.
//   <Avatar>RP</Avatar>   <Avatar dark>MJ</Avatar>   <Avatar size={28} color="refund"><i className="bi bi-..." /></Avatar>
export default function Avatar({ children, dark = false, color, size = 38 }) {
  const colors = dark
    ? "bg-dark text-warning"
    : color === "refund"
      ? "bg-refund bg-opacity-10 text-refund"
      : "bg-primary-subtle text-primary-emphasis";
  return (
    <span
      className={`rounded-circle d-inline-flex align-items-center justify-content-center fw-bold flex-shrink-0 ${colors}`}
      style={{ width: size, height: size, fontSize: size < 32 ? "0.7rem" : "0.8rem" }}
    >
      {children}
    </span>
  );
}
