import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function GET(req: Request, { params }: { params: Promise<{ waba_id: string }> }) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string;
    const { waba_id } = await params;
    const { searchParams } = new URL(req.url);
    const query = searchParams.toString();

    const response = await fetch(`${BACKEND_API_URL}/ecommerce-catalog/waba/${waba_id}/linked-catalogs?${query}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        // Pass the backend body straight through. It carries `error` and `details`
        // (Meta's own wording); rebuilding the body around `message` — a key the
        // backend never sends — replaced every reason with this fallback.
        { ...data, message: data.error || data.message || "Failed to fetch linked catalogs" },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: 200 });
  } catch (error: unknown) {
    console.error("Linked Catalogs get API error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
