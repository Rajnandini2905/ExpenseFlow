import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const STATE_CHANGING_METHODS = new Set(['post', 'put', 'patch', 'delete']);

function readCookie(name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

let csrfRequest = null;

export async function ensureCsrfToken(force = false) {
  const existing = readCookie('csrf_token');
  if (existing && !force) return existing;

  if (!csrfRequest) {
    csrfRequest = axios
      .get(`${API_BASE_URL}/auth/csrf`, { withCredentials: true, timeout: 10000 })
      .then((res) => res.data?.csrfToken || readCookie('csrf_token'))
      .finally(() => {
        csrfRequest = null;
      });
  }

  return csrfRequest;
}

api.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();
  if (STATE_CHANGING_METHODS.has(method)) {
    let token = readCookie('csrf_token');
    if (!token) {
      try {
        token = await ensureCsrfToken();
      } catch {
        // Proceed and let the server return a clear error if unreachable
      }
    }
    if (token) {
      config.headers['X-CSRF-Token'] = token;
    }
  }
  return config;
});

// Refresh CSRF token once if server rejects a stale/missing token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const isCsrfError =
      error?.response?.status === 403 &&
      typeof error?.response?.data?.message === 'string' &&
      error.response.data.message.toLowerCase().includes('csrf');

    if (original && isCsrfError && !original._csrfRetried) {
      original._csrfRetried = true;
      try {
        const freshToken = await ensureCsrfToken(true);
        if (freshToken) {
          original.headers = original.headers || {};
          original.headers['X-CSRF-Token'] = freshToken;
          return api(original);
        }
      } catch {
        // Fall through to original error
      }
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.response?.data?.errors?.length) {
    return error.response.data.errors[0].message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Please check if the backend server is running.';
  }
  if (error?.message === 'Network Error') {
    return 'Unable to reach the server. Please make sure the backend API is running.';
  }
  return fallback;
}

export default api;
