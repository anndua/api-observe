import axios, { type AxiosError, type AxiosRequestConfig } from "axios";


const baseURL = "http://localhost:8000";

const authClient = axios.create({
  baseURL,
});

// Attach access token
authClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let refreshSubscribers: Array<(token: string) => void> = [];

function subscribeTokenRefresh(cb: (token: string) => void) {
  refreshSubscribers.push(cb);
}

function notifySubscribers(newToken: string) {
  refreshSubscribers.forEach((cb) => cb(newToken));
  refreshSubscribers = [];
}

async function refreshAccessToken() {
  const refreshToken = localStorage.getItem("refresh_token");
  if (!refreshToken) {
    throw new Error("Missing refresh_token");
  }

  const response = await axios.post(`${baseURL}/auth/refresh`, refreshToken, {
    headers: {
      "Content-Type": "text/plain",
    },
  });

  const newAccessToken = response.data.access_token;
  if (!newAccessToken) throw new Error("No access_token in refresh response");

  localStorage.setItem("token", newAccessToken);
  return newAccessToken;
}

function clearAuthAndRedirect() {
  localStorage.removeItem("token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("project_id");
  localStorage.removeItem("project_name");
  localStorage.removeItem("api_key");
  window.location.href = "/login";
}

authClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    // Only handle auth errors for axios requests
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        if (isRefreshing) {
          const newToken: string = await new Promise((resolve) => {
            subscribeTokenRefresh(resolve);
          });
          originalRequest.headers = originalRequest.headers ?? {};
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return authClient(originalRequest);
        }

        isRefreshing = true;
        const newToken = await refreshAccessToken();
        notifySubscribers(newToken);

        originalRequest.headers = originalRequest.headers ?? {};
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return authClient(originalRequest);
      } catch {
        clearAuthAndRedirect();
        return Promise.reject(error);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default authClient;

