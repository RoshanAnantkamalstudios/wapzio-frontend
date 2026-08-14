import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";

/**
 * Client page (the calculator is all local state), so metadata lives in this
 * sibling layout. See the link-generator layout for why these routes need one.
 *
 * Title and description come from the calculator's own h1 and lead paragraph in
 * components/tools/pricing-calculator/WhatsAppPricingCalculator.tsx. The h1 reads
 * "FREE WhatsApp Business Pricing Calculator" in shouting caps for the visual
 * treatment; sentence case here because a title in caps reads as spam in a result.
 */
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/free-tools/whatsapp-pricing-calculator",
    fallbackTitle: "Free WhatsApp Business Pricing Calculator",
    fallbackDescription:
      "Calculate your estimated WhatsApp Business API usage costs. See exactly how Meta's per-message pricing works for different template categories.",
  });
}

export default function WhatsAppPricingCalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
