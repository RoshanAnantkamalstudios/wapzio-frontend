import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema, faqSchema } from "@/src/lib/structured-data";
import { ROUTE_LABELS } from "@/src/constants/cms-canonical";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import TelegramPage from "@/src/components/channel/telegram/TelegramPage";
import ProductLayout from "@/src/components/product/ProductLayout";
import { getCmsPageBySlug } from "@/src/lib/cms.server";
import { telegramFaqItems as fallbackFaqs } from "@/src/data/ChannelConnectionInfo";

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
    path: "/channel/telegram",
    slug: "telegram",
    fallbackTitle: "Telegram Customer Chat & Bot Automation",
    fallbackDescription: "Link your Telegram support chat, set up automatic keyword reply rules, schedule messages, and view all histories in one simple dashboard.",
  });
}

export default async function TelegramChannelPage() {
  const pageData = await getCmsPageBySlug("telegram");

  const rawFaqs = pageData?.data?.dynamic_content?.faqs?.items;
  const faqList = Array.isArray(rawFaqs) && rawFaqs.length > 0 ? rawFaqs : fallbackFaqs;

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: ROUTE_LABELS["telegram"], path: "/channel/telegram" },
        ])}
      />
      {Array.isArray(faqList) && faqList.length > 0 && (
        <JsonLd data={faqSchema(faqList)} />
      )}
      <ProductLayout>
        <TelegramPage pageData={pageData} />
      </ProductLayout>
    </>
  );
}
