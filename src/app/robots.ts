import { MetadataRoute } from 'next';

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXTAUTH_URL ||
  'http://localhost:3000'
).replace(/\/$/, '');

const BASE = `${SITE_URL}${process.env.NEXT_PUBLIC_BASE_PATH || ''}`;

// Whitelist model: the app is mostly a private dashboard, so block everything
// and explicitly allow only public marketing surfaces plus the static assets
// crawlers need to render them. Longest-match wins, so these allows beat "/".
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/$',
          '/landing',
          '/product/',
          '/page/',
          '/auth/login',
          '/auth/register',
          '/assets/',
          '/_next/static/',
          '/_next/image',
          '/favicon.ico',
          '/manifest.json',
        ],
        disallow: '/',
      },
    ],
    sitemap: `${BASE}/sitemap.xml`,
  };
}
