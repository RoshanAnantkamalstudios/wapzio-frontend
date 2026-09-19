import { notFound } from "next/navigation";

import HelpArticleView from "@/src/components/help_center/HelpArticleView";
import ProductLayout from "@/src/components/product/ProductLayout";
import { getAllHelpArticles, getHelpArticle } from "@/src/data/HelpCenterData";

// Prerender every article. The list is static, and rendering on demand streams the
// layout's breadcrumb JSON-LD as RSC payload instead of emitting a <script> tag.
export function generateStaticParams() {
  return getAllHelpArticles().map(({ category, article }) => ({
    category: category.slug,
    article: article.slug,
  }));
}

/**
 * One help article.
 *
 * Only the two slugs are handed to the client component. Passing the category or
 * article object would carry `icon: Store` — a function — across the boundary,
 * which React cannot serialise: the stream aborts partway through, the status
 * stays 200, and the page renders empty. See the note in [category]/layout.tsx.
 */
export default async function HelpCenterArticleRoute({
  params,
}: {
  params: Promise<{ category: string; article: string }>;
}) {
  const { category: categorySlug, article: articleSlug } = await params;

  const { article } = getHelpArticle(categorySlug, articleSlug);
  if (!article) notFound();

  return (
    <ProductLayout>
      <HelpArticleView categorySlug={categorySlug} articleSlug={articleSlug} />
    </ProductLayout>
  );
}
