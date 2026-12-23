import { useCallback } from "react";
import useGlobalReducer from "./useGlobalReducer";
import { getUnreadCount } from "../services/notesApi";

export default function useRefreshUnread() {
  const { dispatch } = useGlobalReducer();
  return useCallback(
    () =>
      getUnreadCount()
        .then((d) => dispatch({ type: "set_unread_notes", count: d.unread }))
        .catch(() => {}),
    [dispatch],
  );
}
