import JsonLd from "@/src/components/seo/JsonLd";
import { breadcrumbSchema, faqSchema } from "@/src/lib/structured-data";
import type { Metadata } from "next";
import { buildMarketingMetadata } from "@/src/lib/seo";
import React from "react";
import { notFound } from "next/navigation";
import { INDUSTRIES_DATA } from "@/src/data/industries";
import IndustryTemplatePage from "@/src/components/industry/IndustryTemplatePage";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const industry = INDUSTRIES_DATA[slug];

  if (!industry) {
    return buildMarketingMetadata({
      path: `/industry/${slug}`,
      slug,
      fallbackTitle: "Industry Automation on WhatsApp",
      fallbackDescription: "Automate leads, appointments, customer service, and payments on WhatsApp.",
    });
  }

  return buildMarketingMetadata({
    path: `/industry/${slug}`,
    slug,
    fallbackTitle: `WhatsApp Business Automation for ${industry.title}`,
    fallbackDescription: industry.subtitle,
  });
}

export default async function IndustryContainer({ params }: Props) {
  const { slug } = await params;
  const industry = INDUSTRIES_DATA[slug];

  if (!industry) {
    notFound();
  }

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
          { name: industry.title, path: `/industry/${slug}` },
        ])}
      />
      <JsonLd data={faqSchema(structuredFaqs)} />
      <IndustryTemplatePage data={industry} />
    </>
  );
}
