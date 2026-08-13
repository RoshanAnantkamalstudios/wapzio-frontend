import CatalogPage from "@/src/components/product/catalog/CatalogPage";
import { getCmsPageBySlug } from "@/src/lib/cms.server";

// Server component: CMS content is fetched during render so the copy ships in the
// initial HTML rather than arriving after a client-side request.
//
// This page reads two slugs: the CMS entry has lived under both "catalog" and
// "product-catalog", so the newer slug wins and the older one is the fallback for
// installs that still hold the content there.
export default async function CatalogContainer() {
  const [catalog, productCatalog] = await Promise.all([
    getCmsPageBySlug("catalog"),
    getCmsPageBySlug("product-catalog"),
  ]);

  const pageData = catalog ?? productCatalog;

  return <CatalogPage pageData={pageData} />;
}
