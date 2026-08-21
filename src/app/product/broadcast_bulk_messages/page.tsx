import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema, faqSchema } from "@/src/lib/structured-data";
import { ROUTE_LABELS } from "@/src/constants/cms-canonical";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import BroadcastBulkMessagesPage from "@/src/components/product/broadcast_bulk_messages/BroadcastBulkMessagesPage";
import ProductLayout from "@/src/components/product/ProductLayout";
import { getCmsPageBySlug } from "@/src/lib/cms.server";

// CMS-backed: rendered per request rather than served from the build-time
// prerender. These pages were frozen at whatever the last deploy built - an
// image swapped in the admin panel never reached the public site - because the
// route stayed a static prerender and nothing invalidated it. Freshness is now
// handled by the 60s memo in cms.server.ts, not by Next's route cache.
export const dynamic = "force-dynamic";


// Server component: CMS content is fetched during render so the copy ships in the
// initial HTML. The presentational tree stays a client component — it still needs
// hooks for its CTA and animations — but receives the data as props instead of
// fetching it in the browser, which is what left crawlers looking at a spinner.
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/product/broadcast_bulk_messages",
    slug: "broadcast_bulk_messages",
    fallbackTitle: "Scale Your Customer Reach Across All Social Channels",
    fallbackDescription: "Connect with your audience everywhere - WhatsApp, Instagram, Facebook, and Telegram.",
  });
}

export default async function BroadcastBulkMessagesContainer() {
  const pageData = await getCmsPageBySlug("broadcast_bulk_messages");

  // FAQ markup is built from dynamic_content.faqs.items — the exact array the
  // page renders. When the CMS supplies none the component falls back to its own
  // hardcoded list, and no FAQPage is emitted rather than risk markup that does
  // not match what a visitor sees.
  const faqItems = pageData?.data?.dynamic_content?.faqs?.items;


  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: ROUTE_LABELS["broadcast_bulk_messages"], path: "/product/broadcast_bulk_messages" },
        ])}
      />
      {Array.isArray(faqItems) && faqItems.length > 0 && (
        <JsonLd data={faqSchema(faqItems)} />
      )}
      <ProductLayout>
        <BroadcastBulkMessagesPage pageData={pageData} />
      </ProductLayout>
    </>
  );
}
