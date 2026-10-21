/* eslint-disable @typescript-eslint/no-explicit-any */
import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { NextRequest, NextResponse } from "next/server";

/**
 * Asks the backend to rewrite a template Meta rejected. It suggests only —
 * nothing is written and nothing is submitted to Meta.
 *
 * The backend's own body is passed through, including code NO_AI_MODEL, which
 * the dialog uses to point at AI settings.
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const { id } = await params;

    const response = await fetch(`${PUBLIC_API_URL}/template/${id}/ai-fix`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    console.error("Error fixing template with AI:", error);
    return NextResponse.json(
      { success: false, message: "Failed to generate a fix" },
      { status: 500 }
    );
  }
}
