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

/**
 * Why these reads are NOT on Next's ISR cache any more.
 *
 * They used to pass `next: { revalidate: 3600, tags: [...] }`. Two things were
 * wrong with that. Nothing ever called `revalidateTag`, so the tags were
 * decorative — an admin saving a page in the admin panel had no way to reach the
 * public site's cache. And in production the routes were served straight from
 * the build-time prerender (`x-nextjs-cache: HIT` on every request, for weeks
 * after the record changed), so the hour-long expiry never actually elapsed into
 * a regeneration: a page edited in the CMS stayed frozen at whatever the last
 * deploy built.
 *
 * So the fetches are uncached (`no-store`) and freshness is handled here, in a
 * per-process TTL map we control. The map is what keeps a marketing page from
 * hitting the API twice per render (the page body and `generateMetadata` both
 * read the same slug) and on every visitor request; `purgeCmsCache` empties it
 * on demand, which is what /api/cms-cache calls when the admin saves.
 */
const CACHE_TTL_MS = 60_000;

type CacheEntry = { value: unknown; expires: number };
const memoryCache = new Map<string, CacheEntry>();

/**
 * Drop cached CMS reads so the next render goes back to the API.
 *
 * `key` is the same string the getters cache under (`page:<slug>`,
 * `landing-page`, `guides`). Omit it to clear everything, which is what a
 * purge with no slug does.
 */
export function purgeCmsCache(key?: string): void {
  if (key) memoryCache.delete(key);
  else memoryCache.clear();
}

/**
 * The outcome of one memoised read. The HTTP status is carried through because a
 * 404 from the API ("no such page") and a timeout ("could not ask") must not
 * collapse into the same value — see CmsPageLookup below.
 */
type FetchResult<T> =
  | { ok: true; json: T }
  | { ok: false; status: number | null };

/**
 * Fetch JSON from the API, memoised for CACHE_TTL_MS.
 *
 * A failed fetch is never cached — an API blip must not pin a page to its
 * fallback copy for the whole TTL — and concurrent renders share one in-flight
 * request per key so a cold cache under load makes one call, not one per visitor.
 */
const inFlight = new Map<string, Promise<FetchResult<unknown>>>();

async function cachedFetch<T>(key: string, url: string): Promise<FetchResult<T>> {
  const hit = memoryCache.get(key);
  if (hit && hit.expires > Date.now()) return { ok: true, json: hit.value as T };

  const pending = inFlight.get(key);
  if (pending) return (await pending) as FetchResult<T>;

  const request = (async (): Promise<FetchResult<T>> => {
    try {
      const res = await fetch(url, {
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      });

      if (!res.ok) return { ok: false, status: res.status };

      const json = (await res.json()) as T;
      memoryCache.set(key, { value: json, expires: Date.now() + CACHE_TTL_MS });
      return { ok: true, json };
    } finally {
      inFlight.delete(key);
    }
  })();

  inFlight.set(key, request);
  return (await request) as FetchResult<T>;
}

export interface CmsPageResponse {
  success: boolean;
  // The dynamic_content shape varies per page template and each consumer
  // already destructures it defensively with its own fallbacks.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
}

/**
 * The three outcomes of a slug lookup, kept apart because /page/[slug] has to
 * answer differently for two of them.
 *
 * "missing" means the API positively said there is no such page. "unavailable"
 * means we could not find out — a timeout, a 5xx, a DNS failure. Collapsing both
 * into null (as this module used to) forces the caller to treat an outage as
 * proof of absence, which for a route that calls notFound() means one bad minute
 * on the API 404s every CMS page on the site.
 */
export type CmsPageLookup =
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  | { status: "found"; page: any }
  | { status: "missing" }
  | { status: "unavailable" };

/**
 * Fetch one published CMS page by slug, reporting *why* it could not be returned.
 *
 * The backend answers 404 for an unknown or unpublished slug, which is the only
 * signal that justifies a 404 from us.
 */
export async function lookupCmsPageBySlug(slug: string): Promise<CmsPageLookup> {
  try {
    const result = await cachedFetch<CmsPageResponse>(
      `page:${slug}`,
      `${API_URL}/pages/${slug}`
    );

    if (!result.ok) {
      return result.status === 404 || result.status === 410
        ? { status: "missing" }
        : { status: "unavailable" };
    }

    const json = result.json;
    // A 200 whose body says otherwise is still an authoritative "no such page".
    if (!json?.success || !json.data) return { status: "missing" };

    return { status: "found", page: json.data };
  } catch (error) {
    console.error(`Failed to fetch CMS page "${slug}" for SSR:`, error);
    return { status: "unavailable" };
  }
}

/**
 * Fetch one published CMS page by slug. Returns null when the page is missing,
 * unpublished, or the API is unreachable — callers that only render copy fall
 * back to their hardcoded defaults in that case, so a CMS outage degrades to
 * static content rather than an error page.
 *
 * Use lookupCmsPageBySlug instead when the difference between "no such page" and
 * "could not reach the API" changes what you do.
 */
export async function getCmsPageBySlug(slug: string): Promise<CmsPageResponse | null> {
  const result = await lookupCmsPageBySlug(slug);
  return result.status === "found" ? { success: true, data: result.page } : null;
}

/**
 * The whole landing-page document, for rendering the homepage on the server.
 *
 * The homepage had the same bug the /product and /channel pages had — its tree was
 * gated on `if (isLoading || !isSettingsLoaded) return <Loading />` against a
 * client-side RTK query, so the server HTML for the most important URL on the site
 * was a spinner with no copy, no headings and no links. This returns the document
 * so the page can hand it to <Landing /> as initial data.
 *
 * Returns null on any failure; Landing falls back to the client query, so a CMS
 * outage degrades to the old client-rendered behaviour rather than an error page.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getLandingPage(): Promise<any | null> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = await cachedFetch<any>("landing-page", `${API_URL}/landing-page`);
    return result.ok ? (result.json?.data ?? null) : null;
  } catch (error) {
    console.error("Failed to fetch landing page for SSR:", error);
    return null;
  }
}

export interface PublicPricing {
  description: string;
  plans: {
    name: string;
    price: number;
    currency: string;
    billingCycle: string;
    trialDays: number;
  }[];
}

/**
 * The landing page's own hero copy and pricing plans, for the SoftwareApplication
 * schema. Only what the pricing section actually renders is returned, so the
 * markup can never claim a price the page does not show.
 *
 * The landing endpoint returns each plan as a populated document nested under
 * `_id`, with `currency` itself populated — hence the unwrapping below.
 */
export async function getPublicPricing(): Promise<PublicPricing> {
  const empty: PublicPricing = { description: "", plans: [] };

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = await cachedFetch<any>("landing-page", `${API_URL}/landing-page`);

    if (!result.ok) return empty;

    const data = result.json?.data ?? result.json ?? {};

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rawPlans: any[] = data?.pricing_section?.plans ?? [];

    return {
      description: data?.hero_section?.description || "",
      plans: rawPlans
        .map((entry) => entry?._id ?? entry)
        .filter((plan) => plan?.name && typeof plan?.price === "number")
        .map((plan) => ({
          name: plan.name,
          price: plan.price,
          currency: plan.currency?.code || "",
          // Carried through so the Offer can state its billing period. Without
          // it the markup says "18000 INR" while the card says "/ Year".
          billingCycle: plan.billing_cycle || "",
          trialDays: typeof plan.trial_days === "number" ? plan.trial_days : 0,
        })),
    };
  } catch (error) {
    console.error("Failed to fetch landing pricing for SSR:", error);
    return empty;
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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = await cachedFetch<any>("guides", `${API_URL}/guides/public`);
    return result.ok && Array.isArray(result.json?.data) ? result.json.data : [];
  } catch (error) {
    console.error("Failed to fetch public guides for SSR:", error);
    return [];
  }
}
