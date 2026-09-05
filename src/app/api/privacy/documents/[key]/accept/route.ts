import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from "@/src/constants";
import { getServerSession } from "next-auth/next";
import { NextRequest, NextResponse } from "next/server";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

/*
 * POST /api/privacy/documents/:key/accept
 *
 * This lives in its own directory because App Router matches on the path, not
 * the method: a POST handler placed in documents/[key]/route.ts answers
 * /documents/META_FLOWDOWN, never /documents/META_FLOWDOWN/accept. It was
 * originally written there, so every acceptance 404'd before it reached
 * Express — the modal recorded nothing while looking like it worked.
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  const session = await getServerSession(authoption);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { key } = await params;
    const body = await request.json().catch(() => ({}));
    const forwarded = request.headers.get("x-forwarded-for");
    const userAgent = request.headers.get("user-agent");

    // The IP and user agent ARE the acceptance evidence, forwarded rather than
    // left to resolve to this server — see privacy/accept/route.ts.
    const response = await fetch(`${PUBLIC_API_URL}/privacy/documents/${key}/accept`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
        ...(forwarded && { "x-forwarded-for": forwarded }),
        ...(userAgent && { "user-agent": userAgent }),
      },
      body: JSON.stringify(body),
    });

    return passThroughJson(response, "Accept legal document");
  } catch (error) {
    return unreachable("Accept legal document", error);
  }
}
