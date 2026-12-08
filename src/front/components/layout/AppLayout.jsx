// AppLayout.jsx — the frame around every screen after sign-in.
//
//   Computer (lg and up):  [ sidebar | page ]
//   Phone / tablet:        [ top bar with ☰ ]
//                          [ page            ]   ☰ slides the menu in
import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import useGlobalReducer from "../../hooks/useGlobalReducer";
import useRefreshUnread from "../../hooks/useRefreshUnread";
import { getMe } from "../../services/authApi";

const UNREAD_EVERY_MS = 60_000; // check for new shift notes every minute

export default function AppLayout() {
  const { dispatch } = useGlobalReducer();
  const refreshUnread = useRefreshUnread();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false); // phone menu

  // Refresh "who am I" once: the manager may have changed my name or role.
  useEffect(() => {
    getMe().then((user) => dispatch({ type: "set_user", user })).catch(() => { });
  }, [dispatch]);

  // Keep the unread-notes badge up to date.
  useEffect(() => {
    refreshUnread();
    const timer = setInterval(refreshUnread, UNREAD_EVERY_MS);
    return () => clearInterval(timer);
  }, [refreshUnread]);

  // On a phone: close the menu after choosing a screen.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <div className="d-lg-flex min-vh-100">
      <TopBar onOpenMenu={() => setMenuOpen(true)} />
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <main className="flex-grow-1 px-3 py-4 p-md-4 p-xl-5" style={{ minWidth: 0 }}>
        <Outlet />
      </main>
    </div>
  );
}
