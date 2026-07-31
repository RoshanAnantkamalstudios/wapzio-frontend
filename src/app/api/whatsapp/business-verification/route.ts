import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;

    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const workspaceId = request.headers.get("x-workspace-id");
    if (workspaceId) {
      headers["x-workspace-id"] = workspaceId;
    }

    const response = await fetch(`${BACKEND_API_URL}/whatsapp/business-verification`, {
      method: "GET",
      headers,
    });

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error fetching business verification:", error);
    return NextResponse.json(
      { error: "Failed to fetch business verification" },
      { status: 500 }
    );
  }
}
