// Loading.jsx — a Bootstrap spinner while we wait for the API.
export default function Loading({ text = "Loading…" }) {
  return (
    <div className="d-flex align-items-center justify-content-center gap-2 text-secondary py-5">
      <div className="spinner-border spinner-border-sm" role="status" />
      <span>{text}</span>
    </div>
  );
}
