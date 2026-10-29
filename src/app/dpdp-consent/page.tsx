import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema } from "@/src/lib/structured-data";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import React from "react";
import DpdpConsentPage from "@/src/components/features/DpdpConsentPage";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/dpdp-consent",
    slug: "dpdp-consent",
    fallbackTitle: "DPDP Consent Manager – 100% Compliant WhatsApp Data Protection",
    fallbackDescription: "Automate verifiable multi-lingual consent notices, opt-out preferences, and audit logs compliant with India's DPDP Act 2023.",
  });
}

export default async function DpdpConsentContainer() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What is India's DPDP Act 2023 and why does it affect WhatsApp marketing?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "The Digital Personal Data Protection (DPDP) Act 2023 mandates that businesses obtain explicit, verifiable, itemized consent in recognized regional languages before sending marketing messages, with severe penalties for non-compliance."
        }
      },
      {
        "@type": "Question",
        "name": "How does Wapzio ensure consent is verifiable?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Wapzio logs every consent interaction with an immutable record: the exact notice version presented, timestamp, channel identifier, affirmative action taken, and user language preference."
        }
      },
      {
        "@type": "Question",
        "name": "Can customers easily withdraw consent via WhatsApp?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! Customers can reply with keywords like 'STOP' or tap an in-chat 'Manage Preferences' button to immediately revoke consent. Our system instantly suppresses their number across all campaigns."
        }
      },
      {
        "@type": "Question",
        "name": "Does this protect my business from Meta account bans and regulatory penalties?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes. Honoring verified consent dramatically reduces user spam reports on WhatsApp (keeping your Meta quality rating Green) and insulates your business from DPDP non-compliance fines."
        }
      },
      {
        "@type": "Question",
        "name": "How does Wapzio handle multi-lingual consent notices for regional Indian languages?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Wapzio automatically detects user locale and presents consent notices and preference menus in 22 Eighth Schedule recognized Indian languages (including Hindi, Marathi, Tamil, Telugu, Bengali, and Gujarati)."
        }
      },
      {
        "@type": "Question",
        "name": "How are Data Principal Right to Erasure requests processed?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "When a customer submits a deletion request via chat or form, Wapzio triggers automated workflows to scrub their personal identifiers from broadcasting lists, archiving only the cryptographic deletion certificate for legal audits."
        }
      }
    ]
  };

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "DPDP Consent Manager", path: "/dpdp-consent" },
        ])}
      />
      <JsonLd data={faqSchema} />
      <DpdpConsentPage />
      {/* growthos-related */}
      <nav aria-label="Related pages">
        <h2>{"Related pages"}</h2>
        <ul>
          <li><a href="/services">{"WhatsApp CRM & Automation Development Services"}</a></li>
          <li><a href="/abandoned-cart-recovery">{"Recover 45%+ of Lost Carts on WhatsApp Automatically"}</a></li>
          <li><a href="/ai-whatsapp-agent">{"AI WhatsApp Agent for Sales & Customer Support"}</a></li>
        </ul>
      </nav>
      {/* /growthos-related */}
    </>
  );
}
