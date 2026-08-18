import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function POST(req: Request, { params }: { params: Promise<{ catalog_id: string }> }) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string;
    const { catalog_id } = await params;
    const body = await req.json();

    const response = await fetch(`${BACKEND_API_URL}/ecommerce-catalog/catalog/${catalog_id}/manual-products`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });

    const raw = await response.text();
    let data: Record<string, unknown>;
    try {
      data = JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { message: `Backend returned ${response.status} with a non-JSON body: ${raw.slice(0, 300)}` },
        { status: response.status === 200 ? 502 : response.status },
      );
    }

    if (!response.ok) {
      return NextResponse.json(
        { ...data, message: data.error || data.message || "Failed to add products" },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: 200 });
  } catch (error: unknown) {
    console.error("Manual products API error:", error);
    return NextResponse.json(
      { message: `Could not reach the backend: ${error instanceof Error ? error.message : String(error)}` },
      { status: 500 },
    );
  }
}
