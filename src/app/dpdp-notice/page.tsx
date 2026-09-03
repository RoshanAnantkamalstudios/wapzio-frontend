import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import LegalDocumentPage from "@/src/components/legal/LegalDocumentPage";

/*
 * Rendered from the CMS record published by the legal seeder.
 *
 * Given its own address rather than left at /page/dpdp-notice: these are
 * cited by URL from the Terms, the Order Form and the footer, and a document a
 * contract incorporates should not live behind a redirect.
 *
 * Publish with: node scripts/seed-legal-documents.js --apply --publish
 */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/dpdp-notice",
    fallbackTitle: "DPDP Notice",
    fallbackDescription: "The itemised notice required by section 5 of the Digital Personal Data Protection Act, 2023.",
  });
}

export default function Page() {
  return <LegalDocumentPage slug="dpdp-notice" fallbackTitle="DPDP Notice" />;
}
