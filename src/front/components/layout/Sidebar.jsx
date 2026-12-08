// Sidebar.jsx — the dark green menu. Its links depend on the role
// (see utils/navigation.js).
//
// "offcanvas-lg" is Bootstrap's responsive menu:
//   - computer (lg and up): a normal column on the left
//   - phone / tablet: hidden; slides in when "show" is added (open = true)
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import useGlobalReducer from "../../hooks/useGlobalReducer";
import BrandLogo from "../ui/BrandLogo";
import { navFor } from "../../utils/navigation";
import { ROLE_LABELS } from "../../utils/roles";

export default function Sidebar({ open, onClose }) {
  const { store, dispatch } = useGlobalReducer();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const nav = navFor(store.user.role, store.transferDayId);

  function signOut() {
    dispatch({ type: "logout" });
    navigate("/login", { replace: true });
  }

  return (
    <>
      <aside className={`offcanvas-lg offcanvas-start app-sidebar d-print-none ${open ? "show" : ""}`} tabIndex="-1" aria-label="Menu">
        <div className="bg-dark text-white h-100 d-flex flex-column p-3" data-bs-theme="dark">
          <div className="d-flex align-items-center justify-content-between mb-4">
            <div className="d-flex align-items-center gap-2">
              <BrandLogo />
              <div className="lh-sm">
                <div className="fw-bold">Caribbean Express</div>
                <div className="small opacity-75">{nav.subtitle}</div>
              </div>
            </div>
            <button type="button" className="btn-close d-lg-none" aria-label="Close menu" onClick={onClose} />
          </div>

          <nav className="flex-grow-1 overflow-auto">
            {nav.sections.map((section, index) => (
              <div key={index} className="mb-3">
                {section.title && <div className="small text-uppercase fw-bold opacity-50 px-3 mb-1">{section.title}</div>}
                <div className="nav nav-pills flex-column gap-1">
                  {section.items.map((item) => (
                    <SidebarLink key={item.to} item={item} pathname={pathname} unread={store.unreadNotes} />
                  ))}
                </div>
              </div>
            ))}
          </nav>

          <div className="bg-white bg-opacity-10 rounded-3 p-3 mt-3">
            <div className="small opacity-75">Signed in as</div>
            <div className="fw-bold">{store.user.name}</div>
            <div className="small opacity-75">{ROLE_LABELS[store.user.role]}</div>
            <button type="button" className="btn btn-sm btn-link link-light p-0 mt-2" onClick={signOut}>
              <i className="bi bi-box-arrow-left me-1" />Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Dark layer behind the open menu on phones. Tap it to close. */}
      {open && <div className="offcanvas-backdrop fade show d-lg-none" onClick={onClose} />}
    </>
  );
}

function SidebarLink({ item, pathname, unread }) {
  return (
    <NavLink
      to={item.to}
      className={({ isActive }) => {
        const active = item.match ? item.match.test(pathname) : isActive;
        return `nav-link d-flex align-items-center gap-3 fw-semibold py-2 ${active ? "active" : ""}`;
      }}
    >
      <i className={`bi ${item.icon}`} />
      <span>{item.label}</span>
      {item.badge === "notes" && unread > 0 && <span className="badge rounded-pill bg-warning text-dark ms-auto">{unread}</span>}
    </NavLink>
  );
}
