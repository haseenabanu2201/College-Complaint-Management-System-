import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || "/api";

export const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const url = original?.url || "";
    const isAuthCall = url.includes("/auth/login") || url.includes("/auth/refresh");

    if (status !== 401 || !original || original._retry || isAuthCall) {
      return Promise.reject(error);
    }

    const refresh = localStorage.getItem("refresh");
    if (!refresh) {
      return Promise.reject(error);
    }

    original._retry = true;
    try {
      refreshPromise =
        refreshPromise ||
        axios
          .post(`${baseURL}/auth/refresh/`, { refresh })
          .finally(() => {
            refreshPromise = null;
          });
      const { data } = await refreshPromise;
      localStorage.setItem("access", data.access);
      original.headers.Authorization = `Bearer ${data.access}`;
      return api(original);
    } catch (refreshError) {
      localStorage.removeItem("access");
      localStorage.removeItem("refresh");
      if (!window.location.pathname.startsWith("/login")) {
        window.location.assign("/login");
      }
      return Promise.reject(refreshError);
    }
  },
);

export function errorMessage(error) {
  if (!error?.response) {
    return "Cannot reach the server. Start the Django backend on port 8000.";
  }
  const data = error.response.data;
  if (!data) {
    return "The request could not be completed.";
  }
  if (typeof data.detail === "string") {
    return data.detail;
  }
  if (typeof data === "object") {
    const parts = Object.entries(data).map(([key, value]) => {
      const text = Array.isArray(value) ? value.join(" ") : String(value);
      if (key === "detail" || key === "non_field_errors") {
        return text;
      }
      return text;
    });
    if (parts.length) {
      return parts.join(" ");
    }
  }
  return "The request could not be completed.";
}

export function fieldErrors(error) {
  const data = error?.response?.data;
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return {};
  }
  return Object.fromEntries(
    Object.entries(data)
      .filter(([key]) => key !== "detail")
      .map(([key, value]) => [key, Array.isArray(value) ? value.join(" ") : String(value)]),
  );
}
