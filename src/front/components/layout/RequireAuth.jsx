// RequireAuth.jsx — a "door guard" around a page.
//
//   <RequireAuth>...</RequireAuth>                       signed in?
//   <RequireAuth roles={["manager"]}>...</RequireAuth>   signed in AND manager?
import { Navigate, useLocation } from "react-router-dom";
import useGlobalReducer from "../../hooks/useGlobalReducer";
import { ROLE_HOME } from "../../utils/roles";

export default function RequireAuth({ roles, children }) {
  const { store } = useGlobalReducer();
  const location = useLocation();

  if (!store.token || !store.user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (roles && !roles.includes(store.user.role)) {
    // Signed in, but not allowed here: back to their own home screen.
    return <Navigate to={ROLE_HOME[store.user.role] ?? "/login"} replace />;
  }
  return children;
}
