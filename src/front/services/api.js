// api.js — the ONE place that talks to Flask.
//
// Every request:
//   - goes to VITE_BACKEND_URL
//   - sends JSON
//   - carries the login token ("Authorization: Bearer ...")
//   - turns an error answer into an ApiError with .message, .status, .field
//     (field = the input the error is about, e.g. "card_total")
const BASE_URL = (import.meta.env.VITE_BACKEND_URL || "").replace(/\/+$/, "");

let authToken = null;
let onUnauthorized = () => {};

export function setAuthToken(token) {
  authToken = token;
}

export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

export class ApiError extends Error {
  constructor(message, status, field) {
    super(message);
    this.status = status;
    this.field = field ?? null;
  }
}

export async function request(method, path, body) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  let response;
  try {
    response = await fetch(BASE_URL + path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      "Can't reach the server. Check your connection and try again.",
      0,
    );
  }

  if (response.status === 204) return null; // "No Content" (e.g. after a delete)

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // 401 with a token = the session is over (expired or account disabled).
    if (response.status === 401 && authToken) onUnauthorized();
    throw new ApiError(
      data?.msg || `Something went wrong (${response.status}).`,
      response.status,
      data?.field,
    );
  }
  return data;
}

// "?page=2&status=draft" from { page: 2, status: "draft" }. Empty values are skipped.
export function toQuery(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "")
      query.append(key, value);
  });
  const text = query.toString();
  return text ? `?${text}` : "";
}

export const api = {
  get: (path) => request("GET", path),
  post: (path, body = {}) => request("POST", path, body),
  put: (path, body = {}) => request("PUT", path, body),
  del: (path) => request("DELETE", path),
};
