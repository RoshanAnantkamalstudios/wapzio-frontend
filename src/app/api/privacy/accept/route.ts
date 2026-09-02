import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from "@/src/constants";
import { getServerSession } from "next-auth/next";
import { NextRequest, NextResponse } from "next/server";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

export async function POST(request: NextRequest) {
  const session = await getServerSession(authoption);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const forwarded = request.headers.get("x-forwarded-for");
    const userAgent = request.headers.get("user-agent");

    // The IP and user agent ARE the acceptance evidence, so they are forwarded
    // rather than left to resolve to this server — a ledger row recording the
    // proxy's own address would prove nothing about who actually clicked.
    const response = await fetch(`${PUBLIC_API_URL}/privacy/accept`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
        ...(forwarded && { "x-forwarded-for": forwarded }),
        ...(userAgent && { "user-agent": userAgent }),
      },
      body: JSON.stringify(body),
    });

    return passThroughJson(response, "Accept outstanding documents");
  } catch (error) {
    return unreachable("Accept outstanding documents", error);
  }
}
