import type { Metadata } from "next";
import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema, faqSchema } from "@/src/lib/structured-data";
import { ROUTE_LABELS } from "@/src/constants/cms-canonical";
import { buildMarketingMetadata } from "@/src/lib/seo";
import CatalogPage from "@/src/components/product/catalog/CatalogPage";
import { getCmsPageBySlug } from "@/src/lib/cms.server";

// Server component: CMS content is fetched during render so the copy ships in the
// initial HTML rather than arriving after a client-side request.
//
// This page reads two slugs: the CMS entry has lived under both "catalog" and
// "product-catalog", so the newer slug wins and the older one is the fallback for
// installs that still hold the content there.
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/product/catalog",
    slug: "catalog",
    fallbackTitle: "Turn WhatsApp into a Direct Storefront for Customers",
    fallbackDescription: "Showcase digital menus, sync stock categories, and let shoppers browse, build carts, and request secure billing links inside WhatsApp.",
  });
}

export default async function CatalogContainer() {
  const [catalog, productCatalog] = await Promise.all([
    getCmsPageBySlug("catalog"),
    getCmsPageBySlug("product-catalog"),
  ]);

  const pageData = catalog ?? productCatalog;

  // Built from the exact array CatalogPage renders; omitted when the CMS has none.
  const faqItems = pageData?.data?.dynamic_content?.faqs?.items;

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: ROUTE_LABELS["catalog"], path: "/product/catalog" },
        ])}
      />
      {Array.isArray(faqItems) && faqItems.length > 0 && (
        <JsonLd data={faqSchema(faqItems)} />
      )}
      <CatalogPage pageData={pageData} />
    </>
  );
}
