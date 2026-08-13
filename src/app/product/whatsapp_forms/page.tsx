import FormsPage from "@/src/components/product/whatsapp_forms/FormsPage";
import { getCmsPageBySlug } from "@/src/lib/cms.server";

// Server component: CMS content is fetched during render so the copy ships in the
// initial HTML. The presentational tree stays a client component — it still needs
// hooks for its CTA and animations — but receives the data as props instead of
// fetching it in the browser, which is what left crawlers looking at a spinner.
export default async function WhatsappFormsContainer() {
  const pageData = await getCmsPageBySlug("whatsapp_forms");

  return <FormsPage pageData={pageData} />;
}
