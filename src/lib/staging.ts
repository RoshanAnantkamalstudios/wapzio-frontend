/**
 * Decides whether a request is being served by a non-production deployment that
 * must not be indexed.
 *
 * This is the single most dangerous file in the SEO work: getting it backwards
 * deindexes wapzio.com. Every rule below is therefore written to fail towards
 * "index". Being indexed when we did not mean to is an annoyance you fix in an
 * afternoon; deindexing production costs months of rankings.
 *
 * Three independent things must line up before anything is marked noindex, and
 * any one of them being unavailable, misspelled, or unexpected means "index":
 *
 *   1. NEXT_PUBLIC_IS_STAGING === "true"   — set only in deploy-test.yml
 *   2. the request's Host is on STAGING_HOSTS — an explicit allowlist
 *   3. the request's Host is NOT on PRODUCTION_HOSTS — a hard veto
 *
 * Why a flag AND a host check rather than either alone:
 *
 *   - Flag alone: a build made from the test workflow but rsynced to the wrong
 *     server (or a prod box restarted against a stale .next) would carry the
 *     flag onto a production hostname.
 *   - Host alone: relies on the server-side .env that rsync deliberately
 *     preserves and that this repo neither owns nor can see. If it ever drifted,
 *     the check would silently change meaning.
 *
 * Requiring both means a single mistake in either place cannot deindex anything.
 *
 * The flag has to be NEXT_PUBLIC_ rather than a server-only variable. The deploy
 * workflows set env for `npm run build` only; at runtime pm2 uses the server's
 * own environment. A non-NEXT_PUBLIC value would be present at build time and
 * gone at runtime. NEXT_PUBLIC_ is inlined into the bundle during the build, so
 * the value is frozen at build time — which also means a production build
 * literally cannot have it set to "true", because deploy-prod.yml never sets it.
 */

/**
 * Hostnames that are known non-production deployments.
 *
 * Only app.wapzio.com is served by this repo. test.api.wapzio.com (wapzio-backend)
 * and superadmin.wapzio.com (wapzio-admin) are listed for documentation and as a
 * safety net in case those apps are ever proxied through this one — they need the
 * same treatment in their own repos to actually be protected.
 *
 * Note superadmin.wapzio.com is the TEST admin panel; the production admin is
 * admin.wapzio.com. The names read the wrong way round, so they are spelled out
 * here rather than matched by pattern.
 */
export const STAGING_HOSTS: readonly string[] = [
  "app.wapzio.com",
  "test.api.wapzio.com",
  "superadmin.wapzio.com",
];

/**
 * Hostnames that must never be marked noindex, whatever else is true. This is a
 * veto, checked after the allowlist, so a copy-paste error that put a production
 * host into STAGING_HOSTS still cannot take production out of the index.
 */
export const PRODUCTION_HOSTS: readonly string[] = [
  "wapzio.com",
  "www.wapzio.com",
  "api.wapzio.com",
  "admin.wapzio.com",
];

/**
 * Normalises a Host header for comparison: lowercased, port removed, IPv6
 * brackets left intact only when there is no port to strip. Returns "" for
 * anything missing or unusable, and "" never matches an allowlist entry.
 */
export function normalizeHost(host: string | null | undefined): string {
  if (!host || typeof host !== "string") return "";

  const trimmed = host.trim().toLowerCase();
  if (!trimmed) return "";

  // "example.com:3000" -> "example.com". Guard IPv6 ("[::1]:3000") by only
  // splitting on the last colon when it is not inside brackets.
  const lastColon = trimmed.lastIndexOf(":");
  const lastBracket = trimmed.lastIndexOf("]");
  if (lastColon > -1 && lastColon > lastBracket) {
    return trimmed.slice(0, lastColon);
  }

  return trimmed;
}

/** True only when the build was produced by the test workflow. */
export function isStagingBuild(): boolean {
  // Exact string equality, not a truthy check: "false", "0" and "" must all be
  // false, and only the literal "true" counts.
  return process.env.NEXT_PUBLIC_IS_STAGING === "true";
}

/** True only for an exact match against the staging allowlist. */
export function isStagingHost(host: string | null | undefined): boolean {
  const normalized = normalizeHost(host);
  if (!normalized) return false;
  return STAGING_HOSTS.includes(normalized);
}

/** True for an exact match against the production veto list. */
export function isProductionHost(host: string | null | undefined): boolean {
  const normalized = normalizeHost(host);
  if (!normalized) return false;
  return PRODUCTION_HOSTS.includes(normalized);
}

/**
 * The one function callers should use. Returns true only when the flag says this
 * is a test build, the host is a known test host, and the host is not a known
 * production host. Anything else — including an unknown host, a missing Host
 * header, or a production build — returns false, meaning "let it be indexed".
 */
export function shouldNoindex(host: string | null | undefined): boolean {
  if (!isStagingBuild()) return false;
  if (isProductionHost(host)) return false;
  return isStagingHost(host);
}

/**
 * Sent as X-Robots-Tag. `nofollow` rides along so crawlers do not walk from a
 * test page into more test pages.
 */
export const NOINDEX_VALUE = "noindex, nofollow";
