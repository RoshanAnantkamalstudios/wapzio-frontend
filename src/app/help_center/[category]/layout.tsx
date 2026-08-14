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
