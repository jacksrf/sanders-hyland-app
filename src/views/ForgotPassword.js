import React, { useState } from "react";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Link } from "react-router-dom";
import { requestPasswordReset } from "../api";
import {
  AuthCard,
  ErrorText,
  Field,
  NoticeText,
  inputStyle,
} from "../components/AuthCard";

/**
 * Asks the API to email a password reset link. The answer is the same
 * whether or not the email has an account.
 */
const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sentMessage, setSentMessage] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const body = await requestPasswordReset(email.trim());
      setSentMessage(body.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard title="Reset your password">
      {sentMessage ? (
        <>
          <NoticeText>{sentMessage}</NoticeText>
          <p>The link expires in 1 hour. Check your spam folder if it doesn't arrive.</p>
          <Link to="/login">Back to sign in</Link>
        </>
      ) : (
        <form onSubmit={handleSubmit}>
          <p>Enter your email and we'll send you a link to choose a new password.</p>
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
          <ErrorText>{error}</ErrorText>
          <Button
            type="submit"
            label={submitting ? "Sending..." : "Send reset link"}
            disabled={submitting}
            style={inputStyle}
          />
          <p style={{ marginTop: "1rem", textAlign: "center" }}>
            <Link to="/login">Back to sign in</Link>
          </p>
        </form>
      )}
    </AuthCard>
  );
};

export default ForgotPassword;
