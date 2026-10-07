import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";
import { PUBLIC_API_URL } from '@/src/constants/route';
import { NextRequest, NextResponse } from 'next/server';
import { passThroughJson, unreachable } from '@/src/app/api/_lib/upstream';
import { getServerSession } from 'next-auth';

async function getAuthHeaders() {
  const session = await getServerSession(authoption);
  const token = session?.accessToken as string | undefined;

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
}

/* ================= GET ================= */

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: automationID } = await context.params;

    const headers = await getAuthHeaders();

    const response = await fetch(`${PUBLIC_API_URL}/automation/${automationID}`, {
      headers,
    });

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Error fetching automation:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch automation' },
      { status: 500 }
    );
  }
}

/* ================= PUT ================= */

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: automationID } = await context.params;
    const body = await request.json();

    const headers = await getAuthHeaders();

    const response = await fetch(`${PUBLIC_API_URL}/automation/${automationID}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(body),
    });

    // Same reasoning as the create route: a failed publish must say why.
    return await passThroughJson(response, 'PUT /api/automation/[id]');
  } catch (error) {
    return unreachable('PUT /api/automation/[id]', error);
  }
}

/* ================= DELETE ================= */

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: automationID } = await context.params;

    const headers = await getAuthHeaders();

    const response = await fetch(`${PUBLIC_API_URL}/automation/${automationID}`, {
      method: 'DELETE',
      headers,
      // body: JSON.stringify(await request.json()),
    });

    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Error deleting automation:', error);
    return NextResponse.json(
      { error: 'Failed to delete automation' },
      { status: 500 }
    );
  }
}