import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema, organizationId } from "@/src/lib/structured-data";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import React from "react";
import PartnersPage from "@/src/components/partners/PartnersPage";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/partners",
    slug: "partners",
    fallbackTitle: "Wapzio Partner Program – Reseller, Agency & Affiliate Program",
    fallbackDescription:
      "Join the Wapzio Reseller & Affiliate Partner Program. Recommend WhatsApp Cloud API, AI chatbots & omnichannel automation to creators and businesses, and earn recurring commissions on every subscription and renewal.",
  });
}

export default async function PartnersContainer() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "Who can become a Wapzio partner?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Freelancers, digital marketing agencies, web developers, CRM integrators, social media consultants, educators, and anyone who works with creators or businesses of any size. You do not need to be an active paying customer first to apply and start earning.",
        },
      },
      {
        "@type": "Question",
        "name": "How much can I earn as a Wapzio partner?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Partners earn recurring commissions on the net taxable value of every subscription plan and add-on purchased by referred customers for as long as they stay subscribed, including all monthly and annual renewals.",
        },
      },
      {
        "@type": "Question",
        "name": "How and when do I get paid?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Commissions become Approved after a standard 14-day clearance window and are paid out automatically on the 10th of every month directly to your registered UPI ID or Indian bank account (via IMPS/NEFT).",
        },
      },
      {
        "@type": "Question",
        "name": "Do I need a GSTIN to join the partner program?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "No. Individuals and unregistered freelancers can register with just their PAN and UPI ID. If your agency is GST-registered, you can submit tax invoices to receive commission plus applicable GST.",
        },
      },
      {
        "@type": "Question",
        "name": "How do I track my referred sales and earnings?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Approved partners receive live access to the Wapzio Partner Portal, with real-time tracking of visitor clicks, signups, active workspaces, renewals, and accrued commission earnings.",
        },
      },
      {
        "@type": "Question",
        "name": "How does referral attribution and cookie tracking work?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "A 60-day tracking cookie is stored in the visitor's browser upon clicking your partner link. If they register within 60 days, that account is permanently linked to your partner dashboard.",
        },
      },
      {
        "@type": "Question",
        "name": "Can digital marketing agencies manage multiple client accounts?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! Agencies can refer clients to self-pay or co-manage multi-tenant client workspaces directly within Wapzio to configure bots, campaigns, and AI agents for clients while earning commissions.",
        },
      },
    ],
  };

  const breadcrumbs = breadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Partner Program", path: "/partners" },
  ]);

  const partnerProgramSchema = {
    "@context": "https://schema.org",
    "@type": "Offer",
    "name": "Wapzio Partner, Reseller & Affiliate Program",
    "offeredBy": {
      "@id": organizationId(),
    },
    "description":
      "Reseller, agency and affiliate partner program for Wapzio WhatsApp Cloud API, AI conversational agents, and omnichannel messaging automation platform.",
    "category": "Affiliate Program",
  };

  return (
    <>
      <JsonLd data={faqSchema} />
      <JsonLd data={breadcrumbs} />
      <JsonLd data={partnerProgramSchema} />
      <PartnersPage />
    </>
  );
}
