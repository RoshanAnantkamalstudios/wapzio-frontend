import { NextResponse } from "next/server";

/**
 * Turns a backend response into a Next response without ever throwing on the
 * body.
 *
 * `await response.json()` looks harmless until the backend answers with
 * something that is not JSON — an Express 404 page, an nginx 502, a proxy
 * timeout. The parse then throws inside the route handler, the catch reports a
 * flat "Internal Server Error", and the real cause (usually an API server
 * running older code than the frontend) is invisible in the browser console.
 *
 * `label` only appears in server logs.
 */
export const passThroughJson = async (response: Response, label: string) => {
  const raw = await response.text();

  try {
    return NextResponse.json(JSON.parse(raw), { status: response.status });
  } catch {
    console.error(`${label}: upstream returned non-JSON (${response.status})`, raw.slice(0, 300));

    return NextResponse.json(
      {
        success: false,
        error:
          response.status === 404
            ? "This endpoint is missing on the API server — it is probably running an older build. Redeploy the backend."
            : `The API server answered ${response.status} with a non-JSON body.`,
        upstream_status: response.status,
      },
      // A 200 carrying unparseable content is a broken gateway, not a success.
      { status: response.status === 200 ? 502 : response.status },
    );
  }
};

/** Uniform shape for "the backend could not be reached at all". */
export const unreachable = (label: string, error: unknown) => {
  console.error(`${label}: could not reach the API server`, error);
  return NextResponse.json({ success: false, error: "Could not reach the API server" }, { status: 502 });
};
