import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import React from "react";
import AICallingPage from "@/src/components/product/ai_calling/AICallingPage";
import { getCmsPageBySlug } from "@/src/lib/cms.server";

// Server component: the CMS content is fetched during render so the copy ships
// in the initial HTML. AICallingPage stays a client component — it still needs
// the router and auth state for its CTA — but it now receives the data as props
// instead of fetching it in the browser, which is what left crawlers looking at
// a spinner.
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/product/ai_calling",
    slug: "ai_calling",
    fallbackTitle: "Automate Voice Calls with AI Call Agents",
    fallbackDescription: "Configure custom voice bots to answer customer calls, run automated AI support prompts, and connect with external API systems.",
  });
}

export default async function AICallingContainer() {
  const pageData = await getCmsPageBySlug("ai_calling");

  return <AICallingPage pageData={pageData} />;
}
