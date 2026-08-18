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

    const raw = await response.text();
    let data: Record<string, unknown>;
    try {
      data = JSON.parse(raw) as Record<string, unknown>;
    } catch {
      // aaPanel and Cloudflare replace gateway-class bodies with an HTML page. Parsing
      // that threw, and the catch below turned every such failure into the same opaque
      // "Internal server error" — so keep the status and show what actually came back.
      return NextResponse.json(
        { message: `Backend returned ${response.status} with a non-JSON body: ${raw.slice(0, 300)}` },
        { status: response.status === 200 ? 502 : response.status },
      );
    }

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
    return NextResponse.json(
      { message: `Could not reach the backend: ${error instanceof Error ? error.message : String(error)}` },
      { status: 500 },
    );
  }
}
