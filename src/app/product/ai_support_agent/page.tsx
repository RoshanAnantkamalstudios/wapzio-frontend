import type { Metadata } from "next";
import AISupportPage from "@/src/components/product/ai_support_agent/AISupportPage";
import { buildMarketingMetadata } from "@/src/lib/seo";
import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema } from "@/src/lib/structured-data";
import { ROUTE_LABELS } from "@/src/constants/cms-canonical";

// Unlike its siblings this page has no CMS record — its copy is hardcoded in
// AISupportPage. The component moved out of the route so this file can be a
// server component and export generateMetadata; a "use client" page cannot.
// Title and description below are the component's own hero copy, verbatim.
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/product/ai_support_agent",
    fallbackTitle: "Let AI resolve your customer support chats 24/7",
    fallbackDescription:
      "Train an AI agent on your business documents (PDFs, Website, FAQs) to instantly answer customer questions.",
  });
}

// No FAQPage here: unlike its siblings this page renders no FAQ section, and
// markup without matching visible content is a violation rather than a bonus.
export default function AISupportAgentContainer() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: ROUTE_LABELS["ai_support_agent"], path: "/product/ai_support_agent" },
        ])}
      />
      <AISupportPage />
    </>
  );
}
