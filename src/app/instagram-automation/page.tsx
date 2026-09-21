import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema, organizationId } from "@/src/lib/structured-data";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import React from "react";
import InstagramAutomationPage from "@/src/components/features/InstagramAutomationPage";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/instagram-automation",
    slug: "instagram-automation",
    fallbackTitle: "Instagram Automation – Auto-Reply to Reel Comments, Stories & DMs",
    fallbackDescription: "Turn Instagram comments into DMs instantly, auto-respond to story mentions, and qualify leads on Instagram with official Meta API chatbots.",
  });
}

export default async function InstagramAutomationContainer() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What is Instagram automation?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Instagram automation is software that automatically responds to follower interactions on Instagram—such as post or Reel comments, direct messages, and Story mentions—using approved Meta Graph API workflows."
        }
      },
      {
        "@type": "Question",
        "name": "How does Instagram Comment-to-DM automation work?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "When a follower comments a specified trigger keyword on your Reel or Post, Wapzio automatically publishes a randomized public comment reply and sends the requested link, coupon, or lead magnet directly to their DM inbox within 2 seconds."
        }
      },
      {
        "@type": "Question",
        "name": "Can Instagram comments trigger a direct message (DM)?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! You can configure specific trigger keywords (e.g. 'LINK', 'PRICE', 'GUIDE') on any Instagram Post or Reel to trigger instant automated DM link delivery."
        }
      },
      {
        "@type": "Question",
        "name": "Can Instagram DMs be automated?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! You can build automated DM conversation funnels with interactive buttons, capture contact details (email/phone), answer FAQs 24/7, and route complex chats to live agents."
        }
      },
      {
        "@type": "Question",
        "name": "Can Story mentions trigger automation?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes. Whenever a customer, client, or influencer tags your Instagram handle in their Story, Wapzio immediately sends a personalized thank-you message or discount coupon to their DMs."
        }
      },
      {
        "@type": "Question",
        "name": "Is Instagram automation connected through Meta's official API?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! Wapzio operates 100% through the official Meta Instagram Graph API, ensuring your business profile stays completely compliant without risky browser scraping."
        }
      },
      {
        "@type": "Question",
        "name": "Can human agents take over Instagram conversations in real-time?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes. Inquiries can be handed off seamlessly to human agents inside the unified Wapzio Shared Team Inbox alongside WhatsApp and Facebook chats."
        }
      }
    ]
  };

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Wapzio Instagram Automation",
    "operatingSystem": "Web",
    "applicationCategory": "BusinessApplication",
    "publisher": {
      "@id": organizationId()
    }
  };

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Instagram Automation", path: "/instagram-automation" },
        ])}
      />
      <JsonLd data={faqSchema} />
      <JsonLd data={softwareSchema} />
      <InstagramAutomationPage />
    </>
  );
}
