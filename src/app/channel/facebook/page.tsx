import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import FacebookPage from "@/src/components/channel/facebook/FacebookPage";
import ProductLayout from "@/src/components/product/ProductLayout";
import { getCmsPageBySlug } from "@/src/lib/cms.server";

// Server component: CMS content is fetched during render so the copy ships in the
// initial HTML. The presentational tree stays a client component — it still needs
// hooks for its CTA and animations — but receives the data as props instead of
// fetching it in the browser, which is what left crawlers looking at a spinner.
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/channel/facebook",
    slug: "facebook",
    fallbackTitle: "Facebook Business Page & Lead Ads Syncing",
    fallbackDescription: "Connect your Facebook business pages, automatically sync contact details from lead ads, track campaigns, and deploy automated responses.",
  });
}

export default async function FacebookChannelPage() {
  const pageData = await getCmsPageBySlug("facebook");

  return (
    <ProductLayout>
      <FacebookPage pageData={pageData} />
    </ProductLayout>
  );
}
