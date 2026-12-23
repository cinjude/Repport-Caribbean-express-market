
import { createContext, useContext, useEffect, useReducer } from "react";
import storeReducer, { initialStore } from "../store";
import { setAuthToken, setUnauthorizedHandler } from "../services/api";
import { clearSession, saveSession } from "../utils/storage";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [store, dispatch] = useReducer(storeReducer, null, initialStore);


  setAuthToken(store.token);

  setUnauthorizedHandler(() => dispatch({ type: "logout" }));


  useEffect(() => {
    if (store.token) saveSession(store.token, store.user);
    else clearSession();
  }, [store.token, store.user]);

  return <StoreContext.Provider value={{ store, dispatch }}>{children}</StoreContext.Provider>;
}

export default function useGlobalReducer() {
  return useContext(StoreContext);
}
