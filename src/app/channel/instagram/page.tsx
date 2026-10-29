import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema, faqSchema } from "@/src/lib/structured-data";
import { ROUTE_LABELS } from "@/src/constants/cms-canonical";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import InstagramPage from "@/src/components/channel/instagram/InstagramPage";
import ProductLayout from "@/src/components/product/ProductLayout";
import { getCmsPageBySlug } from "@/src/lib/cms.server";
import { instagramFaqItems as fallbackFaqs } from "@/src/data/ChannelConnectionInfo";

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
    path: "/channel/instagram",
    slug: "instagram",
    fallbackTitle: "Instagram DM Automation & Comment Triggers",
    fallbackDescription: "Convert Instagram comments and story mentions into automated DM chats, product catalog shares, discount codes, and active sales pipelines.",
  });
}

export default async function InstagramChannelPage() {
  const pageData = await getCmsPageBySlug("instagram");

  const rawFaqs = pageData?.data?.dynamic_content?.faqs?.items;
  const faqList = Array.isArray(rawFaqs) && rawFaqs.length > 0 ? rawFaqs : fallbackFaqs;

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: ROUTE_LABELS["instagram"], path: "/channel/instagram" },
        ])}
      />
      {Array.isArray(faqList) && faqList.length > 0 && (
        <JsonLd data={faqSchema(faqList)} />
      )}
      <ProductLayout>
        <InstagramPage pageData={pageData} />
      </ProductLayout>
      {/* growthos-related */}
      <nav aria-label="Related pages">
        <h2>{"Related pages"}</h2>
        <ul>
          <li><a href="/instagram-automation">{"Instagram Automation Platform for Comments, Stories & DMs"}</a></li>
          <li><a href="/channel/facebook">{"Facebook Messenger Automation for Sales & Lead Capture"}</a></li>
          <li><a href="/channel/whatsapp">{"WhatsApp Business API Platform for Modern Businesses"}</a></li>
        </ul>
      </nav>
      {/* /growthos-related */}
    </>
  );
}
