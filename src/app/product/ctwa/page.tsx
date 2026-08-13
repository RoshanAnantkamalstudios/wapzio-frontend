import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import CtwaPage from "@/src/components/product/ctwa/CtwaPage";
import { getCmsPageBySlug } from "@/src/lib/cms.server";

// Server component: CMS content is fetched during render so the copy ships in the
// initial HTML. The presentational tree stays a client component — it still needs
// hooks for its CTA and animations — but receives the data as props instead of
// fetching it in the browser, which is what left crawlers looking at a spinner.
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/product/ctwa",
    slug: "ctwa",
    fallbackTitle: "Turn Facebook & Instagram Ads into Live WhatsApp Chats",
    fallbackDescription: "Create, manage, and optimize Facebook & Instagram ad campaigns that drive users directly into WhatsApp conversations.",
  });
}

export default async function CtwaContainer() {
  const pageData = await getCmsPageBySlug("ctwa");

  return <CtwaPage pageData={pageData} />;
}
