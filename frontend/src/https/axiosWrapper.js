// frontend/src/https/axiosWrapper.js
import axios from "axios";
import { clearSession, getToken } from "../utils/session";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const axiosWrapper = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// ✅ IMPORTANT: Add token to every request
axiosWrapper.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(`📤 ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401 errors
axiosWrapper.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.log("401 Unauthorized - clearing session");
      clearSession();
      // Don't redirect immediately, let the component handle it
    }
    // An admin disabled this account
    if (error.response?.status === 403 && error.response?.data?.code === "ACCOUNT_DISABLED") {
      clearSession();
    }
    return Promise.reject(error);
  }
);