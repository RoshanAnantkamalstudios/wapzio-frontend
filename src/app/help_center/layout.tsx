import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import { HELP_CATEGORIES, getTotalArticleCount } from "@/src/data/HelpCenterData";

/**
 * HelpCenterHome is a client component (it holds the search query), so the help
 * centre index cannot export generateMetadata itself — this layout carries it.
 *
 * It wraps /help_center/[category] too, but that route has its own layout with its
 * own generateMetadata, and the closest one wins per field, so the categories keep
 * their specific titles.
 *
 * The h1 is "Got Questions? Ask us anything 🙂" — real copy, but it names neither
 * the product nor the subject, which is the whole job of a title in a result list.
 * The counts line under the search box says what the page actually is, and the
 * category names are on the page, so the title is built from those instead.
 */
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/help_center",
    fallbackTitle: "Help Center",
    // The counts alone came to 64 characters and named no subject, so Google had
    // nothing to match a query against and rewrote the snippet. Leading with what
    // the articles cover gives it something to use; the counts still follow.
    fallbackDescription: `Setup guides and answers for the WhatsApp Business API — onboarding, phone number rules, Meta verification, pricing and billing. ${getTotalArticleCount()} articles across ${HELP_CATEGORIES.length} categories.`,
  });
}

export default function HelpCenterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
