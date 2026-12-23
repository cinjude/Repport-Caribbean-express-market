
import { Navigate } from "react-router-dom";
import useGlobalReducer from "../hooks/useGlobalReducer";
import { ROLE_HOME } from "../utils/roles";

export default function HomeRedirect() {
  const { store } = useGlobalReducer();
  return <Navigate to={ROLE_HOME[store.user.role] ?? "/login"} replace />;
}
