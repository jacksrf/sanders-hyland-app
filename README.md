# Sanders Hyland — Contractor App

The contractor-facing client app. Built with React (create-react-app),
Bootstrap + PrimeReact, and signed in against the Sanders Hyland API's
self-hosted authentication (email + password → JWT). It no longer uses
Auth0.

## Configuration

The API base URL defaults to `https://sanders-hyland-server.herokuapp.com`.
Point it somewhere else (e.g. a local API on port 4000) by setting:

```bash
REACT_APP_API_BASE_URL=http://localhost:4000
```

## Running locally

```bash
npm install
npm start        # CRA dev server with hot reload
npm run build    # production build into build/
npm test         # Jest test suite
```

## Authentication

- `POST /api/auth/login` on the API issues a JWT; the app stores it in
  `localStorage` (`sh_auth_token`) together with the signed-in user record.
- API requests made through `src/api.js` (`apiFetch`) attach the token as an
  `Authorization: Bearer` header.
- `src/auth/AuthContext.js` provides the session (`useAuth()`), and
  `src/components/RequireAuth.js` gates protected views, redirecting to
  `/login` when signed out.

## Deployment

The Dockerfile builds the SPA and serves `build/` with `server.js`
(port 3001 inside the container). `exec.sh` / `exec.ps1` build and run the
image.