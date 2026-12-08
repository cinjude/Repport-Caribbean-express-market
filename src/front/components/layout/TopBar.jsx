// TopBar.jsx — only on phones and tablets ("d-lg-none" hides it on computers).
// The ☰ button opens the menu.
import useGlobalReducer from "../../hooks/useGlobalReducer";
import BrandLogo from "../ui/BrandLogo";

export default function TopBar({ onOpenMenu }) {
  const { store } = useGlobalReducer();
  return (
    <nav className="navbar bg-dark sticky-top d-lg-none d-print-none px-3" data-bs-theme="dark">
      <span className="navbar-brand d-flex align-items-center gap-2 fw-bold">
        <BrandLogo size={32} />
        Caribbean Express
      </span>
      <button type="button" className="btn btn-dark position-relative" aria-label="Open menu" onClick={onOpenMenu}>
        <i className="bi bi-list fs-4" />
        {store.unreadNotes > 0 && (
          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-warning text-dark">
            {store.unreadNotes}
          </span>
        )}
      </button>
    </nav>
  );
}
