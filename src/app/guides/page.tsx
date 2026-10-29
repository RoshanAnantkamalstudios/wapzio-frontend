import type { Metadata } from "next";
import Header from "@/src/components/landing/Header";
import LandingFooter from "@/src/components/landing/LandingFooter";
import GuideContainer from "@/src/components/guide/GuideContainer";
import LightThemeShell from "@/src/components/landing/LightThemeShell";
import { getPublicGuides } from "@/src/lib/cms.server";
import { buildMarketingMetadata } from "@/src/lib/seo";

// CMS-backed: rendered per request rather than served from the build-time
// prerender. These pages were frozen at whatever the last deploy built - an
// image swapped in the admin panel never reached the public site - because the
// route stayed a static prerender and nothing invalidated it. Freshness is now
// handled by the 60s memo in cms.server.ts, not by Next's route cache.
export const dynamic = "force-dynamic";


// Description is GuideContainer's own empty-state copy ("browse_guides_desc"),
// which is the page's existing description of itself rather than a new claim.
export async function generateMetadata(): Promise<Metadata> {
  return buildMarketingMetadata({
    path: "/guides",
    fallbackTitle: "WhatsApp CRM Guides & Setup Documentation",
    fallbackDescription:
      "Browse comprehensive guides to learn how to set up and optimize your WhatsApp CRM experience.",
  });
}

// Server component. This page previously gated its whole tree on
// `if (isLoading || !isSettingsLoaded) return <Loading />`, using a landing-page
// query whose data it never actually read — so the server HTML was a spinner and
// the guides, which are some of the most link-worthy content on the site, were
// invisible to crawlers. The guides are now fetched during render and handed to
// GuideContainer, which still re-queries on the client to stay fresh.
//
// LightThemeShell carries over the forced-light theme and the
// landing_page_enabled check the old client component performed, without
// discarding children before the server can render them.
export default async function PublicGuidesPage() {
  const guides = await getPublicGuides();

  return (
    <>
      <LightThemeShell>
      <div className="min-h-screen flex flex-col bg-[var(--soft-white)] text-slate-900">
        <Header isColor />
        <main className="flex-1 pt-20">
          <GuideContainer initialGuides={guides} />
        </main>
        <LandingFooter />
      </div>
    </LightThemeShell>
      {/* growthos-related */}
      <nav aria-label="Related pages">
        <h2>{"Related pages"}</h2>
        <ul>
          <li><a href="/services">{"WhatsApp CRM & Automation Development Services"}</a></li>
          <li><a href="/bakers-cake-shops">{"Automate Bakers & Cake Shops 10x Faster on WhatsApp."}</a></li>
          <li><a href="/car-garages-mechanics">{"Automate Car Garages & Mechanics 10x Faster on WhatsApp."}</a></li>
        </ul>
      </nav>
      {/* /growthos-related */}
    </>
  );
}
