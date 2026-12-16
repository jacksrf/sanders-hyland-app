import React, { useState } from "react";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Link, useHistory, useLocation, Redirect } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import {
  AuthCard,
  ErrorText,
  Field,
  NoticeText,
  inputStyle,
} from "../components/AuthCard";

/**
 * Sign-in page. After a successful sign-in the user is sent back to where
 * they were headed (stored by RequireAuth in location.state.from), or to the
 * home page. The reset-password page sends people here with a message.
 */
const Login = () => {
  const { login, isAuthenticated } = useAuth();
  const history = useHistory();
  const location = useLocation();
  const state = location.state || {};
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (isAuthenticated) {
    return <Redirect to={state.from || "/"} />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      history.replace(state.from || "/");
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <AuthCard title="Contractor Sign In">
      <form onSubmit={handleSubmit}>
        <NoticeText>{!error && state.message}</NoticeText>
        <Field id="email" label="Email">
          <InputText
            id="email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
            style={inputStyle}
          />
        </Field>
        <Field id="password" label="Password">
          <InputText
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={inputStyle}
          />
        </Field>
        <ErrorText>{error}</ErrorText>
        <Button
          type="submit"
          label={submitting ? "Signing in..." : "Sign in"}
          disabled={submitting}
          style={inputStyle}
        />
        <p style={{ marginTop: "1rem", textAlign: "center" }}>
          <Link to="/forgot-password">Forgot password?</Link>
        </p>
      </form>
    </AuthCard>
  );
};

export default Login;
