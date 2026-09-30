import DynamicPageClient from "@/src/components/landing/DynamicPageClient";
import Header from "@/src/components/landing/Header";
import LandingFooter from "@/src/components/landing/LandingFooter";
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

  // The client component fetches through RTK Query in the browser, so the HTML
  // the server sends is a spinner. That is the right fallback when the API could
  // not be reached — the browser gets a second chance — but it was also the
  // *only* render path, which meant every /page/* URL reached Googlebot with a
  // <title> and canonical and not one word of body text. Google will not index
  // an empty page, so each sat in "Crawled - currently not indexed" while its
  // legal twins, which render on the server, were indexed fine.
  if (lookup.status === "unavailable") return <DynamicPageClient slug={slug} />;

  const page = lookup.page;
  const content = typeof page.content === "string" ? page.content : "";

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
      <Header />

      <main className="flex-1 pt-32 pb-20 px-6 md:px-12 lg:px-[calc(20px+(243-20)*((100vw-320px)/(1920-320)))]">
        <div className="max-w-4xl mx-auto">
          <div className="mb-9">
            <h1 className="text-3xl font-extrabold break-all whitespace-normal text-slate-900 dark:text-white mb-4">
              {page.title}
            </h1>
          </div>

          <div className="bg-white rounded-lg p-4 md:p-8 shadow-sm border border-gray-100">
            <div
              className="dynamic-content max-w-none"
              dangerouslySetInnerHTML={{ __html: content }}
            />
          </div>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
