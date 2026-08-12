import { MetadataRoute } from 'next';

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
          .filter((page) => page?.slug)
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
