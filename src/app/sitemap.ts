import { MetadataRoute } from 'next';
import { HELP_CATEGORIES, getAllHelpArticles } from '@/src/data/HelpCenterData';
import {
  PRODUCT_SLUGS,
  CHANNEL_SLUGS,
  LEGAL_SLUGS,
  CMS_CANONICAL_PATHS,
} from '@/src/constants/cms-canonical';
import { TELEGRAM_UI_ENABLED } from '@/src/constants';
import { INDUSTRIES_DATA } from '@/src/data/industries';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXTAUTH_URL ||
  'http://localhost:3000'
).replace(/\/$/, '');

// Public URLs must carry the basePath when the app is deployed under one
const BASE = `${SITE_URL}${process.env.NEXT_PUBLIC_BASE_PATH || ''}`;

// These pages are defined in code, not the CMS, so the closest honest "last
// modified" signal is when their source last changed.
const STATIC_CONTENT_LAST_MODIFIED = "2026-09-28T00:00:00.000Z";

// Slug lists live in src/constants/cms-canonical.ts so the sitemap, the duplicate
// redirects in next.config.ts and the footer links cannot drift apart.
const PRODUCT_ROUTES = PRODUCT_SLUGS;

// Telegram's page now 404s (constants/featureFlags.ts), so it must leave the
// sitemap too — submitting a URL that returns 404 is a crawl-quality hit. The
// slug stays in CHANNEL_SLUGS because the canonical/redirect machinery and the
// footer's "everything else" filter still need to know the record exists.
const CHANNEL_ROUTES = CHANNEL_SLUGS.filter(
  (slug) => TELEGRAM_UI_ENABLED || slug !== "telegram"
);

// Keep in sync with src/app/free-tools/*
const FREE_TOOL_ROUTES = [
  'whatsapp-link-generator',
  'whatsapp-button',
  'whatsapp-pricing-calculator',
];

// Dedicated Feature landing pages
const FEATURE_ROUTES = [
  'services',
  'partners',
  'ai-call-agent',
  'abandoned-cart-recovery',
  'dpdp-consent',
  'whatsapp-automation',
  'instagram-automation',
  'ai-whatsapp-agent',
  'whatsapp-crm',
  'mcp-ai-agent',
];

// Dedicated Industry landing pages
const INDUSTRY_SLUGS = Object.keys(INDUSTRIES_DATA);

// Legal pages are hand-written routes under src/app; their CMS twins redirect here.
const LEGAL_ROUTES = LEGAL_SLUGS;

// A CMS slug with a canonical route is served there and 308s away from /page/*,
// so submitting the /page/* twin would put a redirect in the sitemap.
const CMS_SLUGS_SERVED_ELSEWHERE = new Set(Object.keys(CMS_CANONICAL_PATHS));

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // 1. Marketing pages (the landing page is served at "/" itself; the old
  // /landing path 308-redirects there, so the root is the canonical home)
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${BASE}/`,
      lastModified: STATIC_CONTENT_LAST_MODIFIED,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${BASE}/pricing`,
      lastModified: STATIC_CONTENT_LAST_MODIFIED,
      changeFrequency: 'weekly',
      priority: 0.95,
    },
    {
      // First-party entity page: establishes Wapzio's company identity and legal
      // owner (Anantkamal Software Labs) for AI search engines.
      url: `${BASE}/about`,
      lastModified: STATIC_CONTENT_LAST_MODIFIED,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    ...PRODUCT_ROUTES.map((slug) => ({
      url: `${BASE}/product/${slug}`,
      lastModified: STATIC_CONTENT_LAST_MODIFIED,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...FEATURE_ROUTES.map((slug) => ({
      url: `${BASE}/${slug}`,
      lastModified: STATIC_CONTENT_LAST_MODIFIED,
      changeFrequency: 'weekly' as const,
      priority: 0.95,
    })),
    // All 10 Industry-Specific WhatsApp Automation Landing Pages
    ...INDUSTRY_SLUGS.map((slug) => ({
      url: `${BASE}/${slug}`,
      lastModified: STATIC_CONTENT_LAST_MODIFIED,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    })),
    ...CHANNEL_ROUTES.map((slug) => ({
      url: `${BASE}/channel/${slug}`,
      lastModified: STATIC_CONTENT_LAST_MODIFIED,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    // Tools and guides are the pages most likely to earn organic traffic and
    // inbound links, so they rank above the product pages in priority.
    ...FREE_TOOL_ROUTES.map((slug) => ({
      url: `${BASE}/free-tools/${slug}`,
      lastModified: STATIC_CONTENT_LAST_MODIFIED,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    })),
    {
      url: `${BASE}/guides`,
      lastModified: STATIC_CONTENT_LAST_MODIFIED,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE}/help_center`,
      lastModified: STATIC_CONTENT_LAST_MODIFIED,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    // Help centre categories are separately indexable routes, so each one needs
    // its own entry rather than relying on the parent alone.
    ...HELP_CATEGORIES.map((category) => ({
      url: `${BASE}/help_center/${category.slug}`,
      lastModified: STATIC_CONTENT_LAST_MODIFIED,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    // Every article is its own page now, and the setup guides are the pages people
    // actually search for ("connect shopify to whatsapp"), so the category index
    // alone would leave the real content unsubmitted.
    ...getAllHelpArticles().map(({ article, href }) => ({
      url: `${BASE}${href}`,
      lastModified: article.updated || STATIC_CONTENT_LAST_MODIFIED,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    // Legal pages change rarely; "weekly" here previously told crawlers to
    // recheck pages that go untouched for years.
    ...LEGAL_ROUTES.map((slug) => ({
      url: `${BASE}/${slug}`,
      lastModified: STATIC_CONTENT_LAST_MODIFIED,
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    })),
    // Linked from the footer on every page and a real 1,100-word route, but it was
    // the only linked page missing from the sitemap. Listed here rather than in
    // LEGAL_SLUGS because that constant also drives CMS_CANONICAL_PATHS, and there
    // is no CMS twin at /page/delete-account for it to claim.
    {
      url: `${BASE}/delete-account`,
      lastModified: STATIC_CONTENT_LAST_MODIFIED,
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    },
    // Public compliance routes that shipped after the list above was written.
    {
      url: `${BASE}/legal`,
      lastModified: '2026-09-03T00:00:00.000Z',
      changeFrequency: 'monthly' as const,
      priority: 0.4,
    },
    ...['grievance-redressal', 'data-request', 'sub-processors'].map((slug) => ({
      url: `${BASE}/${slug}`,
      lastModified: '2026-09-02T00:00:00.000Z',
      changeFrequency: 'monthly' as const,
      priority: 0.3,
    })),
  ];

  // 2. CMS pages from backend (pricing, privacy-policy, terms, etc. live here)
  let dynamicPages: MetadataRoute.Sitemap = [];
  try {
    const res = await fetch(`${API_URL}/pages/sitemap-list`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });

    if (res.ok) {
      const data: { success?: boolean; pages?: { slug?: string; updatedAt?: string }[] } =
        await res.json();
      if (data.success && Array.isArray(data.pages)) {
        dynamicPages = data.pages
          .filter((page) => page?.slug && !CMS_SLUGS_SERVED_ELSEWHERE.has(page.slug))
          .map((page) => ({
            url: `${BASE}/page/${page.slug}`,
            lastModified: page.updatedAt || undefined,
            changeFrequency: 'weekly' as const,
            priority: 0.6,
          }));
      }
    }
  } catch (error) {
    console.error('Failed to fetch sitemap pages:', error);
  }

  return [...staticPages, ...dynamicPages];
}
