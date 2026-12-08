// overviewApi.js — the manager's home screen.
import { api } from "./api";

export const getOverview = () => api.get("/api/overview");
