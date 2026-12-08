// notesApi.js — shift notes between the manager and the staff.
import { api, toQuery } from "./api";

const BASE = "/api/shift-notes";

export const listThreads = (params) => api.get(`${BASE}${toQuery(params)}`);
export const getUnreadCount = () => api.get(`${BASE}/unread-count`);
export const createNote = (data) => api.post(BASE, data); // manager only
export const getThread = (id) => api.get(`${BASE}/${id}`);
export const replyToThread = (id, text) =>
  api.post(`${BASE}/${id}/replies`, { text });
export const markThreadRead = (id) => api.post(`${BASE}/${id}/read`);
