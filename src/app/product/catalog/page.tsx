import type { Metadata } from "next";
import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema, faqSchema } from "@/src/lib/structured-data";
import { ROUTE_LABELS } from "@/src/constants/cms-canonical";
import { buildMarketingMetadata } from "@/src/lib/seo";
import CatalogPage from "@/src/components/product/catalog/CatalogPage";
import { getCmsPageBySlug } from "@/src/lib/cms.server";

// CMS-backed: rendered per request rather than served from the build-time
// prerender. These pages were frozen at whatever the last deploy built - an
// image swapped in the admin panel never reached the public site - because the
// route stayed a static prerender and nothing invalidated it. Freshness is now
// handled by the 60s memo in cms.server.ts, not by Next's route cache.
export const dynamic = "force-dynamic";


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

import { cataloguesFaqItems as fallbackFaqs } from "@/src/data/product";

export default async function CatalogContainer() {
  const [catalog, productCatalog] = await Promise.all([
    getCmsPageBySlug("catalog"),
    getCmsPageBySlug("product-catalog"),
  ]);

  const pageData = catalog ?? productCatalog;

  const rawFaqs = pageData?.data?.dynamic_content?.faqs?.items;
  const faqList = Array.isArray(rawFaqs) && rawFaqs.length > 0 ? rawFaqs : fallbackFaqs;

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: ROUTE_LABELS["catalog"], path: "/product/catalog" },
        ])}
      />
      {Array.isArray(faqList) && faqList.length > 0 && (
        <JsonLd data={faqSchema(faqList)} />
      )}
      <CatalogPage pageData={pageData} />
    </>
  );
}
