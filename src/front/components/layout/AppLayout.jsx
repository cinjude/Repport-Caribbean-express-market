
import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import useGlobalReducer from "../../hooks/useGlobalReducer";
import useRefreshUnread from "../../hooks/useRefreshUnread";
import { getMe } from "../../services/authApi";

const UNREAD_EVERY_MS = 60_000;

export default function AppLayout() {
  const { dispatch } = useGlobalReducer();
  const refreshUnread = useRefreshUnread();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);


  useEffect(() => {
    getMe().then((user) => dispatch({ type: "set_user", user })).catch(() => { });
  }, [dispatch]);


  useEffect(() => {
    refreshUnread();
    const timer = setInterval(refreshUnread, UNREAD_EVERY_MS);
    return () => clearInterval(timer);
  }, [refreshUnread]);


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
