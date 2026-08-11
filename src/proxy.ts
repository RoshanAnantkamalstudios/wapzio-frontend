import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { GUEST_ALLOWED_PATHS, ROUTES } from "./constants";
import { getUrlWithBasePath } from "./utils";

export async function proxy(req: NextRequest) {
  const token = await getToken({ req });
  const { pathname } = req.nextUrl;

  const isAuthenticated = !!token;

  // "/" is the landing page itself. Signed-in users go to their dashboard; everyone
  // else is served the landing page in place, so the URL stays clean rather than
  // bouncing to a sub-path.
  if (pathname === "/") {
    if (isAuthenticated) {
      return NextResponse.redirect(new URL(getUrlWithBasePath(ROUTES.Dashboard), req.url));
    }
    return NextResponse.next();
  }

  const isAuthPage = pathname.startsWith("/auth");
  const isImpersonate = pathname === "/auth/impersonate";
  // Business registration must stay reachable while logged in — the post-signup
  // guards redirect authenticated users here until the profile is completed.
  const isBusinessRegistration = pathname === ROUTES.BusinessRegistration;

  if (isAuthPage && !isImpersonate && !isBusinessRegistration && isAuthenticated) {
    return NextResponse.redirect(
      new URL(getUrlWithBasePath(ROUTES.Dashboard), req.url)
    );
  }

  const isGuestAllowed = GUEST_ALLOWED_PATHS.some((path) =>
    pathname === path || pathname.startsWith(`${path}/`)
  );

  if (!isAuthenticated && !isGuestAllowed) {
    return NextResponse.redirect(
      new URL(getUrlWithBasePath(ROUTES.Landing), req.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api/|_next/static|_next/image|favicon\\.ico|sitemap\\.xml|robots\\.txt|manifest\\.json|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|woff2?|ttf|otf|css|js)).*)",
  ],
};