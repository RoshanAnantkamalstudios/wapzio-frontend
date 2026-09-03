import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import LegalDocumentPage from "@/src/components/legal/LegalDocumentPage";

/*
 * Rendered from the CMS record published by the legal seeder.
 *
 * Given its own address rather than left at /page/whatsapp-consent-policy: these are
 * cited by URL from the Terms, the Order Form and the footer, and a document a
 * contract incorporates should not live behind a redirect.
 *
 * Publish with: node scripts/seed-legal-documents.js --apply --publish
 */
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/whatsapp-consent-policy",
    fallbackTitle: "WhatsApp Consent, Opt-In & Messaging Policy",
    fallbackDescription: "The consent, opt-in and opt-out rules that apply to every message sent through the platform.",
  });
}

export default function Page() {
  return <LegalDocumentPage slug="whatsapp-consent-policy" fallbackTitle="WhatsApp Consent, Opt-In & Messaging Policy" />;
}
