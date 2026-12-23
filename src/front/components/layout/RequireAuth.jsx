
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

    return <Navigate to={ROLE_HOME[store.user.role] ?? "/login"} replace />;
  }
  return children;
}
