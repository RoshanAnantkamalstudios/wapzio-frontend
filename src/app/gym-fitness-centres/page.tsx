import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema, faqSchema } from "@/src/lib/structured-data";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import React from "react";
import { INDUSTRIES_DATA } from "@/src/data/industries";
import IndustryTemplatePage from "@/src/components/industry/IndustryTemplatePage";

export const dynamic = "force-dynamic";

const industry = INDUSTRIES_DATA["gym-fitness-centres"];

export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/gym-fitness-centres",
    slug: "gym-fitness-centres",
    fallbackTitle: `WhatsApp Business Automation for ${industry.title}`,
    fallbackDescription: industry.subtitle,
  });
}

export default function GymFitnessPage() {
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
          { name: industry.title, path: "/gym-fitness-centres" },
        ])}
      />
      <JsonLd data={faqSchema(structuredFaqs)} />
      <IndustryTemplatePage data={industry} />
      {/* growthos-related */}
      <nav aria-label="Related pages">
        <h2>{"Related pages"}</h2>
        <ul>
          <li><a href="/bakers-cake-shops">{"Automate Bakers & Cake Shops 10x Faster on WhatsApp."}</a></li>
          <li><a href="/car-garages-mechanics">{"Automate Car Garages & Mechanics 10x Faster on WhatsApp."}</a></li>
          <li><a href="/doctors-health-clinics">{"Automate Doctors & Health Clinics 10x Faster on WhatsApp."}</a></li>
        </ul>
      </nav>
      {/* /growthos-related */}
    </>
  );
}
