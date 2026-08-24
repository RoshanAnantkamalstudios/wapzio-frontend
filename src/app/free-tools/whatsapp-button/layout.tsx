import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";

/**
 * Client page (the widget builder is live-preview state), so metadata lives in this
 * sibling layout. See the link-generator layout for why these routes need one.
 *
 * The copy is the page's own CommonHeader, verbatim — keep the two in step.
 *
 * Both previously read "Chatbot Widget Configuration", which described the widget
 * builder to someone already inside the product rather than to someone searching
 * for the tool. The page ranked for nothing as a result: the phrase has no search
 * demand, while "whatsapp button generator" and "whatsapp chat button for website"
 * do, and the page's own body copy already uses that language throughout.
 */
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/free-tools/whatsapp-button",
    fallbackTitle: "Free WhatsApp Button Generator",
    fallbackDescription:
      "Build a free WhatsApp chat button for your website. Customise the colours and greeting, then copy the embed code — no signup required.",
  });
}

export default function WhatsAppButtonLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
