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

// Acceptance is POSTed to /documents/:key/accept, which App Router routes by
// path — so its handler lives in ./accept/route.ts, not here.
