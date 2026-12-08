// registerApi.js — the cashier's register report (Rapport de caisse).
import { api, toQuery } from "./api";

const BASE = "/api/register-reports";

export const openTodayReport = () => api.post(`${BASE}/today`);
export const listReports = (params) => api.get(`${BASE}${toQuery(params)}`);
export const getReport = (id) => api.get(`${BASE}/${id}`);
export const updateReport = (id, data) => api.put(`${BASE}/${id}`, data);
export const updateReportBills = (id, bills) =>
  api.put(`${BASE}/${id}/bills`, { bills });
export const submitReport = (id) => api.post(`${BASE}/${id}/submit`);
export const reopenReport = (id, reason) =>
  api.post(`${BASE}/${id}/reopen`, { reason });
export const reviewReport = (id) => api.post(`${BASE}/${id}/review`);
export const getReportHistory = (id) => api.get(`${BASE}/${id}/history`);
