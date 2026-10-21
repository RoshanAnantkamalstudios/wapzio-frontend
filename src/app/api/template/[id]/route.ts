/* eslint-disable @typescript-eslint/no-explicit-any */
import { PUBLIC_API_URL } from "@/src/constants/route";
import { getServerSession } from "next-auth";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const { id } = await context.params;

    const response = await fetch(`${PUBLIC_API_URL}/template/${id}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Backend error (GET):", errorText.substring(0, 200));
      return NextResponse.json({ error: "Failed to fetch template", details: errorText.substring(0, 200) }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    console.error("Error fetching Template:", error);
    return NextResponse.json({ error: "Failed to fetch template", details: error.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const { id } = await params;

    const contentType = request.headers.get("content-type") || "";
    let body: any;
    const headers: any = {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    if (contentType.includes("multipart/form-data")) {
      body = await request.formData();
    } else {
      const jsonBody = await request.json();
      body = JSON.stringify(jsonBody);
      headers["Content-Type"] = "application/json";
    }

    const response = await fetch(`${PUBLIC_API_URL}/template/${id}`, {
      method: "PUT",
      headers,
      body,
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    console.error("Error updating Template:", error);
    return NextResponse.json({ error: "Failed to update template", details: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const { id } = await params;

    /*
     * The body MUST be forwarded. It carries delete_from_meta / confirm_meta_deletion,
     * and this proxy used to drop it — so every delete reached the backend as a bare
     * local-only delete, the template survived at Meta, and the next Sync brought it
     * straight back. A DELETE with no body is still valid (older callers).
     */
    let body: string | undefined;
    try {
      const raw = await request.text();
      if (raw) body = raw;
    } catch {
      body = undefined;
    }

    const response = await fetch(`${PUBLIC_API_URL}/template/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body } : {}),
    });

    // Parse first: a refused Meta deletion comes back as a 4xx whose JSON body holds the
    // reason the user needs to read. Returning "Failed to delete template" instead threw
    // that away.
    const text = await response.text();
    let data: any;
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      console.error("Backend error (DELETE):", text.substring(0, 200));
      return NextResponse.json({ error: "Failed to delete template", details: text.substring(0, 200) }, { status: response.status });
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    console.error("Error deleting Template:", error);
    return NextResponse.json({ error: "Failed to delete template", details: error.message }, { status: 500 });
  }
}
