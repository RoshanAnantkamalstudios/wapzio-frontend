import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema, organizationId } from "@/src/lib/structured-data";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import React from "react";
import WhatsAppAutomationPage from "@/src/components/features/WhatsAppAutomationPage";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/whatsapp-automation",
    slug: "whatsapp-automation",
    fallbackTitle: "WhatsApp Automation – Visual Chatbots, Drip Sequences & Webhooks",
    fallbackDescription: "Build powerful WhatsApp chatbots visually. Automate welcome sequences, interactive menus, order updates, and CRM sync with no code.",
  });
}

export default async function WhatsAppAutomationContainer() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "Do I need coding experience to build WhatsApp automations?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Not at all! Wapzio's visual workflow builder is 100% no-code. You can drag and drop trigger nodes, interactive message buttons, logic conditions, and webhooks in minutes."
        }
      },
      {
        "@type": "Question",
        "name": "Can I automate WhatsApp notifications from my existing website or app?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes. Wapzio provides instant REST APIs and inbound webhooks so your store or SaaS application can trigger automated WhatsApp messages on user actions (like signup, order placed, payment failed, etc.)."
        }
      },
      {
        "@type": "Question",
        "name": "What types of interactive messages can I send?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "You can send WhatsApp Quick Reply buttons (up to 3), Call-To-Action buttons, 10-item List menus, Product Catalog messages, Media files (PDF, images, videos), and WhatsApp interactive forms."
        }
      },
      {
        "@type": "Question",
        "name": "How does the system handle messages outside business hours?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "You can configure time-based branching: automatically deploy custom out-of-office flows, collect contact details, or let your AI Agent handle inquiries until your team returns."
        }
      },
      {
        "@type": "Question",
        "name": "Can I set up automated multi-day drip campaigns on WhatsApp?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! You can configure sequence delay timers (e.g. wait 2 hours, wait 3 days) to deliver automated onboarding, educational tips, review requests, and follow-ups with automatic condition checks."
        }
      },
      {
        "@type": "Question",
        "name": "How does Wapzio ensure high message delivery rates without number bans?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Wapzio connects directly to the official Meta Cloud API with intelligent rate-limiting, opt-out compliance filters, and automatic phone number quality monitoring."
        }
      }
    ]
  };

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Wapzio WhatsApp Automation",
    "operatingSystem": "Web",
    "applicationCategory": "BusinessApplication",
    // Links this product entity back to the canonical Wapzio Organization so
    // AI engines can associate WhatsApp Automation with the company that makes it.
    "publisher": {
      "@id": organizationId()
    }
  };

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "WhatsApp Automation", path: "/whatsapp-automation" },
        ])}
      />
      <JsonLd data={faqSchema} />
      <JsonLd data={softwareSchema} />
      <WhatsAppAutomationPage />
    </>
  );
}
