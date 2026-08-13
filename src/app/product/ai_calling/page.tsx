import React from "react";
import AICallingPage from "@/src/components/product/ai_calling/AICallingPage";
import { getCmsPageBySlug } from "@/src/lib/cms.server";

// Server component: the CMS content is fetched during render so the copy ships
// in the initial HTML. AICallingPage stays a client component — it still needs
// the router and auth state for its CTA — but it now receives the data as props
// instead of fetching it in the browser, which is what left crawlers looking at
// a spinner.
export default async function AICallingContainer() {
  const pageData = await getCmsPageBySlug("ai_calling");

  return <AICallingPage pageData={pageData} />;
}
