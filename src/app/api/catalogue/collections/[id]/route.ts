import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from "@/src/constants";
import { getServerSession } from "next-auth/next";
import { NextRequest, NextResponse } from "next/server";
import { passThroughJson, unreachable } from "@/src/app/api/_lib/upstream";

const authorize = async () => {
  const session = await getServerSession(authoption);
  return (session?.accessToken as string | undefined) || null;
};

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = await authorize();
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  try {
    const response = await fetch(`${PUBLIC_API_URL}/catalogue/collections/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    return passThroughJson(response, "Catalogue collection");
  } catch (error) {
    return unreachable("Catalogue collection fetch error", error);
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = await authorize();
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  try {
    const body = await request.json();

    const response = await fetch(`${PUBLIC_API_URL}/catalogue/collections/${id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    return passThroughJson(response, "Catalogue collection");
  } catch (error) {
    return unreachable("Catalogue collection update error", error);
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = await authorize();
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  try {
    const response = await fetch(`${PUBLIC_API_URL}/catalogue/collections/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    return passThroughJson(response, "Catalogue collection");
  } catch (error) {
    return unreachable("Catalogue collection delete error", error);
  }
}
