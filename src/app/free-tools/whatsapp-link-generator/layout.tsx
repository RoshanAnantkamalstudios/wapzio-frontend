import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";

/**
 * The page itself is a client component (it holds the generated-link state), so it
 * cannot export generateMetadata — this sibling layout carries it instead.
 *
 * The route is in ownsItsMetadata(), which stops DynamicSettingsProvider writing a
 * title client-side, so without this the highest-priority page in the sitemap
 * rendered with no <title> at all. Title and description are the page's own h1 and
 * the line beneath it, verbatim.
 */
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/free-tools/whatsapp-link-generator",
    fallbackTitle: "Free WhatsApp Link Generator",
    fallbackDescription:
      "Create a click-to-chat WhatsApp link and QR code for your business number — free, no signup required.",
  });
}

export default function WhatsAppLinkGeneratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
