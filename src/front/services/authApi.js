// authApi.js — sign in and "who am I".
import { api } from "./api";

export const login = (username, password) =>
  api.post("/api/auth/login", { username, password });
export const getMe = () => api.get("/api/auth/me");
