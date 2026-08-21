import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema, faqSchema } from "@/src/lib/structured-data";
import { ROUTE_LABELS } from "@/src/constants/cms-canonical";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import React from "react";
import AICallingPage from "@/src/components/product/ai_calling/AICallingPage";
import { getCmsPageBySlug } from "@/src/lib/cms.server";

// CMS-backed: rendered per request rather than served from the build-time
// prerender. These pages were frozen at whatever the last deploy built - an
// image swapped in the admin panel never reached the public site - because the
// route stayed a static prerender and nothing invalidated it. Freshness is now
// handled by the 60s memo in cms.server.ts, not by Next's route cache.
export const dynamic = "force-dynamic";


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
          { name: ROUTE_LABELS["ai_calling"], path: "/product/ai_calling" },
        ])}
      />
      {Array.isArray(faqItems) && faqItems.length > 0 && (
        <JsonLd data={faqSchema(faqItems)} />
      )}
      <AICallingPage pageData={pageData} />
    </>
  );
}
