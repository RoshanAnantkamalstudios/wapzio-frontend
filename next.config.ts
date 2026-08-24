import type { NextConfig } from "next";
import { CMS_CANONICAL_PATHS } from "./src/constants/cms-canonical";

// Every CMS topic was reachable at two URLs: the purpose-built route and the
// /page/{slug} the CMS serves it from. Both rendered the same record, so Google
// had to guess which to rank and split the signal between them. The /page/* twin
// now redirects permanently to the canonical route. The CMS records are untouched
// — /product/* and /channel/* still read them — only the duplicate URL retires.
// Slugs an admin adds later have no entry here and keep working at /page/{slug}.
const cmsDuplicateRedirects = Object.entries(CMS_CANONICAL_PATHS).map(
  ([slug, destination]) => ({
    source: `/page/${slug}`,
    destination,
    permanent: true,
  })
);

const nextConfig: NextConfig = {
  /* config options here */
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  async redirects() {
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH;

    // https://www.wapzio.com answered 200 for every path, so the whole site was
    // crawlable at two hostnames. The canonical tags already pointed at the
    // apex, which kept it from being scored as duplicate content, but Googlebot
    // still spent half its crawl budget fetching the twin — which is what left
    // genuinely new pages sitting in "Discovered - currently not indexed".
    // Matching on host sends every www URL to its apex equivalent with a 308,
    // so the duplicate host stops existing rather than merely being annotated.
    // `basePath: false` is required because the destination is absolute.
    const wwwToApex = [
      {
        source: "/:path*",
        has: [{ type: "host" as const, value: "www.wapzio.com" }],
        destination: "https://wapzio.com/:path*",
        permanent: true,
        basePath: false as const,
      },
    ];

    // Product Catalogs and Order Management moved under the Catalogue section.
    // Kept as redirects rather than deletions so bookmarks and anything still
    // holding the old path keep resolving.
    const catalogueMoves = [
      { source: "/product_catalogs", destination: "/catalogue/products", permanent: false },
      { source: "/product_catalogs/manage", destination: "/catalogue/products", permanent: false },
      { source: "/product_catalogs/manage/add", destination: "/catalogue/products/add", permanent: false },
      { source: "/product_catalogs/manage/edit/:id", destination: "/catalogue/products/edit/:id", permanent: false },
      { source: "/order_management", destination: "/catalogue/orders", permanent: false },
      { source: "/order_management/auto_message", destination: "/catalogue/orders/auto_message", permanent: false },

      // Catalogue Templates was removed from the sidebar: it listed Meta
      // templates carrying a catalogue CTA, not the per-status order messages
      // people came looking for. Leaving the page reachable by URL made it an
      // orphan you could land on but never navigate to, so the old path now
      // goes to the template library those templates actually live in.
      { source: "/catalogue/templates", destination: "/message_templates", permanent: false },
    ];

    // Paths the pre-Next.js site published that Google still holds. Search
    // Console lists them under "Not found (404)" with crawl dates from mid-2026,
    // so they are still being requested and still dead. A 308 hands the inbound
    // link and its ranking signal to the page that replaced each one; leaving
    // them to 404 throws both away.
    const legacyMarketingRedirects = [
      // The login form lives under /auth. "/login" is what the old site used and
      // what people still type.
      { source: "/login", destination: "/auth/login", permanent: true },

      // The product listing is split across /product/{slug} with no index page
      // yet, so the homepage — which describes every product — is the closest
      // honest destination. Retarget this at /product once that index exists.
      { source: "/products", destination: "/", permanent: true },

      // Search Console still crawls these paths from the pre-Next.js site and
      // every one of them answered 404, so the inbound link and its ranking
      // signal were being thrown away. "/press/" was the worst case: the
      // trailing-slash normaliser 308'd it to "/press", which then 404'd — a
      // redirect chain into a dead end. Each entry below points at the page that
      // genuinely replaced the old one; where the old content now lives in a
      // section of the homepage rather than its own route, the destination is
      // that anchor, and Google consolidates the signal into "/".
      { source: "/terms", destination: "/terms-and-conditions", permanent: true },
      { source: "/privacy", destination: "/privacy-policy", permanent: true },
      { source: "/refunds", destination: "/refund-policy", permanent: true },
      { source: "/cookies", destination: "/cookie-policy", permanent: true },

      // Tutorials and the old blog were both long-form how-to content, which is
      // what /guides publishes now.
      { source: "/tutorials", destination: "/guides", permanent: true },
      { source: "/blog", destination: "/guides", permanent: true },

      // The support desk content moved in-house to the help centre.
      { source: "/support", destination: "/help_center", permanent: true },
      { source: "/help", destination: "/help_center", permanent: true },
      { source: "/docs", destination: "/help_center", permanent: true },

      // Sections of the landing page rather than standalone routes. The ids are
      // rendered on "/" (#contact, #faqs, #features, #pricing).
      { source: "/contact", destination: "/#contact", permanent: true },
      { source: "/faq", destination: "/#faqs", permanent: true },
      { source: "/faqs", destination: "/#faqs", permanent: true },
      { source: "/features", destination: "/#features", permanent: true },
      { source: "/pricing", destination: "/#pricing", permanent: true },

      // Nothing on the current site replaces these, so the homepage is the
      // closest honest destination — it covers the channels /integrations
      // listed and is the page a visitor following any of these links wants.
      { source: "/integrations", destination: "/", permanent: true },
      { source: "/about", destination: "/", permanent: true },
      { source: "/press", destination: "/", permanent: true },
      { source: "/demo", destination: "/", permanent: true },
      { source: "/careers", destination: "/", permanent: true },
      { source: "/whatsapp-api", destination: "/channel/whatsapp", permanent: true },
    ];

    // The remaining pre-Next.js URLs, taken from the Search Console coverage
    // export of 2026-08-24 rather than guessed. Google has crawled every one of
    // these as recently as May-August 2026 and each answered 404. The old site
    // used hyphenated feature pages and an /integrations/{partner} tree that the
    // current site expresses as /product/*, /channel/* and /free-tools/*, so
    // these are one-to-one moves, not catch-alls: each lands on the page that
    // covers the same topic, which is what lets the destination inherit the
    // ranking signal instead of the redirect reading as a soft 404.
    const legacyFeaturePageRedirects = [
      // Auth pages that never moved hosts, only paths.
      { source: "/forgot-password", destination: "/auth/forgot_password", permanent: true },

      // The old site published its privacy terms under three names.
      { source: "/gdpr", destination: "/privacy-policy", permanent: true },
      { source: "/gdpr-policy", destination: "/privacy-policy", permanent: true },
      // Note the missing "and": the old path was /terms-conditions.
      { source: "/terms-conditions", destination: "/terms-and-conditions", permanent: true },

      // Hyphenated feature pages, each replaced by a /product or /channel route.
      { source: "/whatsapp-chatbot", destination: "/product/automation_builder", permanent: true },
      { source: "/whatsapp-broadcast", destination: "/product/broadcast_bulk_messages", permanent: true },
      { source: "/whatsapp-payments", destination: "/product/catalog", permanent: true },
      { source: "/whatsapp-business-api", destination: "/channel/whatsapp", permanent: true },
      // The pricing calculator survived the rebuild intact, only under a new path.
      {
        source: "/whatsapp-conversation-pricing-calculator",
        destination: "/free-tools/whatsapp-pricing-calculator",
        permanent: true,
      },

      // The old blog is retired; /guides is where long-form content lives now.
      // Five posts are still crawled, and more may surface, so this matches the
      // whole tree rather than listing the slugs Search Console happens to show.
      { source: "/blog/:slug*", destination: "/guides", permanent: true },

      // /integrations/{zapier,zoho,zoho-books,pabbly,leadsquared} were partner
      // pages with no current equivalent. The homepage is the closest honest
      // destination; retarget these individually if partner pages return.
      { source: "/integrations/:slug*", destination: "/", permanent: true },

      // A community forum that no longer exists. The help centre is where those
      // questions get answered now.
      { source: "/community", destination: "/help_center", permanent: true },
    ];

    // The landing page is served at "/" itself (src/app/page.tsx). The old
    // "/landing" path redirects here permanently so bookmarks and inbound links
    // keep working while search engines settle on the root as the canonical URL.
    if (basePath) {
      return [
        ...wwwToApex,
        {
          source: "/landing",
          destination: `${basePath}/`,
          basePath: false,
          permanent: true,
        },
        {
          source: "/landing",
          destination: "/",
          permanent: true,
        },
        ...cmsDuplicateRedirects,
        ...catalogueMoves,
        ...legacyMarketingRedirects,
        ...legacyFeaturePageRedirects,
      ];
    }
    return [
      ...wwwToApex,
      {
        source: "/landing",
        destination: "/",
        permanent: true,
      },
      ...cmsDuplicateRedirects,
      ...catalogueMoves,
      ...legacyMarketingRedirects,
      ...legacyFeaturePageRedirects,
    ];
  },
  reactStrictMode: false,
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_API_BASE_URL: (process.env.NEXT_PUBLIC_BASE_PATH || "") + "/api",
    NEXT_PUBLIC_STORAGE_URL: process.env.NEXT_PUBLIC_STORAGE_URL,
    NEXT_PUBLIC_ADMIN_URL: process.env.NEXT_PUBLIC_ADMIN_URL || process.env.NEXT_PUBLIC_WAPI_ADMIN_URL,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  // Next 16 removed `next lint` and the `eslint` config key — linting no longer runs
  // during `next build`, so `eslint.ignoreDuringBuilds` is both unrecognized and moot.
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
