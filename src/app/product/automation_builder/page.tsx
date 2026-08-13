import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema, faqSchema } from "@/src/lib/structured-data";
import { ROUTE_LABELS } from "@/src/constants/cms-canonical";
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
          { name: ROUTE_LABELS["automation_builder"], path: "/product/automation_builder" },
        ])}
      />
      {Array.isArray(faqItems) && faqItems.length > 0 && (
        <JsonLd data={faqSchema(faqItems)} />
      )}
      <AutomationPage pageData={pageData} />
    </>
  );
}
