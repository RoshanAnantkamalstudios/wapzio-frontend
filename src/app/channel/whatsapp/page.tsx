import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema } from "@/src/lib/structured-data";
import { ROUTE_LABELS } from "@/src/constants/cms-canonical";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import WhatsAppPage from "@/src/components/channel/whatsapp/WhatsAppPage";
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
    path: "/channel/whatsapp",
    slug: "whatsapp",
    fallbackTitle: "Official WhatsApp Connection & Automation",
    fallbackDescription: "Scale your sales and support on WhatsApp using team shared inboxes, visual flows, bulk marketing campaigns, AI support, and CRM integrations.",
  });
}

export default async function WhatsAppChannelPage() {
  const pageData = await getCmsPageBySlug("whatsapp");


  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: ROUTE_LABELS["whatsapp"], path: "/channel/whatsapp" },
        ])}
      />
      <ProductLayout>
        <WhatsAppPage pageData={pageData} />
      </ProductLayout>
    </>
  );
}
