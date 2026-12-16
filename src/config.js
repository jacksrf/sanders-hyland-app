/**
 * App configuration.
 *
 * The API base URL points at the sanders-hyland backend. Override it per
 * environment (e.g. a local API) with REACT_APP_API_BASE_URL.
 */

const DEFAULT_API_BASE_URL = "https://sanders-hyland-server.herokuapp.com";

// Tells the API which site a sign-in or password reset comes from, so it can
// keep contractors and project managers on their own site and send reset
// links back here.
export const APP_ID = "contractor";

export function getApiBaseUrl() {
  const fromEnv = process.env.REACT_APP_API_BASE_URL;
  return fromEnv && fromEnv.trim() ? fromEnv.trim() : DEFAULT_API_BASE_URL;
}
