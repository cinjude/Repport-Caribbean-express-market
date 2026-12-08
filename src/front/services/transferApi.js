// transferApi.js — the money transfer daily close:
// the day, company entries, bills, advances and refunds.
import { api, toQuery } from "./api";

const DAYS = "/api/transfer-days";

// The day
export const openTodayDay = () => api.post(`${DAYS}/today`);
export const listDays = (params) => api.get(`${DAYS}${toQuery(params)}`);
export const getDay = (id) => api.get(`${DAYS}/${id}`);
export const updateDay = (id, data) => api.put(`${DAYS}/${id}`, data); // coins, change_fund, note
export const closeDay = (id) => api.post(`${DAYS}/${id}/close`);
export const reopenDay = (id, reason) =>
  api.post(`${DAYS}/${id}/reopen`, { reason });
export const reviewDay = (id) => api.post(`${DAYS}/${id}/review`);
export const getDayHistory = (id) => api.get(`${DAYS}/${id}/history`);

// Company columns
export const updateEntry = (dayId, entryId, data) =>
  api.put(`${DAYS}/${dayId}/entries/${entryId}`, data);

// Cash count
export const updateDayBills = (dayId, bills) =>
  api.put(`${DAYS}/${dayId}/bills`, { bills });
export const addAdvance = (dayId, data) =>
  api.post(`${DAYS}/${dayId}/advances`, data);
export const deleteAdvance = (advanceId) =>
  api.del(`/api/advances/${advanceId}`);

// Refunds
export const getRefundReasons = () => api.get("/api/refund-reasons");
export const createRefund = (dayId, data) =>
  api.post(`${DAYS}/${dayId}/refunds`, data);
export const updateRefund = (refundId, data) =>
  api.put(`/api/refunds/${refundId}`, data);
export const voidRefund = (refundId, reason) =>
  api.post(`/api/refunds/${refundId}/void`, { reason });
