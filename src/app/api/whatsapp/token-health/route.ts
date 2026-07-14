import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL;

async function getAuthHeaders() {
  const session = await getServerSession(authoption);
  const token = session?.accessToken as string | undefined;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  return headers;
}

export async function GET() {
  try {
    const headers = await getAuthHeaders();

    const response = await fetch(`${BACKEND_API_URL}/whatsapp/token-health`, {
      method: "GET",
      headers,
    });

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error fetching token health:", error);
    return NextResponse.json(
      { error: "Failed to fetch token health" },
      { status: 500 }
    );
  }
}
