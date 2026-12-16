import React, { createContext, useContext, useEffect, useState } from "react";
import { getApiBaseUrl } from "../config";
import {
  apiFetch,
  getStoredToken,
  getStoredUser,
  storeSession,
} from "../api";

const AuthContext = createContext(null);

/**
 * Self-hosted replacement for Auth0's Auth0Provider.
 *
 * Exposes the same surface the app already consumed from `useAuth0()`
 * (isLoading, error, user, isAuthenticated) plus `login` and `logout`.
 * The JWT + user record are kept in localStorage so the session survives a
 * refresh; a stored token without a stored user is rehydrated via
 * GET /api/auth/me.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Bootstrap: restore any stored session on first load.
  useEffect(() => {
    let isMounted = true;

    const bootstrap = async () => {
      const token = getStoredToken();
      if (!token) {
        if (isMounted) setIsLoading(false);
        return;
      }

      const storedUser = getStoredUser();
      if (storedUser) {
        if (isMounted) {
          setUser(storedUser);
          setIsLoading(false);
        }
        return;
      }

      // Token without a user record (e.g. storage partially cleared):
      // ask the API who we are.
      try {
        const response = await apiFetch("/api/auth/me");
        if (!response.ok) {
          throw new Error(`Token rehydration failed (${response.status})`);
        }
        const body = await response.json();
        if (isMounted && body.user) {
          storeSession(token, body.user);
          setUser(body.user);
        }
      } catch (err) {
        // Bad/expired token or unreachable API: start clean rather than
        // leaving the app stuck in a loading state.
        storeSession(null);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    bootstrap();
    return () => {
      isMounted = false;
    };
  }, []);

  /**
   * Sign in against the API. Returns the signed-in user on success and
   * throws on failure (the error message is also exposed via `error`).
   */
  const login = async (email, password) => {
    setError(null);
    try {
      const response = await fetch(`${getApiBaseUrl()}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message = body.error || "Login failed";
        setError(message);
        throw new Error(message);
      }

      storeSession(body.token, body.user);
      setUser(body.user);
      return body.user;
    } catch (err) {
      if (!err.message || err.message === "Failed to fetch") {
        setError("Could not reach the server. Please try again.");
        throw new Error("Could not reach the server. Please try again.");
      }
      throw err;
    }
  };

  /** Clear the session and return to the home page. */
  const logout = () => {
    storeSession(null);
    setUser(null);
  };

  const value = {
    user,
    isLoading,
    error,
    isAuthenticated: !!user,
    login,
    logout,
    getToken: getStoredToken,
  };

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};