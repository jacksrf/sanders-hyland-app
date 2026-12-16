import React, { createContext, useContext, useEffect, useState } from "react";
import {
  apiFetch,
  getStoredToken,
  getStoredUser,
  signIn,
  signOut,
  storeSession,
} from "../api";

const AuthContext = createContext(null);

/**
 * Self-hosted replacement for Auth0's Auth0Provider.
 *
 * Sessions live on the server (MongoDB). The browser keeps the session token
 * and the signed-in user in localStorage so a refresh stays signed in, and
 * checks the token with GET /api/auth/me on load: an expired or signed-out
 * session sends the user back to the sign-in page.
 *
 * Exposes the surface the app consumed from `useAuth0()` (isLoading, user,
 * isAuthenticated) plus `login` and `logout`.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // On first load, check any stored session with the server.
  useEffect(() => {
    let isMounted = true;

    const bootstrap = async () => {
      const token = getStoredToken();
      if (!token) {
        if (isMounted) setIsLoading(false);
        return;
      }

      const storedUser = getStoredUser();
      try {
        const response = await apiFetch("/api/auth/me");
        if (response.ok) {
          const body = await response.json();
          storeSession(token, body.user);
          if (isMounted) setUser(body.user);
        } else if (response.status === 401) {
          // Expired, signed out elsewhere, or password reset: sign in again.
          storeSession(null);
        } else if (storedUser && isMounted) {
          // Server trouble: keep working with the stored session.
          setUser(storedUser);
        }
      } catch (err) {
        // Offline or unreachable: keep working with the stored session.
        if (storedUser && isMounted) setUser(storedUser);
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
   * Sign in against the API. Resolves to the signed-in user, or throws an
   * Error whose message can be shown to the user.
   */
  const login = async (email, password) => {
    const body = await signIn(email, password);
    storeSession(body.token, body.user);
    setUser(body.user);
    return body.user;
  };

  /** End the session on the server and forget it here. */
  const logout = async () => {
    await signOut();
    storeSession(null);
    setUser(null);
  };

  const value = {
    user,
    isLoading,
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
