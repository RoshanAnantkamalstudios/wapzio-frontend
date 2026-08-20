import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { ROUTES } from "@/src/constants";

/**
 * Server-side gate for the signed-in areas of the app.
 *
 * This lives in a layout rather than in proxy.ts on purpose. The middleware runs
 * before routing, so it cannot tell a real dashboard route from a URL that
 * matches nothing — it was redirecting both to the landing page, which meant a
 * crawler asking for /some-typo got a 307 to "/" instead of a 404. Google reads
 * that as a soft 404 and holds it against the site.
 *
 * A layout only ever renders for a route that exists, so putting the check here
 * lets a genuinely unknown path fall through to Next's not-found page while a
 * real dashboard route still bounces an anonymous visitor to the landing page,
 * exactly as before.
 *
 * Reading the session here costs nothing extra overall: proxy() already called
 * getToken() on every one of these requests, and these segments are
 * force-dynamic, so there is no prerendering to opt out of.
 */
export async function requireSession() {
  const session = await getServerSession(authoption);
  if (!session) redirect(ROUTES.Landing);
  return session;
}
