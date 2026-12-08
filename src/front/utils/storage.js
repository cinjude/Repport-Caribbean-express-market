// storage.js — remember the session in the browser (localStorage).
// Wrapped in try/catch: some browsers block storage (private mode).
const KEY = "ce_session";

export function loadSession() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(token, user) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ token, user }));
  } catch {
    /* storage blocked: the user just signs in again next time */
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing to do */
  }
}
