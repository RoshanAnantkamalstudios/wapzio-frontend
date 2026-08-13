/**
 * Server-side CMS fetching for the public marketing routes.
 *
 * The /product/* and /channel/* pages used to pull their content through RTK
 * Query inside a client component, which meant the server-rendered HTML was a
 * spinner and crawlers never saw any copy. These helpers run during render on
 * the server so the content ships in the initial HTML.
 *
 * Deliberately plain `fetch` rather than dispatching against the RTK store: the
 * store is a module-level singleton, so reusing it on the server would share
 * cache state across concurrent requests from different visitors.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// CMS copy is edited rarely and by hand, so an hour-stale page is fine and
// keeps marketing traffic off the API on every request.
const REVALIDATE_SECONDS = 3600;

export interface CmsPageResponse {
  success: boolean;
  // The dynamic_content shape varies per page template and each consumer
  // already destructures it defensively with its own fallbacks.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
}

/**
 * Fetch one published CMS page by slug. Returns null when the page is missing,
 * unpublished, or the API is unreachable — every caller falls back to the
 * hardcoded default copy in that case, so a CMS outage degrades to static
 * content rather than an error page.
 */
export async function getCmsPageBySlug(slug: string): Promise<CmsPageResponse | null> {
  try {
    const res = await fetch(`${API_URL}/pages/${slug}`, {
      next: { revalidate: REVALIDATE_SECONDS, tags: [`cms-page:${slug}`] },
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) return null;

    const json = (await res.json()) as CmsPageResponse;
    return json?.success && json.data ? json : null;
  } catch (error) {
    console.error(`Failed to fetch CMS page "${slug}" for SSR:`, error);
    return null;
  }
}

/**
 * Fetch the published public guides. Returns an empty array on failure so /guides
 * still renders its shell and the client query can retry.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getPublicGuides(): Promise<any[]> {
  try {
    // Note the plural: the backend route is /api/guides/public. The client-side
    // RTK query calls "/guide/public", but that is the Next proxy route under
    // src/app/api, not the backend path — this fetch talks to the backend directly.
    const res = await fetch(`${API_URL}/guides/public`, {
      next: { revalidate: REVALIDATE_SECONDS, tags: ["public-guides"] },
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) return [];

    const json = await res.json();
    return Array.isArray(json?.data) ? json.data : [];
  } catch (error) {
    console.error("Failed to fetch public guides for SSR:", error);
    return [];
  }
}
