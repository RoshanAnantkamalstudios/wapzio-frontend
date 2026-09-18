import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema } from "@/src/lib/structured-data";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import React from "react";
import AbandonedCartRecoveryPage from "@/src/components/features/AbandonedCartRecoveryPage";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/abandoned-cart-recovery",
    slug: "abandoned-cart-recovery",
    fallbackTitle: "Abandoned Cart Recovery – Recover Lost Store Sales on WhatsApp",
    fallbackDescription: "Recover up to 45%+ of abandoned ecommerce checkouts with automated WhatsApp reminders, dynamic discount codes, and 1-tap checkout.",
  });
}

export default async function AbandonedCartRecoveryContainer() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "How does Wapzio connect to Shopify or WooCommerce?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Wapzio offers 1-click integrations for Shopify and WooCommerce plugins, as well as universal REST webhooks and Zapier/Make connectors for custom ecommerce platforms."
        }
      },
      {
        "@type": "Question",
        "name": "Does it comply with WhatsApp's opt-in and template policies?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! All messages use Meta-approved WhatsApp Utility & Marketing templates with pre-configured variables for buyer name, item images, and checkout links."
        }
      },
      {
        "@type": "Question",
        "name": "What happens if the customer completes their order after the first message?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Wapzio instantly receives the 'Order Paid' webhook and immediately terminates the remaining follow-up sequence so the customer is never bothered again."
        }
      },
      {
        "@type": "Question",
        "name": "Can customers reply to the WhatsApp cart reminder to ask questions?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! Incoming buyer replies can be answered automatically by your AI WhatsApp Agent or routed straight to your human support team in the Shared Team Inbox."
        }
      },
      {
        "@type": "Question",
        "name": "How quickly does Wapzio send abandoned cart reminders on WhatsApp?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "You can configure sequence triggers as fast as 15 minutes to 1 hour after checkout abandonment, which delivers the highest recovery rates before customer intent cools."
        }
      },
      {
        "@type": "Question",
        "name": "Can we offer dynamic single-use discount coupon codes in WhatsApp?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, Wapzio can dynamically generate and insert unique time-sensitive discount codes (e.g. SAVE10) directly into the WhatsApp checkout button link."
        }
      }
    ]
  };

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "Wapzio Abandoned Cart Recovery",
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
      "reviewCount": "195"
    }
  };

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Abandoned Cart Recovery", path: "/abandoned-cart-recovery" },
        ])}
      />
      <JsonLd data={faqSchema} />
      <JsonLd data={softwareSchema} />
      <AbandonedCartRecoveryPage />
    </>
  );
}
