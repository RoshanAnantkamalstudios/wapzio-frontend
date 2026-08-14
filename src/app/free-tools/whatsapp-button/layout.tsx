import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";

/**
 * Client page (the widget builder is live-preview state), so metadata lives in this
 * sibling layout. See the link-generator layout for why these routes need one.
 *
 * The copy is the page's own CommonHeader, verbatim. It is written as a dashboard
 * panel heading rather than as a landing page for a public tool, which makes for a
 * weak search snippet — but rewriting it means changing what the visitor reads, not
 * just the metadata, so that belongs with the Phase 6 headings work rather than here.
 */
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/free-tools/whatsapp-button",
    fallbackTitle: "Chatbot Widget Configuration",
    fallbackDescription:
      "Customize your chatbot widget and generate the embed script for seamless integration.",
  });
}

export default function WhatsAppButtonLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
