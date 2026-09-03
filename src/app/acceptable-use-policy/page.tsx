import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import LegalDocumentPage from "@/src/components/legal/LegalDocumentPage";

/*
 * Rendered from the CMS record published by the legal seeder.
 *
 * Given its own address rather than left at /page/acceptable-use-policy: these are
 * cited by URL from the Terms, the Order Form and the footer, and a document a
 * contract incorporates should not live behind a redirect.
 *
 * Publish with: node scripts/seed-legal-documents.js --apply --publish
 */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/acceptable-use-policy",
    fallbackTitle: "Acceptable Use Policy",
    fallbackDescription: "What may and may not be sent through the platform, and how breaches are enforced.",
  });
}

export default function Page() {
  return <LegalDocumentPage slug="acceptable-use-policy" fallbackTitle="Acceptable Use Policy" />;
}
