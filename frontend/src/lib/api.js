import { useEffect, useState } from 'react';
import axios from 'axios';

/**
 * Shared API client + lightweight auth store for HQ2CL.
 *
 * - `api` is an axios instance that attaches the bearer token to every request.
 * - Login/register responses store `{ token, user }` in localStorage.
 * - `useAuth()` re-renders any component when the session changes.
 */

const TOKEN_KEY = 'hq2cl_token';
const USER_KEY = 'hq2cl_user';
const AUTH_EVENT = 'hq2cl-auth-changed';

// ── Session storage ───────────────────────────────────────────────────────────

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch {
    return null;
  }
}

function emit() {
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function setSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  emit();
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  emit();
}

// ── Axios instance ────────────────────────────────────────────────────────────

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '' });

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Token expired/invalid → drop the session so the UI can prompt for login.
    if (error.response?.status === 401 && getToken()) {
      clearSession();
    }
    return Promise.reject(error);
  }
);

// ── React hook ────────────────────────────────────────────────────────────────

export function useAuth() {
  const [user, setUser] = useState(getStoredUser());

  useEffect(() => {
    const sync = () => setUser(getStoredUser());
    window.addEventListener(AUTH_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(AUTH_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return { user, isAuthenticated: Boolean(user) };
}

/** Build an <img> URL for a stored GridFS scan (token passed as query param). */
export function historyImageUrl(analysisId) {
  const token = getToken();
  return `/api/history/${analysisId}/image${token ? `?token=${encodeURIComponent(token)}` : ''}`;
}

export default api;
