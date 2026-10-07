import { PUBLIC_API_URL } from '@/src/constants/route';
import { getServerSession } from 'next-auth';
import { authoption } from '@/src/app/api/auth/[...nextauth]/authOption';
import { NextRequest, NextResponse } from 'next/server';
import { passThroughJson, unreachable } from '@/src/app/api/_lib/upstream';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;

    const searchParams = request.nextUrl.searchParams;
    const queryString = searchParams.toString();

    const response = await fetch(`${PUBLIC_API_URL}/automation?${queryString}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Error fetching Automations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch automations' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;

    const body = await request.json();
    
    const response = await fetch(`${PUBLIC_API_URL}/automation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });

    // Publishing a flow is the one call a tenant cannot work around when it
    // fails, so the reason has to survive the hop. response.json() on its own
    // throws for an nginx 502 or an Express HTML error page, and the catch below
    // then reported a contentless failure with the actual cause nowhere.
    return await passThroughJson(response, 'POST /api/automation');
  } catch (error) {
    return unreachable('POST /api/automation', error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;

    const body = await request.json();

    const response = await fetch(`${PUBLIC_API_URL}/automation`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });

    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      const data = await response.json();
      return NextResponse.json(data, { status: response.status });
    } else {
      const text = await response.text();
      console.error("Non-JSON response from backend:", text);
      return NextResponse.json(
        { error: "Backend error occurred", details: text.substring(0, 100) },
        { status: response.status }
      );
    }
  } catch (error) {
    console.error("Error deleting Automation:", error);
    return NextResponse.json({ error: "Failed to delete automation" }, { status: 500 });
  }
}
