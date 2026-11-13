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

  return (
    <>
      {/* growthos-schema:breadcrumb */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({"@context":"https://schema.org","@type":"BreadcrumbList","@id":"https://wapzio.com/abandoned-cart-recovery#growthos-breadcrumb","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":"https://wapzio.com/"},{"@type":"ListItem","position":2,"name":"Recover 45%+ of Lost Carts on WhatsApp Automatically"}]}).replace(/</g, "\\u003c") }} />
      {/* /growthos-schema:breadcrumb */}
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Abandoned Cart Recovery", path: "/abandoned-cart-recovery" },
        ])}
      />
      <JsonLd data={faqSchema} />
      <AbandonedCartRecoveryPage />
      {/* growthos-related */}
      <nav aria-label="Related pages">
        <h2>{"Related pages"}</h2>
        <ul>
          <li><a href="/services">{"WhatsApp CRM & Automation Development Services"}</a></li>
          <li><a href="/ai-whatsapp-agent">{"AI WhatsApp Agent for Sales & Customer Support"}</a></li>
          <li><a href="/bakers-cake-shops">{"Automate Bakers & Cake Shops 10x Faster on WhatsApp."}</a></li>
        </ul>
      </nav>
      {/* /growthos-related */}
    </>
  );
}
