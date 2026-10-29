import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema, organizationId } from "@/src/lib/structured-data";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import React from "react";
import ServicesPage from "@/src/components/services/ServicesPage";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/services",
    slug: "services",
    fallbackTitle: "Wapzio Services – WhatsApp API Setup, Custom AI Agents & Managed Growth",
    fallbackDescription: "Professional implementation services for WhatsApp Cloud API, Meta Green Tick verification, custom RAG AI agents, and enterprise CRM integrations.",
  });
}

export default async function ServicesContainer() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "How fast can Wapzio deploy our custom WhatsApp automation?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Standard setups (Meta Cloud API, Shared Team Inbox, and core chatbots) go live in 24 to 48 hours. Advanced custom RAG AI agents and complex CRM integrations typically take 3 to 5 business days from initial discovery."
        }
      },
      {
        "@type": "Question",
        "name": "Will we lose our existing WhatsApp conversations or phone number?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Not at all. We guide you through zero-downtime phone number porting from your existing WhatsApp Business App to the official Meta Cloud API, preserving your verified identity."
        }
      },
      {
        "@type": "Question",
        "name": "Do you guarantee Meta Green Tick verification?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "While final approval rests with Meta's strict brand notoriety criteria, our solutions architects prepare your official media portfolio, verify business registry compliance, and submit the application through the official Meta Business Verification process, giving your submission the strongest possible foundation."
        }
      },
      {
        "@type": "Question",
        "name": "Can you integrate WhatsApp with our in-house custom ERP or database?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes! Our engineering team builds custom REST API middleware and secure webhook listeners to connect Wapzio with any proprietary database, Postgres, MySQL, MongoDB, or internal dashboard."
        }
      },
      {
        "@type": "Question",
        "name": "Do you offer ongoing campaign management and bot optimization?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes. Our Managed Services tier includes dedicated solution architects who handle promotional broadcast scheduling, copy optimization, deliverability monitoring, and weekly performance reviews."
        }
      },
      {
        "@type": "Question",
        "name": "How do we get started with Wapzio Services?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Simply choose your required services on this page, fill in your details or book a free discovery call, and our solutions team will prepare a tailored implementation roadmap within 4 hours."
        }
      }
    ]
  };

  const breadcrumbs = breadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
  ]);

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Wapzio WhatsApp & AI Conversational Services",
    "provider": {
      "@id": organizationId()
    },
    "description": "End-to-end WhatsApp API setup, Meta Green Tick verification, custom RAG AI agent engineering, and enterprise CRM integrations.",
    "areaServed": "Global",
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Conversational Automation Services",
      "itemListElement": [
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Meta WhatsApp API & Green Tick Setup"
          }
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Custom AI Agent Engineering"
          }
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Enterprise CRM & E-Commerce Integrations"
          }
        }
      ]
    }
  };

  return (
    <>
      <JsonLd data={faqSchema} />
      <JsonLd data={breadcrumbs} />
      <JsonLd data={serviceSchema} />
      <ServicesPage />
      {/* growthos-related */}
      <nav aria-label="Related pages">
        <h2>{"Related pages"}</h2>
        <ul>
          <li><a href="/guides">{"WhatsApp Automation Guides & Step-by-Step Tutorials"}</a></li>
          <li><a href="/channel/whatsapp">{"WhatsApp Business API Platform for Modern Businesses"}</a></li>
          <li><a href="/handyman-services">{"Automate Handyman Services 10x Faster on WhatsApp."}</a></li>
        </ul>
      </nav>
      {/* /growthos-related */}
    </>
  );
}
