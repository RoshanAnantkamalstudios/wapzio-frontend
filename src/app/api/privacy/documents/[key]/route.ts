import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from "@/src/constants";
import { getServerSession } from "next-auth/next";
import { NextRequest, NextResponse } from "next/server";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  const session = await getServerSession(authoption);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { key } = await params;
    const response = await fetch(`${PUBLIC_API_URL}/privacy/documents/${key}`, {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
    });

    return passThroughJson(response, "Legal document");
  } catch (error) {
    return unreachable("Legal document fetch", error);
  }
}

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
