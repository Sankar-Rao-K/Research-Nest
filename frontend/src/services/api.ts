import axios from "axios";
import { STORAGE_KEYS } from "@/constants";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "/api",
  // NOTE: Do NOT set Content-Type here.
  // Axios auto-sets "application/json" for objects and
  // "multipart/form-data; boundary=..." for FormData.
  // Hardcoding it here breaks all file uploads.
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error?.response?.status;
    if (status === 401) {
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);