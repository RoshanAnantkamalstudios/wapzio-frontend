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
    </>
  );
}
