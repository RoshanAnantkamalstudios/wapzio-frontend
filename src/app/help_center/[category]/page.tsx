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
//
// Only the slug crosses into the client component. Passing the whole category
// object threw "Functions cannot be passed directly to Client Components" on
// every request: each entry carries `icon: Rocket`, a lucide-react component,
// and React cannot serialise a function across the server/client boundary.
//
// The failure was quiet in a way that made it hard to spot. The response had
// already begun streaming, so the status stayed 200 and curl reported success —
// but serialisation aborted partway, leaving HTML with no headings, no copy and
// no links, and a browser trying to hydrate that stream showed "This page
// couldn't load. A server error occurred."
//
// HelpCategoryPage already imports HELP_CATEGORIES itself, so looking the
// category up there costs nothing — and it stops the whole article tree being
// serialised into the RSC payload when it is already in the client bundle.
export default async function HelpCenterCategoryRoute({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: slug } = await params;

  // Still validated here so an unknown slug 404s on the server rather than
  // rendering an empty shell.
  if (!getHelpCategoryBySlug(slug)) {
    notFound();
  }

  return (
    <ProductLayout>
      <HelpCategoryPage categorySlug={slug} />
    </ProductLayout>
  );
}
