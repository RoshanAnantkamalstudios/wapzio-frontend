import type { Metadata } from "next";
import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema } from "@/src/lib/structured-data";
import { buildMarketingMetadata } from "@/src/lib/seo";
import { getHelpCategoryBySlug } from "@/src/data/HelpCenterData";

/**
 * The breadcrumb and metadata live in the layout rather than the page because the
 * page calls notFound(), which puts its subtree inside an HTTPAccessFallback
 * boundary. Anything rendered there streams as RSC payload instead of appearing as
 * a real <script> tag in the server HTML — which defeats the point of emitting
 * structured data server-side. The layout renders outside that boundary.
 *
 * This also gives the help centre categories the title and description they were
 * missing: they are in the sitemap and crawlable, but every one of them rendered
 * with no <title> at all.
 *
 * Known limitation — do not spend more time on this. Moving the JSON-LD up here
 * did not actually fix it: the boundary Next builds for notFound() wraps the whole
 * segment, layout included, so the breadcrumb still ships as escaped text in the
 * flight payload rather than as a <script> tag. Three fixes have been tried and
 * ruled out: moving it to this layout, adding generateStaticParams, and swapping
 * notFound() for `dynamicParams = false` (that one also broke the 404 — unknown
 * slugs started returning 200).
 *
 * They all fail for the same reason. Every one of them needs the route to be
 * statically generated, and nothing in this app can be: the root layout calls
 * getServerSession(), which reads cookies, so all routes are marked ƒ (dynamic).
 * Escaping this properly means getting getServerSession() out of the root layout —
 * a global auth change, not an SEO one.
 *
 * The cost of leaving it is small. Google executes JS and picks the breadcrumb up
 * from the rendered DOM; only crawlers that read raw HTML miss it. The product and
 * channel pages emit theirs into the HTML correctly because they have no
 * notFound() in the segment.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: slug } = await params;
  const category = getHelpCategoryBySlug(slug);

  return buildMarketingMetadata({
    path: `/help_center/${slug}`,
    fallbackTitle: category?.title || "Help Center",
    fallbackDescription:
      category?.description ||
      "Browse Wapzio help centre articles for setting up and running your WhatsApp Business account.",
  });
}

export default async function HelpCategoryLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ category: string }>;
}) {
  const { category: slug } = await params;
  const category = getHelpCategoryBySlug(slug);

  return (
    <>
      {category && (
        <JsonLd
          data={breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Help Center", path: "/help_center" },
            { name: category.title, path: `/help_center/${slug}` },
          ])}
        />
      )}
      {children}
    </>
  );
}
