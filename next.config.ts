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
    ];

    // The landing page is served at "/" itself (src/app/page.tsx). The old
    // "/landing" path redirects here permanently so bookmarks and inbound links
    // keep working while search engines settle on the root as the canonical URL.
    if (basePath) {
      return [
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
      ];
    }
    return [
      {
        source: "/landing",
        destination: "/",
        permanent: true,
      },
      ...cmsDuplicateRedirects,
      ...catalogueMoves,
      ...legacyMarketingRedirects,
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
