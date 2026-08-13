import { absoluteUrl } from "./seo";

/**
 * Schema.org builders for the public marketing pages.
 *
 * Every field here is either a constant of the business or read from data the site
 * already renders. Fields we cannot source truthfully are omitted rather than
 * guessed — an Organization with a fabricated address or a SoftwareApplication
 * with invented pricing is worse than a smaller, accurate one.
 */

const SITE_NAME = "Wapzio";
const SUPPORT_EMAIL = "support@wapzio.com";

/**
 * The bundled logo rather than the settings-driven logo_light_url: the latter is an
 * absolute URL into whichever storage host that environment uses, so it differs
 * between test and prod and is not guaranteed publicly reachable.
 */
const LOGO_PATH = "/assets/logos/wapzio.png";

export const organizationSchema = () => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: absoluteUrl("/"),
  logo: absoluteUrl(LOGO_PATH),
  // sameAs is deliberately absent: the settings hold widget_facebook_url and
  // widget_instagram_url but both are empty, and no other social profile is
  // configured anywhere in the app. Listing guessed profile URLs would be worse
  // than listing none. Add them here once they exist.
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: SUPPORT_EMAIL,
    },
  ],
});

export const websiteSchema = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: absoluteUrl("/"),
  // No potentialAction/SearchAction: the site has no URL-addressable search. The
  // help centre filters its list client-side, so there is no query URL a crawler
  // could actually use, and declaring one that 404s is a bad signal.
});

interface PublicPlan {
  name: string;
  price: number;
  currency: string;
}

/**
 * SoftwareApplication rather than Product: the landing page positions Wapzio as a
 * platform you sign into, not a physical good, and the plans are subscriptions.
 *
 * `offers` is populated only from plans the pricing section actually renders, so
 * the markup matches what a visitor sees. Passing an empty list omits offers.
 */
export const softwareApplicationSchema = ({
  description,
  plans,
}: {
  description: string;
  plans: PublicPlan[];
}) => {
  const offers = plans
    .filter((plan) => plan.name && Number.isFinite(plan.price) && plan.currency)
    .map((plan) => ({
      "@type": "Offer",
      name: plan.name,
      price: String(plan.price),
      priceCurrency: plan.currency,
    }));

  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE_NAME,
    url: absoluteUrl("/"),
    description,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    ...(offers.length > 0 ? { offers } : {}),
  };
};

export const breadcrumbSchema = (trail: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: trail.map((crumb, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: crumb.name,
    item: absoluteUrl(crumb.path),
  })),
});

/**
 * FAQPage for pages that already render a visible FAQ accordion. Callers must pass
 * the exact items the page renders — Google treats markup that does not match
 * visible content as a violation, so this is never built from anything else.
 */
export const faqSchema = (items: { question: string; answer: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items
    .filter((item) => item?.question && item?.answer)
    .map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
});
