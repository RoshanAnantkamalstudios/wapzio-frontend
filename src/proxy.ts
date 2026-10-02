import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { ROUTES } from "./constants";
import { getUrlWithBasePath } from "./utils";
import { NOINDEX_VALUE, shouldNoindex } from "./lib/staging";

/**
 * Marks a response noindex when — and only when — this deployment is a test one.
 * See src/lib/staging.ts for why it takes both a build flag and a host match.
 *
 * Applied here rather than through next.config's headers() because that cannot
 * see the request's Host, and the host half of the check is the part that
 * protects production from a misdirected build.
 *
 * Every return path in proxy() goes through this, redirects included: an
 * unauthenticated visitor to a test page is bounced to the landing page, and
 * that 307 should carry the header too.
 */
function withNoindex(res: NextResponse, req: NextRequest): NextResponse {
  if (shouldNoindex(req.headers.get("host"))) {
    res.headers.set("X-Robots-Tag", NOINDEX_VALUE);
  }
  return res;
}

/**
 * The duplicate hostname. next.config.ts carries the same rule as a
 * host-conditioned redirect, and it must stay there — but that rule only fires
 * for routes rendered on request. Prerendered routes (/auth/login, /help_center,
 * /free-tools/*, /delete-account, ...) are served straight from the static
 * output before the host condition is checked, so the same URL answered 200 on
 * www and 308 on a query-string variant of itself. Verified 2026-09-04: every
 * route carrying x-nextjs-prerender answered 200 on www; every dynamic route
 * redirected. The proxy runs ahead of that fast path, so the redirect here is
 * the one that actually holds for the whole site.
 */
const CANONICAL_HOST = "wapzio.com";
const DUPLICATE_HOST = `www.${CANONICAL_HOST}`;

export async function proxy(req: NextRequest) {
  if (req.headers.get("host") === DUPLICATE_HOST) {
    const url = new URL(req.url);
    url.protocol = "https:";
    url.host = CANONICAL_HOST;
    return withNoindex(NextResponse.redirect(url, 308), req);
  }

  const token = await getToken({ req });
  const { pathname } = req.nextUrl;

  const isAuthenticated = !!token;

  // "/" is the landing page itself. Signed-in users go to their dashboard; everyone
  // else is served the landing page in place, so the URL stays clean rather than
  // bouncing to a sub-path.
  if (pathname === "/") {
    if (isAuthenticated) {
      return withNoindex(
        NextResponse.redirect(new URL(getUrlWithBasePath(ROUTES.Dashboard), req.url)),
        req
      );
    }
    return withNoindex(NextResponse.next(), req);
  }

  const isAuthPage = pathname.startsWith("/auth");
  const isImpersonate = pathname === "/auth/impersonate";
  // Business registration must stay reachable while logged in — the post-signup
  // guards redirect authenticated users here until the profile is completed.
  const isBusinessRegistration = pathname === ROUTES.BusinessRegistration;

  if (isAuthPage && !isImpersonate && !isBusinessRegistration && isAuthenticated) {
    return withNoindex(
      NextResponse.redirect(new URL(getUrlWithBasePath(ROUTES.Dashboard), req.url)),
      req
    );
  }

  // Anonymous visitors used to be redirected to the landing page from here, for
  // any path outside a hardcoded allowlist of public prefixes. Middleware runs
  // before routing, so it could not tell a real route from one matching nothing,
  // and redirected both — /any-typo answered 307 → "/" instead of 404, which
  // Google records as a soft 404 and which meant app/not-found.tsx never
  // rendered for a crawler.
  //
  // That gate now lives in the layouts of the signed-in areas — (mainLayout) and
  // /workspace — via requireSession(). A layout only renders for a route that
  // exists, so real routes still bounce to the landing page while an unknown
  // path falls through to Next's 404.
  return withNoindex(NextResponse.next(), req);
}

export const config = {
  matcher: [
    "/((?!api/|_next/static|_next/image|favicon\\.ico|sitemap\\.xml|robots\\.txt|manifest\\.json|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|woff2?|ttf|otf|css|js)).*)",
  ],
};
