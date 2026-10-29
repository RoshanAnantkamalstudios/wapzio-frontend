import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema, organizationId } from "@/src/lib/structured-data";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import React from "react";
import AiCallAgentPage from "@/src/components/features/AiCallAgentPage";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/ai-call-agent",
    slug: "ai-call-agent",
    fallbackTitle: "AI Call Agent – Autonomous Voice Telephony & Calling AI",
    fallbackDescription: "Deploy intelligent voice AI agents that answer customer calls, handle outbound sales, and book appointments 24/7 with ultra-low latency.",
  });
}

export default async function AiCallAgentContainer() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "How natural does the AI Call Agent sound?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Our AI Call Agents use state-of-the-art neural voice models capable of dynamic intonation, breathing pauses, and natural speech rhythm with under 450ms latency."
        }
      },
      {
        "@type": "Question",
        "name": "Can the AI transfer calls to a human agent when needed?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! The AI can execute a warm transfer to your support team via SIP/PSTN while passing the entire live transcript and context summary."
        }
      },
      {
        "@type": "Question",
        "name": "Can I connect my existing phone numbers and SIP trunks?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, Wapzio supports custom SIP trunks, Twilio, Exotel, Plivo, and virtual numbers across 60+ countries with simple zero-code webhook configuration."
        }
      },
      {
        "@type": "Question",
        "name": "Is call recording and transcription supported?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, every call includes full audio recording, timestamped diarized transcripts, sentiment classification, key action items, and automated CRM field sync."
        }
      },
      {
        "@type": "Question",
        "name": "How does the AI handle multiple languages and regional accents?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Wapzio AI Call Agents support over 100 languages, dialects, and localized accents (including Hinglish, UK/US English, Spanish, Arabic, Hindi, and more) with auto-detection of caller language."
        }
      },
      {
        "@type": "Question",
        "name": "Can the AI agent trigger WhatsApp messages or SMS after the call?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! The AI can automatically trigger multi-channel post-call workflows such as sending a booking confirmation, payment link, invoice, or PDF brochure via WhatsApp immediately after the call concludes."
        }
      }
    ]
  };

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Wapzio AI Call Agent",
    "operatingSystem": "All",
    "applicationCategory": "BusinessApplication",
    "publisher": {
      "@id": organizationId()
    },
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
          { name: "AI Call Agent", path: "/ai-call-agent" },
        ])}
      />
      <JsonLd data={faqSchema} />
      <JsonLd data={softwareSchema} />
      <AiCallAgentPage />
      {/* growthos-related */}
      <nav aria-label="Related pages">
        <h2>{"Related pages"}</h2>
        <ul>
          <li><a href="/product/ai_calling">{"AI Voice Agents for Intelligent Business Calling"}</a></li>
          <li><a href="/mcp-ai-agent">{"Next-Gen MCP AI Agents for WhatsApp & Omnichannel"}</a></li>
          <li><a href="/services">{"WhatsApp CRM & Automation Development Services"}</a></li>
        </ul>
      </nav>
      {/* /growthos-related */}
    </>
  );
}
