import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import AutomationPage from "@/src/components/product/automation_builder/AutomationPage";
import { getCmsPageBySlug } from "@/src/lib/cms.server";

// Server component: CMS content is fetched during render so the copy ships in the
// initial HTML. The presentational tree stays a client component — it still needs
// hooks for its CTA and animations — but receives the data as props instead of
// fetching it in the browser, which is what left crawlers looking at a spinner.
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/product/automation_builder",
    slug: "automation_builder",
    fallbackTitle: "Automate Conversations Visually Without Any Code",
    fallbackDescription: "Build powerful WhatsApp chatbots visually with drag-and-drop flow nodes.",
  });
}

export default async function AutomationBuilderContainer() {
  const pageData = await getCmsPageBySlug("automation_builder");

  return <AutomationPage pageData={pageData} />;
}
