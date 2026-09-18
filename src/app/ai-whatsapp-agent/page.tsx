import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema } from "@/src/lib/structured-data";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import React from "react";
import AiWhatsAppAgentPage from "@/src/components/features/AiWhatsAppAgentPage";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/ai-whatsapp-agent",
    slug: "ai-whatsapp-agent",
    fallbackTitle: "AI WhatsApp Agent – Conversational RAG AI for WhatsApp Support & Sales",
    fallbackDescription: "Deploy intelligent AI agents on WhatsApp trained on your knowledge base, PDFs, and website to answer questions, qualify leads, and close deals.",
  });
}

export default async function AiWhatsAppAgentContainer() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "How do I train the AI WhatsApp Agent on my company's knowledge?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Simply upload your business documents (PDFs, Word docs, CSVs) or paste your website URL. Our RAG engine indexes your knowledge base in seconds so the bot can answer specific questions accurately."
        }
      },
      {
        "@type": "Question",
        "name": "Can the AI understand and reply to WhatsApp voice notes?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! The AI WhatsApp Agent transcribes incoming voice notes automatically, understands the context, and responds in text or voice matching user preference."
        }
      },
      {
        "@type": "Question",
        "name": "How do you prevent the AI from making up false information (hallucinations)?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "We enforce strict retrieval guardrails: the AI is strictly instructed to answer based only on your approved knowledge base and catalog, and will politely escalate to a human agent when uncertain."
        }
      },
      {
        "@type": "Question",
        "name": "Can the AI send product images and catalog links in chat?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! If integrated with your WhatsApp Catalog or Shopify store, the AI can show product cards, prices, and direct checkout buttons."
        }
      },
      {
        "@type": "Question",
        "name": "Can the AI WhatsApp Agent book meetings and appointments automatically?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! It connects with Google Calendar, Outlook, and Calendly to check real-time availability and confirm booking slots directly inside the WhatsApp conversation."
        }
      },
      {
        "@type": "Question",
        "name": "How many languages can the AI WhatsApp Agent converse in?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "The agent natively supports over 95 languages (including English, Spanish, Arabic, Portuguese, French, Hindi, and regional dialects) with automatic language detection on the user's very first message."
        }
      }
    ]
  };

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Wapzio AI WhatsApp Agent",
    "operatingSystem": "All",
    "applicationCategory": "BusinessApplication",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.9",
      "reviewCount": "240"
    }
  };

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "AI WhatsApp Agent", path: "/ai-whatsapp-agent" },
        ])}
      />
      <JsonLd data={faqSchema} />
      <JsonLd data={softwareSchema} />
      <AiWhatsAppAgentPage />
    </>
  );
}
