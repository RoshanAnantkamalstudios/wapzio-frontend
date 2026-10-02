import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from "@/src/constants";
import { getServerSession } from "next-auth/next";
import { NextRequest, NextResponse } from "next/server";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

export async function GET() {
  const session = await getServerSession(authoption);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const response = await fetch(`${PUBLIC_API_URL}/privacy/marketing`, {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
    });

    return passThroughJson(response, "Marketing preference");
  } catch (error) {
    return unreachable("Marketing preference fetch", error);
  }
}

export async function PUT(request: NextRequest) {
  const session = await getServerSession(authoption);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const forwarded = request.headers.get("x-forwarded-for");
    const userAgent = request.headers.get("user-agent");

    // The IP and user agent are part of the record of the change, so they are
    // forwarded rather than left to resolve to this server.
    const response = await fetch(`${PUBLIC_API_URL}/privacy/marketing`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
        ...(forwarded && { "x-forwarded-for": forwarded }),
        ...(userAgent && { "user-agent": userAgent }),
      },
      body: JSON.stringify(body),
    });

    return passThroughJson(response, "Update marketing preference");
  } catch (error) {
    return unreachable("Update marketing preference", error);
  }
}
