import React from "react";
import { Redirect, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Loading from "./Loading";

/**
 * Gate for protected views — the self-hosted replacement for Auth0's
 * `withAuthenticationRequired`. Renders the wrapped component when signed
 * in; otherwise shows a loading spinner (while the stored session is being
 * restored) and then redirects to /login, remembering where the user was
 * headed so Login can send them back afterwards.
 *
 * Usage: `export default RequireAuth(MyComponent);`
 */
function RequireAuth(WrappedComponent) {
  const RequiresAuth = (props) => {
    const { isLoading, isAuthenticated } = useAuth();
    const location = useLocation();

    if (isLoading) {
      return <Loading />;
    }

    if (!isAuthenticated) {
      return (
        <Redirect
          to={{ pathname: "/login", state: { from: location.pathname } }}
        />
      );
    }

    return <WrappedComponent {...props} />;
  };

  return RequiresAuth;
}

export default RequireAuth;