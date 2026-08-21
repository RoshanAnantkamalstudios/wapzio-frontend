import DynamicPageClient from "@/src/components/landing/DynamicPageClient";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { lookupCmsPageBySlug } from "@/src/lib/cms.server";
import { absoluteUrl, defaultOgImage } from "@/src/lib/seo";

const STORAGE_URL = process.env.NEXT_PUBLIC_STORAGE_URL || "";

const resolveUrl = (url?: string): string => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  const cleanUrl = url.replace(/\\/g, "/").startsWith("/") ? url.replace(/\\/g, "/") : `/${url.replace(/\\/g, "/")}`;
  const baseUrl = STORAGE_URL.endsWith("/") ? STORAGE_URL.slice(0, -1) : STORAGE_URL;
  return `${baseUrl}${cleanUrl}`;
};

/**
 * Both this and the page component below read the slug through the same
 * `lookupCmsPageBySlug` call. Next dedupes identical fetches within one request,
 * so the API is hit once and the two can never disagree about whether the page
 * exists.
 *
 * It replaces a `store.dispatch(...)` against the RTK singleton. That store is a
 * module-level instance shared by every concurrent request on the server, which is
 * exactly the reason src/lib/cms.server.ts exists.
 */
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const lookup = await lookupCmsPageBySlug(slug);

  // "missing" ends as a 404 document below; "unavailable" renders the client
  // component, which fetches the real title on the browser.
  if (lookup.status !== "found") return { title: "Page Not Found" };
  const page = lookup.page;

  const title = page.title;
  const description = page.meta_description || "WhatsApp CRM Dynamic Page";
  const image = resolveUrl(page.meta_image);
  // No CMS page sets meta_image, so an empty images array meant every share of a
  // CMS page rendered as a bare link. Fall back to the site card.
  const ogImage = image ? { url: image } : defaultOgImage();
  const canonical = absoluteUrl(`/page/${slug}`);

  return {
    title,
    description,
    // Every other indexable route declares its own canonical; without one here a
    // CMS page added later would be the only page on the site missing it.
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      images: [ogImage],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage.url],
    },
  };
}

export default async function DynamicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  // Without this the route answered 200 for every string on earth, rendering a
  // body that read "Page Not Found" — a soft 404. robots.txt allows /page/, so
  // that was an unbounded crawlable URL space where each URL claimed success.
  // Retired slugs like /page/pricing behaved the same way, so Google kept them.
  //
  // Only an authoritative "missing" 404s. An unreachable API falls through to
  // the client component exactly as before, because a CMS blip must not
  // deindex pages that do exist.
  const lookup = await lookupCmsPageBySlug(slug);
  if (lookup.status === "missing") notFound();

  return <DynamicPageClient slug={slug} />;
}
