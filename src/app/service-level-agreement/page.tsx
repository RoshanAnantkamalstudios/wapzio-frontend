import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import LegalDocumentPage from "@/src/components/legal/LegalDocumentPage";

/*
 * Rendered from the CMS record published by the legal seeder.
 *
 * Given its own route rather than left at /page/service-level-agreement because the
 * Terms and the Order Form cite these documents by URL, and a contract that
 * points at a link which redirects, or does not resolve, invites the argument
 * that the incorporated document was never made available.
 *
 * Publish with: node scripts/seed-legal-documents.js --apply --publish
 */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/service-level-agreement",
    fallbackTitle: "Service Level Agreement",
    fallbackDescription: "Uptime, support response targets and service credits.",
  });
}

export default function Page() {
  return <LegalDocumentPage slug="service-level-agreement" fallbackTitle="Service Level Agreement" />;
}
