import { APP_ID, getApiBaseUrl } from "./config";

export const AUTH_TOKEN_STORAGE_KEY = "sh_auth_token";
export const AUTH_USER_STORAGE_KEY = "sh_auth_user";

/**
 * Read the session token issued by the API after sign-in, if one is stored.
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

const UNREACHABLE = "Could not reach the server. Please try again.";

/**
 * POST JSON to an auth endpoint. Resolves to the parsed body on success and
 * throws an Error carrying the API's message (or a network message) otherwise.
 */
async function postAuth(path, payload) {
  let response;
  try {
    response = await apiFetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    throw new Error(UNREACHABLE);
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body.error || "Something went wrong. Please try again.");
  }
  return body;
}

/** Ask the API to email a password reset link for this site. */
export function requestPasswordReset(email) {
  return postAuth("/api/auth/forgot-password", { email, app: APP_ID });
}

/** Set a new password using the token from a reset link. */
export function resetPassword(token, password) {
  return postAuth("/api/auth/reset-password", { token, password });
}

/** Sign in; resolves to `{ token, expiresAt, user }`. */
export function signIn(email, password) {
  return postAuth("/api/auth/login", { email, password, app: APP_ID });
}

/** End the current session on the server. Never throws. */
export async function signOut() {
  if (!getStoredToken()) return;
  try {
    await apiFetch("/api/auth/logout", { method: "POST" });
  } catch (err) {
    // Offline: the session still expires on its own.
  }
}
