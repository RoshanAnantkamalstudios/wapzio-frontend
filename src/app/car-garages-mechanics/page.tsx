import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema, faqSchema } from "@/src/lib/structured-data";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import React from "react";
import { INDUSTRIES_DATA } from "@/src/data/industries";
import IndustryTemplatePage from "@/src/components/industry/IndustryTemplatePage";

export const dynamic = "force-dynamic";

const industry = INDUSTRIES_DATA["car-garages-mechanics"];

export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/car-garages-mechanics",
    slug: "car-garages-mechanics",
    fallbackTitle: `WhatsApp Business Automation for ${industry.title}`,
    fallbackDescription: industry.subtitle,
  });
}

export default function CarGaragesPage() {
  const structuredFaqs = industry.faqs.map((f) => ({
    question: f.q,
    answer: f.a,
  }));

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Industries", path: "/#features" },
          { name: industry.title, path: "/car-garages-mechanics" },
        ])}
      />
      <JsonLd data={faqSchema(structuredFaqs)} />
      <IndustryTemplatePage data={industry} />
      {/* growthos-related */}
      <nav aria-label="Related pages">
        <h2>{"Related pages"}</h2>
        <ul>
          <li><a href="/bakers-cake-shops">{"Automate Bakers & Cake Shops 10x Faster on WhatsApp."}</a></li>
          <li><a href="/doctors-health-clinics">{"Automate Doctors & Health Clinics 10x Faster on WhatsApp."}</a></li>
          <li><a href="/gym-fitness-centres">{"Automate Gym & Fitness Centres 10x Faster on WhatsApp."}</a></li>
        </ul>
      </nav>
      {/* /growthos-related */}
    </>
  );
}
