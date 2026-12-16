import React from "react";
import { Card } from "primereact/card";

import "primeicons/primeicons.css";
import "primereact/resources/themes/lara-light-indigo/theme.css";
import "primereact/resources/primereact.min.css";

/**
 * Centered card shared by the sign-in, forgot-password and reset-password
 * pages, plus the small pieces they all use.
 */
export const AuthCard = ({ title, children }) => (
  <div className="login-page p-grid p-justify-center">
    <div className="p-col-12 p-md-6 p-lg-4">
      <Card title={title}>{children}</Card>
    </div>
  </div>
);

export const Field = ({ id, label, children }) => (
  <div className="p-field" style={{ marginBottom: "1rem" }}>
    <label htmlFor={id} style={{ display: "block", marginBottom: ".25rem" }}>
      {label}
    </label>
    {children}
  </div>
);

export const ErrorText = ({ children }) =>
  children ? (
    <p role="alert" style={{ color: "#b00020", marginBottom: "1rem" }}>
      {children}
    </p>
  ) : null;

export const NoticeText = ({ children }) =>
  children ? (
    <p role="status" style={{ color: "#1e6b34", marginBottom: "1rem" }}>
      {children}
    </p>
  ) : null;

export const inputStyle = { width: "100%" };
