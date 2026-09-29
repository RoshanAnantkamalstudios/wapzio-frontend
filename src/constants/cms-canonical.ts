/**
 * Single source of truth for CMS slugs that are also served by a purpose-built route.
 *
 * The CMS holds one record per marketing topic, and /product/{slug}, /channel/{slug}
 * and the legal routes all render those same records. That left every topic reachable
 * at two URLs — /product/ai_calling and /page/ai_calling served identical content —
 * which splits ranking signal between them and lets Google pick the wrong one.
 *
 * The records themselves stay exactly where they are; only the duplicate /page/*
 * URL is retired, via a permanent redirect in next.config.ts. Consumers:
 *   - next.config.ts  generates the redirects
 *   - sitemap.ts      excludes the duplicates from the sitemap
 *   - Footer.tsx      links straight to the canonical URL instead of the redirect
 */

export const PRODUCT_SLUGS = [
  "ai_calling",
  "ai_support_agent",
  "appointment_booking",
  "automation_builder",
  "broadcast_bulk_messages",
  "catalog",
  "ctwa",
  "shared_team_inbox",
  "whatsapp_forms",
] as const;

export const CHANNEL_SLUGS = ["whatsapp", "instagram", "telegram", "facebook"] as const;

export const LEGAL_SLUGS = [
  "privacy-policy",
  "terms-and-conditions",
  "refund-policy",
  "cookie-policy",
  // Cited by URL inside the Terms and the Order Form, so each needs a stable
  // address of its own. A contract pointing at a link that redirects, or does
  // not resolve, invites the argument that the incorporated document was never
  // actually made available.
  "data-processing-agreement",
  "service-level-agreement",
  "meta-flow-down-addendum",
  "acceptable-use-policy",
  "whatsapp-consent-policy",
  "dpdp-notice",
  "grievance-redressal-notice",
] as const;

/**
 * Older CMS records that hold the same document as one of the LEGAL_SLUGS above,
 * under a different slug. The seed script published the Part 3 documents under
 * the route names, but the admin panel had already been carrying these three
 * under their original titles, so each document was live at two URLs with
 * byte-for-byte the same text — the sitemap listed both, and Search Console
 * showed the /page/* twin as a duplicate of the route it could not choose
 * between. Each now 308s to the route; the record stays in the CMS untouched.
 */
export const LEGAL_ALIAS_SLUGS: Record<string, (typeof LEGAL_SLUGS)[number]> = {
  "terms-of-service": "terms-and-conditions",
  "refund-cancellation-chargeback-policy": "refund-policy",
  "grievance-redressal-intermediary-compliance-notice": "grievance-redressal-notice",
};

/** CMS slug -> the canonical URL that renders it. */
export const CMS_CANONICAL_PATHS: Record<string, string> = {
  ...Object.fromEntries(PRODUCT_SLUGS.map((s) => [s, `/product/${s}`])),
  ...Object.fromEntries(CHANNEL_SLUGS.map((s) => [s, `/channel/${s}`])),
  ...Object.fromEntries(LEGAL_SLUGS.map((s) => [s, `/${s}`])),
  ...Object.fromEntries(
    Object.entries(LEGAL_ALIAS_SLUGS).map(([alias, target]) => [alias, `/${target}`])
  ),
};

/**
 * Where a CMS page should actually be linked. Slugs with no purpose-built route —
 * anything an admin adds later — keep living at /page/{slug}.
 */
export const canonicalPathForCmsSlug = (slug: string): string =>
  CMS_CANONICAL_PATHS[slug] ?? `/page/${slug}`;

/**
 * Short human labels for breadcrumbs. The full page titles are marketing sentences
 * ("Turn Facebook & Instagram Ads into Live WhatsApp Chats"), which read badly as a
 * breadcrumb crumb — these are the names the site's own nav uses for each entry.
 */
export const ROUTE_LABELS: Record<string, string> = {
  "data-processing-agreement": "Data Processing Agreement",
  "service-level-agreement": "Service Level Agreement",
  "meta-flow-down-addendum": "Meta Flow-Down Addendum",
  "acceptable-use-policy": "Acceptable Use Policy",
  "whatsapp-consent-policy": "WhatsApp Consent Policy",
  "dpdp-notice": "DPDP Notice",
  "grievance-redressal-notice": "Grievance Redressal",
  ai_calling: "AI Voice Calling",
  ai_support_agent: "AI Support Agent",
  appointment_booking: "Appointment Booking",
  automation_builder: "Automation Builder",
  broadcast_bulk_messages: "Broadcast Campaigns",
  catalog: "Product Catalog",
  ctwa: "Click to WhatsApp Ads",
  shared_team_inbox: "Shared Team Inbox",
  whatsapp_forms: "WhatsApp Forms",
  whatsapp: "WhatsApp",
  instagram: "Instagram",
  telegram: "Telegram",
  facebook: "Facebook",
  services: "Services",
  "ai-call-agent": "AI Call Agent",
  "abandoned-cart-recovery": "Abandoned Cart Recovery",
  "dpdp-consent": "DPDP Consent Manager",
  "whatsapp-automation": "WhatsApp Automation",
  "instagram-automation": "Instagram Automation",
  "ai-whatsapp-agent": "AI WhatsApp Agent",
  "whatsapp-crm": "WhatsApp CRM",
  "mcp-ai-agent": "MCP AI Agent",
  "bakers-cake-shops": "Bakers & Cake Shops",
  "car-garages-mechanics": "Car Garages & Mechanics",
  "doctors-health-clinics": "Doctors & Health Clinics",
  "gym-fitness-centres": "Gym & Fitness Centres",
  "handyman-services": "Handyman & Repair Services",
  "pest-control-businesses": "Pest Control Businesses",
  "restaurant-bars": "Restaurants & Bars",
  "salon-owners": "Salons & Spas",
  "tours-and-travels": "Tours & Travels",
  "yoga-wellness": "Yoga & Wellness Studios",
};
