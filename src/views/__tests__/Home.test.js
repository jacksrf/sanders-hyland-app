import React from "react";
import ReactDOM from "react-dom";
import { AuthProvider } from "../../auth/AuthContext";
import Home from "../Home";

it("renders", () => {
  const div = document.createElement("div");
  ReactDOM.render(
    <AuthProvider>
      <Home />
    </AuthProvider>,
    div
  );
});
