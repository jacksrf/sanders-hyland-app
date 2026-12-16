import React from "react";
import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import fetchMock from "jest-fetch-mock";
import { MemoryRouter, Route, Switch } from "react-router-dom";
import { AuthProvider } from "../../auth/AuthContext";
import { APP_ID } from "../../config";
import Login from "../Login";
import ForgotPassword from "../ForgotPassword";
import ResetPassword from "../ResetPassword";

fetchMock.enableMocks();

beforeEach(() => {
  fetchMock.resetMocks();
  window.localStorage.clear();
});

function renderAt(path) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <Switch>
          <Route path="/" exact render={() => <div>home page</div>} />
          <Route path="/login" component={Login} />
          <Route path="/forgot-password" component={ForgotPassword} />
          <Route path="/reset-password" component={ResetPassword} />
        </Switch>
      </MemoryRouter>
    </AuthProvider>
  );
}

const type = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const lastBody = () =>
  JSON.parse(fetchMock.mock.calls[fetchMock.mock.calls.length - 1][1].body);

describe("Login page", () => {
  it("shows the API's error and stays on the page", async () => {
    renderAt("/login");
    fetchMock.mockResponseOnce(JSON.stringify({ error: "Invalid email or password" }), {
      status: 401,
    });

    type("Email", "c@example.com");
    type("Password", "wrong");
    fireEvent.click(screen.getByText("Sign in"));

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid email or password");
    expect(screen.getByLabelText("Email")).toBeTruthy();
  });

  it("goes to the home page after signing in", async () => {
    renderAt("/login");
    fetchMock.mockResponseOnce(
      JSON.stringify({ token: "t", user: { _id: "u1", email: "c@example.com" } })
    );

    type("Email", "c@example.com");
    type("Password", "right");
    fireEvent.click(screen.getByText("Sign in"));

    expect(await screen.findByText("home page")).toBeTruthy();
  });

  it("links to the forgot-password page", async () => {
    renderAt("/login");
    fireEvent.click(await screen.findByText("Forgot password?"));
    expect(await screen.findByText("Send reset link")).toBeTruthy();
  });
});

describe("Forgot password page", () => {
  it("sends the email with this site's id and shows the API's answer", async () => {
    renderAt("/forgot-password");
    fetchMock.mockResponseOnce(
      JSON.stringify({ message: "If an account exists for that email, we've sent a link." })
    );

    type("Email", "c@example.com");
    fireEvent.click(screen.getByText("Send reset link"));

    expect(await screen.findByRole("status")).toHaveTextContent("If an account exists");
    expect(lastBody()).toEqual({ email: "c@example.com", app: APP_ID });
  });
});

describe("Reset password page", () => {
  it("explains a link with no token", async () => {
    renderAt("/reset-password");
    expect(await screen.findByRole("alert")).toHaveTextContent("incomplete");
  });

  it("checks length and matching before calling the API", async () => {
    renderAt("/reset-password?token=abc");

    type("New password", "short");
    type("Confirm new password", "short");
    fireEvent.click(screen.getByText("Save new password"));
    expect(await screen.findByRole("alert")).toHaveTextContent("at least 8");

    type("New password", "long-enough-1");
    type("Confirm new password", "long-enough-2");
    fireEvent.click(screen.getByText("Save new password"));
    expect(await screen.findByRole("alert")).toHaveTextContent("don't match");

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("saves the password and sends the user to sign in with a message", async () => {
    renderAt("/reset-password?token=abc");
    fetchMock.mockResponseOnce(
      JSON.stringify({ message: "Your password has been updated. You can sign in now." })
    );

    type("New password", "long-enough-1");
    type("Confirm new password", "long-enough-1");
    fireEvent.click(screen.getByText("Save new password"));

    expect(await screen.findByRole("status")).toHaveTextContent("password has been updated");
    expect(screen.getByText("Sign in")).toBeTruthy();
    expect(lastBody()).toEqual({ token: "abc", password: "long-enough-1" });
  });

  it("shows the API's error for an expired link", async () => {
    renderAt("/reset-password?token=old");
    fetchMock.mockResponseOnce(
      JSON.stringify({ error: "This reset link is invalid or has expired. Request a new one." }),
      { status: 400 }
    );

    type("New password", "long-enough-1");
    type("Confirm new password", "long-enough-1");
    fireEvent.click(screen.getByText("Save new password"));

    expect(await screen.findByRole("alert")).toHaveTextContent("expired");
  });
});
