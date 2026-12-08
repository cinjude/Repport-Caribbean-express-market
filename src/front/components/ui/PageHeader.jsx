// PageHeader.jsx — the top of every screen: date line, big title,
// subtitle, and the action buttons.
// On a phone the buttons go under the title and take the full width.
export default function PageHeader({ eyebrow, badge, title, subtitle, actions }) {
  return (
    <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
      <div>
        {(eyebrow || badge) && (
          <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
            {eyebrow && <span className="text-uppercase small fw-bold text-secondary">{eyebrow}</span>}
            {badge}
          </div>
        )}
        <h1 className="h2 mb-1">{title}</h1>
        {subtitle && <p className="text-secondary mb-0">{subtitle}</p>}
      </div>
      {actions && <div className="d-grid d-sm-flex flex-wrap gap-2 d-print-none">{actions}</div>}
    </div>
  );
}
