import { NextRequest, NextResponse } from "next/server";
import { purgeCmsCache } from "@/src/lib/cms.server";

export const dynamic = "force-dynamic";

/**
 * Drop the server-side CMS memo so an admin edit shows on the public site at
 * once instead of waiting out the 60s TTL in cms.server.ts.
 *
 * The backend calls this after a page, landing-page or guide is saved. It is a
 * convenience, not the correctness mechanism: with the endpoint unreachable or
 * the secret unset, the TTL still expires on its own and the page still updates.
 *
 * Note the memo lives in the Node process, so under pm2 cluster mode this only
 * clears the instance that answered the request; the others fall back to the TTL.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.CMS_REVALIDATE_SECRET;

  if (!secret) {
    return NextResponse.json(
      { success: false, message: "CMS_REVALIDATE_SECRET is not configured" },
      { status: 503 }
    );
  }

  const provided =
    request.headers.get("x-cms-revalidate-secret") ||
    request.nextUrl.searchParams.get("secret");

  if (provided !== secret) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  let key: string | undefined;
  try {
    const body = await request.json();
    if (typeof body?.key === "string" && body.key.trim()) key = body.key.trim();
  } catch {
    // No body is fine: purge everything.
  }

  purgeCmsCache(key);

  return NextResponse.json({ success: true, purged: key ?? "all" });
}
