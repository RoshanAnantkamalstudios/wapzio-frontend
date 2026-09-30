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
const LOGO_WIDTH = 958;
const LOGO_HEIGHT = 260;

/**
 * What the company actually does, in one sentence, using only capabilities that
 * have a product page behind them. Google uses this to tell one entity from
 * another, which is the whole point of the exercise: "Wapzio" currently gets
 * autocorrected to an established brand with a similar name, and a description
 * that pins the entity to a specific category is one of the signals that
 * separates them.
 */
const ORGANIZATION_DESCRIPTION =
  "Wapzio is a business messaging platform for WhatsApp, Instagram and Facebook, covering shared team inboxes, broadcast campaigns, chat automation and AI voice call agents.";

/**
 * The official profiles, mirroring footer_section.social_links in the CMS — the
 * same four the footer renders on every page, so nothing is claimed here that a
 * visitor cannot also see and click.
 *
 * These are hardcoded rather than fetched. The Organization is emitted from the
 * root layout, which wraps the dashboard as well as the marketing pages, and
 * adding a CMS fetch there would put a network call (and a 5s timeout on a CMS
 * outage) in front of every authenticated page render. Not worth it for four
 * values that change approximately never.
 *
 * If an admin edits the social links in the CMS, update them here too, or the
 * schema and the footer will disagree.
 */
const SAME_AS = [
  "https://facebook.com/wapzio",
  "https://instagram.com/wapzio",
  "https://twitter.com/wapzio",
  "https://linkedin.com/company/wapzio",
];

/**
 * Stable identifiers for the two entities every page refers back to.
 *
 * Without these the Organization, WebSite and SoftwareApplication were three
 * unconnected nodes that each happened to be called "Wapzio" — a crawler had no
 * way to know they described one thing. Fragment @ids on the canonical origin are
 * the conventional way to say "these are all the same entity", and they let the
 * WebSite point a publisher edge at the Organization instead of repeating it.
 *
 * Functions rather than constants because absoluteUrl() reads the site URL at
 * call time.
 */
export const organizationId = () => absoluteUrl("/#organization");
export const websiteId = () => absoluteUrl("/#website");

export const organizationSchema = () => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": organizationId(),
  name: SITE_NAME,
  // The legal entity that develops and operates Wapzio, as disclosed on the
  // /delete-account page and in the Terms. Without legalName the Organization
  // node describes only a brand, and AI engines cannot resolve it to a real
  // registered company.
  legalName: "Anantkamal Software Labs",
  url: absoluteUrl("/"),
  description: ORGANIZATION_DESCRIPTION,
  // Verified location — Nashik, Maharashtra, India is stated in the contact
  // block on /delete-account. No street address or postal code is declared
  // here because neither is published anywhere in the project.
  address: {
    "@type": "PostalAddress",
    addressLocality: "Nashik",
    addressRegion: "Maharashtra",
    addressCountry: "IN",
  },
  logo: {
    "@type": "ImageObject",
    url: absoluteUrl(LOGO_PATH),
    width: LOGO_WIDTH,
    height: LOGO_HEIGHT,
    caption: SITE_NAME,
  },
  image: absoluteUrl(LOGO_PATH),
  sameAs: SAME_AS,
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: SUPPORT_EMAIL,
      availableLanguage: ["English"],
    },
  ],
});

export const websiteSchema = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": websiteId(),
  name: SITE_NAME,
  url: absoluteUrl("/"),
  description: ORGANIZATION_DESCRIPTION,
  inLanguage: "en",
  // The edge that makes wapzio.com "the official website of Wapzio" rather than
  // just a site that mentions the word.
  publisher: { "@id": organizationId() },
  // No potentialAction/SearchAction: the site has no URL-addressable search. The
  // help centre filters its list client-side, so there is no query URL a crawler
  // could actually use, and declaring one that 404s is a bad signal.
});

interface PublicPlan {
  name: string;
  price: number;
  currency: string;
  /** Raw billing_cycle from the plan document: monthly | yearly | lifetime | free Trial. */
  billingCycle?: string;
  /** Only meaningful for trial cycles; drives the trial's billingDuration. */
  trialDays?: number;
}

/**
 * UN/CEFACT unit codes, which is what UnitPriceSpecification.unitCode expects.
 * A recurring price stated without its period is ambiguous: "18000 INR" alongside
 * a page that reads "₹18,000 / Year" is a mismatch Google can flag, so every
 * recurring offer carries its period explicitly.
 */
const BILLING_UNIT_CODE: Record<string, string> = {
  monthly: "MON",
  month: "MON",
  quarterly: "MON",
  yearly: "ANN",
  year: "ANN",
};

const priceSpecificationFor = (plan: PublicPlan) => {
  const cycle = (plan.billingCycle || "").toLowerCase().trim();
  const base = {
    "@type": "UnitPriceSpecification",
    price: String(plan.price),
    priceCurrency: plan.currency,
  };

  // A trial is priced per its length ("free for 7 days"), not per a recurring period.
  if ((cycle.includes("trial") || cycle === "free") && plan.trialDays) {
    return { ...base, unitCode: "DAY", billingDuration: plan.trialDays };
  }

  const unitCode = BILLING_UNIT_CODE[cycle];
  if (!unitCode) return null; // lifetime / one-time: a flat price, no period to state.

  return {
    ...base,
    unitCode,
    billingDuration: cycle === "quarterly" ? 3 : 1,
    billingIncrement: 1,
  };
};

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
    .map((plan) => {
      const priceSpecification = priceSpecificationFor(plan);
      return {
        "@type": "Offer",
        name: plan.name,
        price: String(plan.price),
        priceCurrency: plan.currency,
        category: "subscription",
        ...(priceSpecification ? { priceSpecification } : {}),
      };
    });

  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": absoluteUrl("/#software"),
    name: SITE_NAME,
    url: absoluteUrl("/"),
    description,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    // Ties the product back to the company that makes it, so the three nodes on
    // the homepage describe one entity rather than three coincidentally
    // identical names.
    publisher: { "@id": organizationId() },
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
