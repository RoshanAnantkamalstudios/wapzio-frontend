import { MetadataRoute } from 'next';
import { HELP_CATEGORIES } from '@/src/data/HelpCenterData';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXTAUTH_URL ||
  'http://localhost:3000'
).replace(/\/$/, '');

// Public URLs must carry the basePath when the app is deployed under one
const BASE = `${SITE_URL}${process.env.NEXT_PUBLIC_BASE_PATH || ''}`;

// Keep in sync with src/app/product/* — only routes that actually exist
const PRODUCT_ROUTES = [
  'ai_calling',
  'ai_support_agent',
  'appointment_booking',
  'automation_builder',
  'broadcast_bulk_messages',
  'catalog',
  'ctwa',
  'shared_team_inbox',
  'whatsapp_forms',
];

// Keep in sync with src/app/channel/*
const CHANNEL_ROUTES = ['whatsapp', 'instagram', 'telegram', 'facebook'];

// Keep in sync with src/app/free-tools/*
const FREE_TOOL_ROUTES = [
  'whatsapp-link-generator',
  'whatsapp-button',
  'whatsapp-pricing-calculator',
];

// Legal pages are hand-written routes under src/app, not CMS entries. The CMS
// also holds /page/{privacy-policy,terms-and-conditions,refund-policy} copies;
// those are excluded below so only one version of each is submitted.
const LEGAL_ROUTES = [
  'privacy-policy',
  'terms-and-conditions',
  'refund-policy',
  'cookie-policy',
];

// Every CMS page is also rendered by a purpose-built route: /product/{slug} and
// /channel/{slug} fetch these exact slugs, and the legal slugs have their own
// static routes. Submitting both URLs splits ranking signal between them, so the
// /page/* twin is kept out of the sitemap and only genuinely CMS-only slugs ship.
const CMS_SLUGS_SERVED_ELSEWHERE = new Set([
  ...PRODUCT_ROUTES,
  ...CHANNEL_ROUTES,
  ...LEGAL_ROUTES,
]);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // 1. Marketing pages (the landing page is served at "/" itself; the old
  // /landing path 308-redirects there, so the root is the canonical home)
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${BASE}/`,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    ...PRODUCT_ROUTES.map((slug) => ({
      url: `${BASE}/product/${slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...CHANNEL_ROUTES.map((slug) => ({
      url: `${BASE}/channel/${slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    // Tools and guides are the pages most likely to earn organic traffic and
    // inbound links, so they rank above the product pages in priority.
    ...FREE_TOOL_ROUTES.map((slug) => ({
      url: `${BASE}/free-tools/${slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    })),
    {
      url: `${BASE}/guides`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${BASE}/help_center`,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    // Help centre categories are separately indexable routes, so each one needs
    // its own entry rather than relying on the parent alone.
    ...HELP_CATEGORIES.map((category) => ({
      url: `${BASE}/help_center/${category.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    // Legal pages change rarely; "weekly" here previously told crawlers to
    // recheck pages that go untouched for years.
    ...LEGAL_ROUTES.map((slug) => ({
      url: `${BASE}/${slug}`,
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    })),
    {
      url: `${BASE}/auth/register`,
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      url: `${BASE}/auth/login`,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  // 2. CMS pages from backend (pricing, privacy-policy, terms, etc. live here)
  // 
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
