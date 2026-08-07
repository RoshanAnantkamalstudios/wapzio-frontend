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
    const response = await fetch(`${PUBLIC_API_URL}/catalogue/settings`, {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "Content-Type": "application/json",
      },
    });

    return passThroughJson(response, "Catalogue settings");
  } catch (error) {
    return unreachable("Catalogue settings fetch error", error);
  }
}

export async function PUT(request: NextRequest) {
  const session = await getServerSession(authoption);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // The storefront logo is uploaded on the same save, so the body stays
    // multipart. Content-Type is deliberately not set — fetch has to write its
    // own boundary or the backend cannot parse the parts.
    const formData = await request.formData();

    const response = await fetch(`${PUBLIC_API_URL}/catalogue/settings`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
      },
      body: formData,
    });

    return passThroughJson(response, "Catalogue settings");
  } catch (error) {
    return unreachable("Catalogue settings update error", error);
  }
}
