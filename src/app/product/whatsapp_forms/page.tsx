import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import FormsPage from "@/src/components/product/whatsapp_forms/FormsPage";
import { getCmsPageBySlug } from "@/src/lib/cms.server";

// Server component: CMS content is fetched during render so the copy ships in the
// initial HTML. The presentational tree stays a client component — it still needs
// hooks for its CTA and animations — but receives the data as props instead of
// fetching it in the browser, which is what left crawlers looking at a spinner.
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/product/whatsapp_forms",
    slug: "whatsapp_forms",
    fallbackTitle: "Interactive forms that live inside WhatsApp",
    fallbackDescription: "Capture leads, feedback, and bookings with drag-and-drop forms that render natively in WhatsApp. No external links, no redirects.",
  });
}

export default async function WhatsappFormsContainer() {
  const pageData = await getCmsPageBySlug("whatsapp_forms");

  return <FormsPage pageData={pageData} />;
}
