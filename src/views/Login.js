import React, { useState } from "react";
import { Card } from "primereact/card";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { useHistory, useLocation, Redirect } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

import "primeicons/primeicons.css";
import "primereact/resources/themes/lara-light-indigo/theme.css";
import "primereact/resources/primereact.min.css";

/**
 * Sign-in page for the self-hosted auth flow. After a successful login the
 * user is sent back to where they were headed (stored by RequireAuth in
 * location.state.from), or to the home page.
 */
const Login = () => {
  const { login, error, isAuthenticated } = useAuth();
  const history = useHistory();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  if (isAuthenticated) {
    return <Redirect to="/" />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      const redirectTo =
        (location.state && location.state.from) || "/";
      history.replace(redirectTo);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const displayedError = formError || error;

  return (
    <div className="login-page p-grid p-justify-center">
      <div className="p-col-12 p-md-6 p-lg-4">
        <Card title="Contractor Sign In">
          <form onSubmit={handleSubmit}>
            <div className="p-field" style={{ marginBottom: "1rem" }}>
              <label htmlFor="email" style={{ display: "block", marginBottom: ".25rem" }}>
                Email
              </label>
              <InputText
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
                style={{ width: "100%" }}
              />
            </div>
            <div className="p-field" style={{ marginBottom: "1rem" }}>
              <label htmlFor="password" style={{ display: "block", marginBottom: ".25rem" }}>
                Password
              </label>
              <InputText
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ width: "100%" }}
              />
            </div>
            {displayedError && (
              <p style={{ color: "#b00020", marginBottom: "1rem" }}>
                {displayedError}
              </p>
            )}
            <Button
              type="submit"
              label={submitting ? "Signing in..." : "Sign in"}
              disabled={submitting}
              style={{ width: "100%" }}
            />
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Login;