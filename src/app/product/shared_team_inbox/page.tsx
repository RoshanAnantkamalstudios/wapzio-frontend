import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import SharedInboxPage from "@/src/components/product/shared_team_inbox/SharedInboxPage";
import ProductLayout from "@/src/components/product/ProductLayout";
import { getCmsPageBySlug } from "@/src/lib/cms.server";

// Server component: CMS content is fetched during render so the copy ships in the
// initial HTML. The presentational tree stays a client component — it still needs
// hooks for its CTA and animations — but receives the data as props instead of
// fetching it in the browser, which is what left crawlers looking at a spinner.
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/product/shared_team_inbox",
    slug: "shared_team_inbox",
    fallbackTitle: "One Unified Shared Inbox for Collaboration",
    fallbackDescription: "Bring all your WhatsApp, Instagram, and Facebook conversations into a single desktop viewport.",
  });
}

export default async function SharedTeamInboxContainer() {
  const pageData = await getCmsPageBySlug("shared_team_inbox");

  return (
    <ProductLayout>
      <SharedInboxPage pageData={pageData} />
    </ProductLayout>
  );
}
