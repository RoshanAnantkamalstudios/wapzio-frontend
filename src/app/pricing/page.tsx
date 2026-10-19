import type { Metadata } from "next";
import Header from "@/src/components/landing/Header";
import LandingFooter from "@/src/components/landing/LandingFooter";
import LightThemeShell from "@/src/components/landing/LightThemeShell";
import PricingPage from "@/src/components/landing/PricingPage";
import JsonLd from "@/src/components/seo/JsonLd";
import { getLandingPage } from "@/src/lib/cms.server";
import { buildMarketingMetadata } from "@/src/lib/seo";
import { breadcrumbSchema } from "@/src/lib/structured-data";

// Plans are CMS-managed, so render per request like the homepage does; the 60s
// memo in cms.server.ts keeps this cheap.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/pricing",
    fallbackTitle: "Pricing – WhatsApp Business API Plans",
    fallbackDescription:
      "Simple, transparent Wapzio pricing. Compare monthly, quarterly and yearly plans side by side: an affordable platform fee plus WhatsApp conversation charges by Meta.",
  });
}

export default async function Pricing() {
  const landingData = await getLandingPage();

  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Pricing", path: "/pricing" },
        ])}
      />
      <LightThemeShell>
        <main className="min-h-screen flex flex-col bg-white">
          <Header />
          <PricingPage initialData={landingData?.pricing_section} />
          <LandingFooter />
        </main>
      </LightThemeShell>
    </>
  );
}
