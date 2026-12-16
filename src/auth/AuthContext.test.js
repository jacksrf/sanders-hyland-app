import React from "react";
import { render, screen, waitFor, act } from "@testing-library/react";
import fetchMock from "jest-fetch-mock";
import { MemoryRouter, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthContext";
import { storeSession } from "../api";
import RequireAuth from "../components/RequireAuth";

fetchMock.enableMocks();

beforeEach(() => {
  fetchMock.resetMocks();
  window.localStorage.clear();
});

function LoginProbe({ onReady }) {
  const auth = useAuth();
  onReady(auth);
  return null;
}

describe("AuthProvider.login", () => {
  it("stores the token + user and exposes the user on success", async () => {
    const apiUser = { _id: "u1", email: "c@example.com", role: "contractor" };
    fetchMock.mockResponseOnce(
      JSON.stringify({ token: "jwt-token", user: apiUser }),
      { status: 200 }
    );

    let auth;
    render(
      <AuthProvider>
        <LoginProbe onReady={(a) => (auth = a)} />
      </AuthProvider>
    );

    await waitFor(() => expect(auth.isLoading).toBe(false));

    let returned;
    await act(async () => {
      returned = await auth.login("c@example.com", "secret");
    });

    expect(returned).toEqual(apiUser);
    expect(auth.user).toEqual(apiUser);
    expect(auth.isAuthenticated).toBe(true);
    expect(auth.error).toBe(null);
    expect(
      window.localStorage.getItem("sh_auth_token")
    ).toBe("jwt-token");
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/api/auth/login"),
      expect.objectContaining({ method: "POST" })
    );
  });

  it("surfaces the API error message on failure", async () => {
    fetchMock.mockResponseOnce(
      JSON.stringify({ error: "Invalid email or password" }),
      { status: 401 }
    );

    let auth;
    render(
      <AuthProvider>
        <LoginProbe onReady={(a) => (auth = a)} />
      </AuthProvider>
    );

    await waitFor(() => expect(auth.isLoading).toBe(false));

    await act(async () => {
      await expect(auth.login("c@example.com", "wrong")).rejects.toThrow(
        "Invalid email or password"
      );
    });

    expect(auth.isAuthenticated).toBe(false);
    expect(window.localStorage.getItem("sh_auth_token")).toBe(null);
  });
});

describe("AuthProvider bootstrap", () => {
  it("restores a stored session without calling the API", async () => {
    storeSession("stored-token", { _id: "u2", email: "s@example.com" });

    let auth;
    render(
      <AuthProvider>
        <LoginProbe onReady={(a) => (auth = a)} />
      </AuthProvider>
    );

    await waitFor(() => expect(auth.isLoading).toBe(false));

    expect(auth.isAuthenticated).toBe(true);
    expect(auth.user.email).toBe("s@example.com");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("clears an invalid stored token via /api/auth/me", async () => {
    window.localStorage.setItem("sh_auth_token", "expired-token");

    fetchMock.mockResponseOnce(
      JSON.stringify({ error: "Invalid or expired token" }),
      { status: 401 }
    );

    let auth;
    render(
      <AuthProvider>
        <LoginProbe onReady={(a) => (auth = a)} />
      </AuthProvider>
    );

    await waitFor(() => expect(auth.isLoading).toBe(false));

    expect(auth.isAuthenticated).toBe(false);
    expect(
      window.localStorage.getItem("sh_auth_token")
    ).toBe(null);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/api/auth/me"),
      expect.anything()
    );
  });
});

describe("RequireAuth", () => {
  it("renders the wrapped view when signed in", async () => {
    storeSession("token", { _id: "u3", email: "in@example.com" });
    const Guarded = RequireAuth(() => <div>protected content</div>);

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={["/lien-form"]}>
          <Route path="/lien-form" render={() => <Guarded />} />
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() =>
      expect(screen.getByText("protected content")).toBeTruthy()
    );
  });

  it("redirects to /login when signed out", async () => {
    const Guarded = RequireAuth(() => <div>protected content</div>);

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={["/lien-form"]}>
          <Route path="/login">
            <div>the login page</div>
          </Route>
          <Route path="/lien-form" render={() => <Guarded />} />
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() =>
      expect(screen.getByText("the login page")).toBeTruthy()
    );
  });
});