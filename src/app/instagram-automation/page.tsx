import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema } from "@/src/lib/structured-data";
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
        "name": "Is Wapzio's Instagram Automation compliant with Instagram rules?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! Wapzio connects directly via the official Meta Instagram Graph API. Unlike unofficial scraping tools, our integration is 100% compliant and protects your account from bans."
        }
      },
      {
        "@type": "Question",
        "name": "How does the Reel comment automation work?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "You specify a post/reel and a trigger keyword (e.g. 'SEND'). When a user comments that keyword, Wapzio immediately posts a public reply and sends the download link or coupon to their DMs."
        }
      },
      {
        "@type": "Question",
        "name": "Can I collect the user's WhatsApp number inside Instagram DMs?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! Our DM chatbots can ask for their phone number or email, validate the input format, and automatically trigger a WhatsApp welcome message on their phone."
        }
      },
      {
        "@type": "Question",
        "name": "Does it support both Business and Creator Instagram accounts?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, it works with any Instagram Professional account (Business or Creator) connected to a Facebook Business Page."
        }
      },
      {
        "@type": "Question",
        "name": "Can I automatically reply to Instagram Story mentions?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! Whenever a customer or influencer tags your brand in an Instagram Story, Wapzio instantly sends a personalized direct message or special discount coupon to their DM inbox."
        }
      },
      {
        "@type": "Question",
        "name": "Can human agents take over Instagram conversations in real-time?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! When an inquiry requires human assistance, the Instagram chat instantly appears in your unified Wapzio Shared Inbox where agents can reply seamlessly alongside WhatsApp and Facebook chats."
        }
      }
    ]
  };

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Wapzio Instagram Automation",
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
      "reviewCount": "220"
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
