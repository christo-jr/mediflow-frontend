const API_BASE_URL = 'http://localhost:8080';
const AUTH_STORAGE_KEY = 'mediflow_auth';

export function getStoredAuth() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(authData) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
}

export function clearStoredAuth() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

export class ApiError extends Error {
  constructor({ message, status, details = [], path = '', raw = null }) {
    super(message || `Request failed with status ${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.details = Array.isArray(details) ? details : [];
    this.path = path;
    this.raw = raw;
  }
}

export async function apiRequest(endpoint, { method = 'GET', body, headers = {}, skipAuth = false } = {}) {
  const auth = getStoredAuth();
  const finalHeaders = { ...headers };

  if (!(body instanceof FormData) && body !== undefined && !finalHeaders['Content-Type']) {
    finalHeaders['Content-Type'] = 'application/json';
  }

  if (!skipAuth && auth?.token) {
    finalHeaders.Authorization = `Bearer ${auth.token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: finalHeaders,
    body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
  });

  const contentType = response.headers.get('content-type') || '';
  let data = null;

  if (contentType.includes('application/json')) {
    data = await response.json().catch(() => null);
  } else {
    const text = await response.text().catch(() => '');
    data = text ? { message: text } : null;
  }

  if (!response.ok) {
    if (response.status === 401 && !skipAuth) {
      clearStoredAuth();
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }

    throw new ApiError({
      message: data?.message || data?.error || `HTTP ${response.status}`,
      status: response.status,
      details: data?.details || [],
      path: data?.path || endpoint,
      raw: data,
    });
  }

  return data;
}