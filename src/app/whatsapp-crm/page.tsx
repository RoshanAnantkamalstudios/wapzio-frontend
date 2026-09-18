import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema } from "@/src/lib/structured-data";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import React from "react";
import WhatsAppCrmPage from "@/src/components/features/WhatsAppCrmPage";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/whatsapp-crm",
    slug: "whatsapp-crm",
    fallbackTitle: "WhatsApp CRM – Shared Team Inbox & Visual Kanban Pipelines",
    fallbackDescription: "Collaborative WhatsApp CRM with multi-agent inbox, visual Kanban pipelines, automated round-robin assignment, and agent analytics.",
  });
}

export default async function WhatsAppCrmContainer() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "Can multiple team members use one WhatsApp number at the same time?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! With Wapzio's official Cloud API Shared Inbox, your entire team (sales, support, billing) can log in from desktop or mobile and handle conversations simultaneously without disconnecting each other."
        }
      },
      {
        "@type": "Question",
        "name": "Can agents see each other's chats?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "You have complete control over permissions. You can configure agents to only see chats assigned to them, or allow team leads and admins to view all organization chats."
        }
      },
      {
        "@type": "Question",
        "name": "Can we write private internal notes on WhatsApp chats?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! You can leave internal comments visible only to your teammates right inside the chat window, and tag colleagues using @mentions for quick consultation."
        }
      },
      {
        "@type": "Question",
        "name": "Does it integrate with other CRMs like Zoho, Salesforce, or HubSpot?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, Wapzio offers two-way contact syncing and activity logging with major external CRMs and databases."
        }
      },
      {
        "@type": "Question",
        "name": "How does auto-assignment of incoming chats work?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "You can assign chats automatically using Round Robin distribution, load balancing based on active agent capacity, or direct routing based on customer tags and language."
        }
      },
      {
        "@type": "Question",
        "name": "Can I manage sales pipelines and deal stages directly in WhatsApp?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! Wapzio includes visual Kanban pipeline boards where reps can drag and drop deals across stages (e.g. Lead, Demo Booked, Proposal Sent, Won) directly alongside their chat messages."
        }
      }
    ]
  };

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Wapzio WhatsApp CRM",
    "operatingSystem": "All",
    "applicationCategory": "BusinessApplication",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    }
  };

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "WhatsApp CRM", path: "/whatsapp-crm" },
        ])}
      />
      <JsonLd data={faqSchema} />
      <JsonLd data={softwareSchema} />
      <WhatsAppCrmPage />
    </>
  );
}
