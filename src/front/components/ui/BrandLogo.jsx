// BrandLogo.jsx — the yellow "CE" square.
export default function BrandLogo({ size = 40, dark = false }) {
  return (
    <span
      className={`rounded-3 d-inline-flex align-items-center justify-content-center fw-bolder flex-shrink-0 ${dark ? "bg-dark text-warning" : "bg-warning text-dark"}`}
      style={{ width: size, height: size }}
    >
      CE
    </span>
  );
}
