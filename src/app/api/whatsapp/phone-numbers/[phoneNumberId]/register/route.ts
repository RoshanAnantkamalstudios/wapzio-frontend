import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { NextRequest, NextResponse } from "next/server";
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

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ phoneNumberId: string }> }
) {
  try {
    const { phoneNumberId } = await context.params;
    const headers = await getAuthHeaders();
    const body = await request.json();

    const response = await fetch(`${BACKEND_API_URL}/whatsapp/phone-numbers/${phoneNumberId}/register`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error registering phone number:", error);
    return NextResponse.json(
      { error: "Failed to register phone number" },
      { status: 500 }
    );
  }
}
