import { getApiBaseUrl } from "./config";

export const AUTH_TOKEN_STORAGE_KEY = "sh_auth_token";
export const AUTH_USER_STORAGE_KEY = "sh_auth_user";

/**
 * Read the JWT issued by the API after login, if one is stored.
 */
export function getStoredToken() {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  } catch (err) {
    return null;
  }
}

/**
 * Persist (or clear) the auth session. `null` clears both entries.
 */
export function storeSession(token, user) {
  try {
    if (token && user) {
      window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
      window.localStorage.setItem(
        AUTH_USER_STORAGE_KEY,
        JSON.stringify(user)
      );
    } else {
      window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
      window.localStorage.removeItem(AUTH_USER_STORAGE_KEY);
    }
  } catch (err) {
    // Private browsing / storage quota: session just won't survive a refresh.
  }
}

/**
 * Read the stored user record, or null when absent/corrupt.
 */
export function getStoredUser() {
  try {
    const raw = window.localStorage.getItem(AUTH_USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

/**
 * Fetch helper for the backend API. Prefixes relative paths with the API
 * base URL and attaches the bearer token when the user is signed in.
 * Request options pass straight through, so FormData uploads keep working
 * (no Content-Type is forced).
 */
export async function apiFetch(path, options = {}) {
  const url = path.startsWith("http") ? path : `${getApiBaseUrl()}${path}`;
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  return fetch(url, { ...options, headers });
}