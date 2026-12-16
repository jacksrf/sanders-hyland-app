import React, { useState } from "react";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Link, useHistory, useLocation } from "react-router-dom";
import { resetPassword } from "../api";
import {
  AuthCard,
  ErrorText,
  Field,
  inputStyle,
} from "../components/AuthCard";

const MIN_PASSWORD_LENGTH = 8;

/**
 * Landing page for the emailed reset link (/reset-password?token=...).
 * Sets the new password, then sends the user to sign in.
 */
const ResetPassword = () => {
  const history = useHistory();
  const location = useLocation();
  const token = new URLSearchParams(location.search).get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (!token) {
    return (
      <AuthCard title="Choose a new password">
        <ErrorText>This reset link is incomplete. Request a new one.</ErrorText>
        <Link to="/forgot-password">Request a new link</Link>
      </AuthCard>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (password !== confirm) {
      setError("The passwords don't match.");
      return;
    }
    setSubmitting(true);
    try {
      const body = await resetPassword(token, password);
      history.replace("/login", { message: body.message });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <AuthCard title="Choose a new password">
      <form onSubmit={handleSubmit}>
        <Field id="password" label="New password">
          <InputText
            id="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoFocus
            style={inputStyle}
          />
        </Field>
        <Field id="confirm" label="Confirm new password">
          <InputText
            id="confirm"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
            style={inputStyle}
          />
        </Field>
        <p style={{ color: "#666", fontSize: ".9rem" }}>
          At least {MIN_PASSWORD_LENGTH} characters.
        </p>
        <ErrorText>{error}</ErrorText>
        <Button
          type="submit"
          label={submitting ? "Saving..." : "Save new password"}
          disabled={submitting}
          style={inputStyle}
        />
        <p style={{ marginTop: "1rem", textAlign: "center" }}>
          <Link to="/forgot-password">Request a new link</Link>
        </p>
      </form>
    </AuthCard>
  );
};

export default ResetPassword;
