import { PUBLIC_API_URL } from "@/src/constants/route";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

// A static segment, so it wins over /api/automation/[id] and a draft request
// never arrives at the backend as flowId="drafts".

const forward = async (request: NextRequest, method: "GET" | "PUT" | "DELETE") => {
  const session = await getServerSession(authoption);
  const token = session?.accessToken as string | undefined;

  if (!token) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const queryString = request.nextUrl.searchParams.toString();
  const body = method === "PUT" ? JSON.stringify(await request.json()) : undefined;

  const response = await fetch(`${PUBLIC_API_URL}/automation/drafts${queryString ? `?${queryString}` : ""}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    ...(body ? { body } : {}),
  });

  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
};

export async function GET(request: NextRequest) {
  try {
    return await forward(request, "GET");
  } catch (error) {
    console.error("Error fetching automation draft:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch draft" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    return await forward(request, "PUT");
  } catch (error) {
    console.error("Error saving automation draft:", error);
    return NextResponse.json({ success: false, message: "Failed to save draft" }, { status: 500 });
  }
}

// navigator.sendBeacon can only POST, and it is the one save that still goes
// out while the tab is being closed. Same handler as PUT.
export async function POST(request: NextRequest) {
  try {
    return await forward(request, "PUT");
  } catch (error) {
    console.error("Error saving automation draft (beacon):", error);
    return NextResponse.json({ success: false, message: "Failed to save draft" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    return await forward(request, "DELETE");
  } catch (error) {
    console.error("Error deleting automation draft:", error);
    return NextResponse.json({ success: false, message: "Failed to delete draft" }, { status: 500 });
  }
}
