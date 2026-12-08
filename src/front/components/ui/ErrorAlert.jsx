// ErrorAlert.jsx — a red box with the error message from the API.
export default function ErrorAlert({ error, onRetry, className = "" }) {
  if (!error) return null;
  return (
    <div className={`alert alert-danger d-flex justify-content-between align-items-center gap-3 ${className}`} role="alert">
      <span>{error.message}</span>
      {onRetry && (
        <button type="button" className="btn btn-sm btn-outline-danger" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
