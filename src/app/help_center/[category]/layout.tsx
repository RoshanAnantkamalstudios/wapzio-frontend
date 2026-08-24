import type { Metadata } from "next";
import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema } from "@/src/lib/structured-data";
import { buildMarketingMetadata } from "@/src/lib/seo";
import { getHelpCategoryBySlug } from "@/src/data/HelpCenterData";

/**
 * The breadcrumb and metadata live here rather than in the page. It also gives the
 * help centre categories the title and description they were missing: they are in
 * the sitemap and crawlable, but every one of them used to render with no <title>.
 *
 * This comment previously recorded a "known limitation" — that the breadcrumb only
 * ever reached the RSC flight payload as escaped text, never the server HTML, and
 * that the cause was the HTTPAccessFallback boundary Next builds around a segment
 * calling notFound(). That diagnosis was wrong, and three fixes were tried and
 * abandoned on the strength of it (moving the JSON-LD here, adding
 * generateStaticParams, swapping notFound() for `dynamicParams = false`).
 *
 * The real cause was in the page next door: it passed the whole category object to
 * a client component, and each category carries `icon: Rocket`, a function. React
 * cannot serialise that across the boundary, so serialisation aborted partway
 * through every render — taking the breadcrumb, the headings and the entire
 * article body with it. Passing only the slug fixed all of it at once, and the
 * BreadcrumbList now emits as a real <script> tag like the product pages do.
 *
 * Worth remembering how it hid: the response had already begun streaming, so the
 * status stayed 200 and curl looked healthy. Only the byte count and the missing
 * headings gave it away.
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
    // metaDescription over description: the latter is card copy, short by design,
    // and a 55-68 character snippet is one Google throws away and rewrites.
    fallbackDescription:
      category?.metaDescription ||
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
