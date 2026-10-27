import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authoption } from "../../../auth/[...nextauth]/authOption";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL;

/**
 * Asks the AI provider whether the key works, and hands back the verdict.
 *
 * A rejected key comes back as 200 with `data.status: "invalid"`, not as an
 * error status — the request succeeded, and it is the credential that failed.
 * Only a broken request is a non-2xx here, so the caller's error path stays
 * about errors.
 */
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string;

    const body = await request.json().catch(() => ({}));

    const response = await fetch(`${BACKEND_API_URL}/user-settings/ai-key/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      const errorMessage =
        data.message ||
        data.error ||
        (response.status === 403 ? "You do not have permission to update settings" : "Could not check the key");
      return NextResponse.json({ message: errorMessage, code: data.code }, { status: response.status });
    }

    return NextResponse.json(data, { status: 200 });
  } catch (error: unknown) {
    console.error("AI key verify API error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
