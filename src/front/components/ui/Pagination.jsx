// Pagination.jsx — "Page 2 of 5" with Previous / Next.
// The API answers lists as { items, page, pages, total }.
export default function Pagination({ page, pages, onChange }) {
  if (!pages || pages <= 1) return null;
  return (
    <div className="d-flex justify-content-between align-items-center px-3 py-3 border-top">
      <span className="small text-secondary">Page {page} of {pages}</span>
      <div className="btn-group">
        <button type="button" className="btn btn-sm btn-outline-secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button>
        <button type="button" className="btn btn-sm btn-outline-secondary" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button>
      </div>
    </div>
  );
}
