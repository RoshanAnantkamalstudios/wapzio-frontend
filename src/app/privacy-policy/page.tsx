import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import LegalDocumentPage from "@/src/components/legal/LegalDocumentPage";

/*
 * Rendered from the CMS, not from this file.
 *
 * This page was ~378 lines of hardcoded markup. Two problems with that,
 * neither visible until someone checked: the text could only change by a deploy
 * (so it sat in production carrying "[website_placeholder]"), and the acceptance
 * ledger hashes the CMS record — meaning every recorded acceptance proved
 * agreement to a document that was never on screen. The hash has to cover the
 * words the customer actually read.
 *
 * Publish the text with: node scripts/seed-legal-documents.js --apply --publish
 */
/*
 * Server-rendered on every request, like the other CMS-backed marketing
 * routes. cms.server.ts reads uncached and keeps its own 60s in-process TTL,
 * so a legal document edited in the admin panel is live within the minute
 * instead of frozen at whatever the last deploy prerendered.
 */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/privacy-policy",
    fallbackTitle: "Privacy Policy",
    fallbackDescription: "How we collect, use, share and protect personal data, and the rights you have over it.",
  });
}

export default function PrivacyPolicyPage() {
  return <LegalDocumentPage slug="privacy-policy" fallbackTitle="Privacy Policy" />;
}
