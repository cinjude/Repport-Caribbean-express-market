// useGlobalReducer.jsx — shares the store with every component.
//
//   const { store, dispatch } = useGlobalReducer();
//   store.user.name
//   dispatch({ type: "logout" })
import { createContext, useContext, useEffect, useReducer } from "react";
import storeReducer, { initialStore } from "../store";
import { setAuthToken, setUnauthorizedHandler } from "../services/api";
import { clearSession, saveSession } from "../utils/storage";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [store, dispatch] = useReducer(storeReducer, null, initialStore);

  // Give the token to the API helper right away (not in an effect), so the
  // very first request after login already carries it.
  setAuthToken(store.token);
  // If the server answers 401 (token expired, account disabled) → sign out.
  setUnauthorizedHandler(() => dispatch({ type: "logout" }));

  // Remember the session in the browser, or forget it on logout.
  useEffect(() => {
    if (store.token) saveSession(store.token, store.user);
    else clearSession();
  }, [store.token, store.user]);

  return <StoreContext.Provider value={{ store, dispatch }}>{children}</StoreContext.Provider>;
}

export default function useGlobalReducer() {
  return useContext(StoreContext);
}
