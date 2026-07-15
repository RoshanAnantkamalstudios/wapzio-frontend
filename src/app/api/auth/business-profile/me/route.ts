import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authoption } from "../../[...nextauth]/authOption";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL;

const authHeader = async (): Promise<Record<string, string>> => {
  const session = await getServerSession(authoption);
  const token = session?.accessToken as string;
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export async function GET() {
  try {
    const headers = await authHeader();
    const response = await fetch(`${BACKEND_API_URL}/auth/business-profile/me`, {
      method: "GET",
      headers: { "Content-Type": "application/json", ...headers },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: unknown) {
    console.error("Business profile (me) context API error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const headers = await authHeader();
    const response = await fetch(`${BACKEND_API_URL}/auth/business-profile/me`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: unknown) {
    console.error("Business profile (me) save API error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
