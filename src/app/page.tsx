import type { Metadata } from "next";
import Landing from "@/src/components/landing";
import SmoothScrollProvider from "@/src/components/providers/SmoothScrollProvider";
import JsonLd from "@/src/components/seo/JsonLd";
import { softwareApplicationSchema } from "@/src/lib/structured-data";
import { getPublicPricing, getLandingPage } from "@/src/lib/cms.server";
import { buildMarketingMetadata } from "@/src/lib/seo";

// The landing page is served at the site root, so visitors land on "/" rather than
// being bounced to "/landing". The old path 308-redirects here (see next.config.ts)
// so existing links and bookmarks keep working, and search engines see one canonical URL.
//
// SoftwareApplication rather than Product: the page positions Wapzio as a platform
// you sign into. Its offers come from the same plans the pricing section renders,
// so the markup cannot advertise a price the visitor does not see — and if the
// pricing fetch fails, offers is omitted rather than invented.
// The homepage had no <title> at all — the root layout only ever set a description,
// so the single most important page on the site gave search engines nothing to show.
// Title and description are the landing hero's own copy.
export async function generateMetadata(): Promise<Metadata> {
  const { description } = await getPublicPricing();

  return buildMarketingMetadata({
    path: "/",
    // Leads with the brand, unlike every other page, which ends with "| Wapzio".
    // Deliberate: Google currently autocorrects a search for "wapzio" to a
    // similarly-named established brand, and the homepage title is the strongest
    // single place to assert the name. buildTitle drops its usual brand suffix
    // when a title already opens with the brand, so this does not become
    // "Wapzio – … | Wapzio". No other page's title changes.
    fallbackTitle: "Wapzio – WhatsApp Marketing & Automation Platform",
    fallbackDescription:
      description ||
      "Automate business chats, deploy AI voice call agents, run broadcast campaigns, and sync order updates across WhatsApp, Instagram and Facebook.",
  });
}

const page = async () => {
  const [{ description, plans }, landingData] = await Promise.all([
    getPublicPricing(),
    getLandingPage(),
  ]);

  return (
    <>
      <JsonLd
        data={softwareApplicationSchema({
          description:
            description ||
            "Automate business chats, deploy AI voice call agents, run broadcast campaigns, and sync order updates across WhatsApp, Instagram and Facebook.",
          plans,
        })}
      />
      <SmoothScrollProvider>
        <Landing initialData={landingData} />
      </SmoothScrollProvider>
    </>
  );
};

export default page;
