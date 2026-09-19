import type { Metadata } from "next";

import JsonLd from "@/src/components/seo/JsonLd";
import { getHelpArticle } from "@/src/data/HelpCenterData";
import { buildMarketingMetadata } from "@/src/lib/seo";
import { breadcrumbSchema } from "@/src/lib/structured-data";

/**
 * Metadata and the breadcrumb for a single article.
 *
 * The article's own `summary` is the description: it is one sentence written to
 * say what the guide does, which is exactly what a result listing wants, so there
 * is no second string to keep in sync.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; article: string }>;
}): Promise<Metadata> {
  const { category: categorySlug, article: articleSlug } = await params;
  const { category, article } = getHelpArticle(categorySlug, articleSlug);

  return buildMarketingMetadata({
    path: `/help_center/${categorySlug}/${articleSlug}`,
    fallbackTitle: article?.title || category?.title || "Help Center",
    fallbackDescription:
      article?.summary ||
      category?.metaDescription ||
      "Step-by-step Wapzio setup guides for WhatsApp marketing, Commerce and the WhatsApp Business API.",
  });
}

export default async function HelpArticleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ category: string; article: string }>;
}) {
  const { category: categorySlug, article: articleSlug } = await params;
  const { category, article } = getHelpArticle(categorySlug, articleSlug);

  return (
    <>
      {category && article && (
        <JsonLd
          data={breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Help Center", path: "/help_center" },
            { name: category.title, path: `/help_center/${categorySlug}` },
            { name: article.title, path: `/help_center/${categorySlug}/${articleSlug}` },
          ])}
        />
      )}
      {children}
    </>
  );
}
