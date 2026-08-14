import ProductLayout from "@/src/components/product/ProductLayout";
import HelpCategoryPage from "@/src/components/help_center/HelpCategoryPage";
import { getHelpCategoryBySlug } from "@/src/data/HelpCenterData";
import { notFound } from "next/navigation";
import { HELP_CATEGORIES } from "@/src/data/HelpCenterData";

// Prerender every category. The list is static, and without this the route is
// rendered on demand, which streams the layout's breadcrumb JSON-LD as RSC payload
// instead of emitting it as a <script> tag in the server HTML.
export function generateStaticParams() {
  return HELP_CATEGORIES.map((category) => ({ category: category.slug }));
}

// Server component: the category data is a static local list, so it needs no fetch,
// and reading params on the server replaces the useParams hook this route
// previously needed a client boundary for. The breadcrumb JSON-LD and the page
// metadata live in layout.tsx — see the note there about notFound() boundaries.
export default async function HelpCenterCategoryRoute({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: slug } = await params;
  const category = getHelpCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  // Only the slug crosses into the client component. The category object carries
  // a lucide icon component, and a function prop makes the route unserialisable
  // — HelpCategoryPage imports the same static list and resolves it there.
  return (
    <ProductLayout>
      <HelpCategoryPage slug={category.slug} />
    </ProductLayout>
  );
}
