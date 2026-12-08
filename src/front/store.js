import { loadSession } from "./utils/storage";

export const initialStore = () => {
  const saved = loadSession();
  return {
    token: saved?.token ?? null,
    user: saved?.user ?? null,
    transferDayId: null,
    unreadNotes: 0,
  };
};

export default function storeReducer(store, action = {}) {
  switch (action.type) {
    case "login":
      return {
        ...store,
        token: action.token,
        user: action.user,
        transferDayId: null,
        unreadNotes: 0,
      };

    case "set_user":
      return { ...store, user: action.user };

    case "logout":
      return { token: null, user: null, transferDayId: null, unreadNotes: 0 };

    case "set_transfer_day":
      return { ...store, transferDayId: action.dayId };

    case "set_unread_notes":
      return { ...store, unreadNotes: action.count };

    default:
      throw Error("Unknown action: " + action.type);
  }
}
