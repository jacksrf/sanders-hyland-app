import React from "react";
import { render, screen, waitFor, act } from "@testing-library/react";
import fetchMock from "jest-fetch-mock";
import { MemoryRouter, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthContext";
import { AUTH_TOKEN_STORAGE_KEY, getStoredUser, storeSession } from "../api";
import { APP_ID } from "../config";
import RequireAuth from "../components/RequireAuth";

fetchMock.enableMocks();

beforeEach(() => {
  fetchMock.resetMocks();
  window.localStorage.clear();
});

function AuthProbe({ onReady }) {
  onReady(useAuth());
  return null;
}

async function renderProvider() {
  let auth;
  render(
    <AuthProvider>
      <AuthProbe onReady={(a) => (auth = a)} />
    </AuthProvider>
  );
  await waitFor(() => expect(auth.isLoading).toBe(false));
  return () => auth;
}

const lastCall = () => fetchMock.mock.calls[fetchMock.mock.calls.length - 1];

describe("login", () => {
  it("sends this site's id, stores the session and exposes the user", async () => {
    const apiUser = { _id: "u1", email: "c@example.com", role: "contractor" };
    const auth = await renderProvider();
    fetchMock.mockResponseOnce(
      JSON.stringify({ token: "session-token", expiresAt: "2027-01-01", user: apiUser })
    );

    let returned;
    await act(async () => {
      returned = await auth().login("c@example.com", "secret");
    });

    expect(returned).toEqual(apiUser);
    expect(auth().isAuthenticated).toBe(true);
    expect(window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)).toBe("session-token");
    const [url, options] = lastCall();
    expect(url).toMatch(/\/api\/auth\/login$/);
    expect(JSON.parse(options.body)).toEqual({
      email: "c@example.com",
      password: "secret",
      app: APP_ID,
    });
  });

  it("throws the API's message and stays signed out", async () => {
    const auth = await renderProvider();
    fetchMock.mockResponseOnce(JSON.stringify({ error: "Invalid email or password" }), {
      status: 401,
    });

    await act(async () => {
      await expect(auth().login("c@example.com", "wrong")).rejects.toThrow(
        "Invalid email or password"
      );
    });

    expect(auth().isAuthenticated).toBe(false);
    expect(window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)).toBe(null);
  });

  it("reports an unreachable server in plain words", async () => {
    const auth = await renderProvider();
    fetchMock.mockRejectOnce(new TypeError("Failed to fetch"));

    await act(async () => {
      await expect(auth().login("c@example.com", "pw")).rejects.toThrow(
        "Could not reach the server"
      );
    });
  });
});

describe("restoring a stored session", () => {
  it("checks it with /api/auth/me and refreshes the user", async () => {
    storeSession("stored-token", { _id: "u2", email: "old@example.com" });
    fetchMock.mockResponseOnce(
      JSON.stringify({ user: { _id: "u2", email: "new@example.com" } })
    );

    const auth = await renderProvider();

    expect(auth().user.email).toBe("new@example.com");
    expect(getStoredUser().email).toBe("new@example.com");
    const [url, options] = lastCall();
    expect(url).toMatch(/\/api\/auth\/me$/);
    expect(options.headers.get("Authorization")).toBe("Bearer stored-token");
  });

  it("signs out when the server says the session has ended", async () => {
    storeSession("expired-token", { _id: "u2", email: "s@example.com" });
    fetchMock.mockResponseOnce(JSON.stringify({ error: "expired" }), { status: 401 });

    const auth = await renderProvider();

    expect(auth().isAuthenticated).toBe(false);
    expect(window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)).toBe(null);
  });

  it("keeps the stored session when the server can't be reached", async () => {
    storeSession("stored-token", { _id: "u2", email: "s@example.com" });
    fetchMock.mockRejectOnce(new TypeError("Failed to fetch"));

    const auth = await renderProvider();

    expect(auth().isAuthenticated).toBe(true);
    expect(auth().user.email).toBe("s@example.com");
  });

  it("doesn't call the API when there is no stored session", async () => {
    const auth = await renderProvider();
    expect(auth().isAuthenticated).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("logout", () => {
  it("ends the session on the server and clears it locally", async () => {
    storeSession("stored-token", { _id: "u2", email: "s@example.com" });
    fetchMock.mockResponseOnce(JSON.stringify({ user: { _id: "u2" } }));
    const auth = await renderProvider();

    fetchMock.mockResponseOnce("", { status: 204 });
    await act(async () => {
      await auth().logout();
    });

    const [url, options] = lastCall();
    expect(url).toMatch(/\/api\/auth\/logout$/);
    expect(options.method).toBe("POST");
    expect(options.headers.get("Authorization")).toBe("Bearer stored-token");
    expect(auth().isAuthenticated).toBe(false);
    expect(window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)).toBe(null);
  });

  it("still signs out locally when the server can't be reached", async () => {
    storeSession("stored-token", { _id: "u2", email: "s@example.com" });
    fetchMock.mockResponseOnce(JSON.stringify({ user: { _id: "u2" } }));
    const auth = await renderProvider();

    fetchMock.mockRejectOnce(new TypeError("Failed to fetch"));
    await act(async () => {
      await auth().logout();
    });

    expect(auth().isAuthenticated).toBe(false);
  });
});

describe("RequireAuth", () => {
  it("renders the wrapped view when signed in", async () => {
    storeSession("token", { _id: "u3", email: "in@example.com" });
    fetchMock.mockResponseOnce(JSON.stringify({ user: { _id: "u3", email: "in@example.com" } }));
    const Guarded = RequireAuth(() => <div>protected content</div>);

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={["/lien-form"]}>
          <Route path="/lien-form" render={() => <Guarded />} />
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByText("protected content")).toBeTruthy());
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

    await waitFor(() => expect(screen.getByText("the login page")).toBeTruthy());
  });
});
