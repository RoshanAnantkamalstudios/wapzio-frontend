/**
 * Public CRM API surface metadata.
 *
 * Shared by every Developer screen (credentials, docs, Postman) so the base URL
 * and the version an integrator reads on one tab cannot drift from another.
 * The routes themselves are mounted unversioned at /api/wapzio — v1 is the
 * contract version, bump it here when the request/response shape breaks.
 */

// NEXT_PUBLIC_API_BASE_URL is a relative "/api" in the browser build, so fall back to the
// production host rather than printing something a customer cannot paste into their CRM.
export const PUBLIC_API_BASE_URL = (() => {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (configured && /^https?:\/\//i.test(configured)) return configured.replace(/\/+$/, "");
  return "https://api.wapzio.com";
})();

export const PUBLIC_API_VERSION = "v1";
export const PUBLIC_API_PATH_PREFIX = "/api/wapzio";
export const PUBLIC_API_FULL_BASE = `${PUBLIC_API_BASE_URL}${PUBLIC_API_PATH_PREFIX}`;
