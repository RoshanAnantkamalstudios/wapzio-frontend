import BroadcastBulkMessagesPage from "@/src/components/product/broadcast_bulk_messages/BroadcastBulkMessagesPage";
import ProductLayout from "@/src/components/product/ProductLayout";
import { getCmsPageBySlug } from "@/src/lib/cms.server";

// Server component: CMS content is fetched during render so the copy ships in the
// initial HTML. The presentational tree stays a client component — it still needs
// hooks for its CTA and animations — but receives the data as props instead of
// fetching it in the browser, which is what left crawlers looking at a spinner.
export default async function BroadcastBulkMessagesContainer() {
  const pageData = await getCmsPageBySlug("broadcast_bulk_messages");

  return (
    <ProductLayout>
      <BroadcastBulkMessagesPage pageData={pageData} />
    </ProductLayout>
  );
}
