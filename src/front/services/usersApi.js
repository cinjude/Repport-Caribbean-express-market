// usersApi.js — staff accounts (manager only).
import { api, toQuery } from "./api";

export const listUsers = (params) => api.get(`/api/users${toQuery(params)}`);
export const createUser = (data) => api.post("/api/users", data);
export const updateUser = (id, data) => api.put(`/api/users/${id}`, data);
export const getUserHistory = (id) => api.get(`/api/users/${id}/history`);
