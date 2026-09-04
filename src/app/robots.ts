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
          // Kept crawlable even though it 308s to "/": crawlers must be able to
          // fetch it to follow the redirect for any inbound link still using it.
          '/landing',
          '/product/',
          '/page/',
          '/channel/',
          '/free-tools/',
          '/guides',
          '/help_center',
          // Legal pages are their own server-rendered routes, not CMS /page/* entries.
          '/privacy-policy',
          '/terms-and-conditions',
          '/refund-policy',
          '/cookie-policy',
          '/delete-account',
          // Public compliance pages added 2026-09-02/03. They answered 200 and
          // carried full metadata, but nothing here allowed them, so the
          // catch-all "Disallow: /" below kept Googlebot from ever fetching
          // them. "/grievance-redressal" is a prefix, so it also covers
          // /grievance-redressal-notice, which is public as well.
          '/legal',
          '/grievance-redressal',
          '/data-request',
          '/sub-processors',
          '/auth/login',
          '/auth/register',
          // Permanent aliases, allowed for the same reason as "/landing" above:
          // each 308s to its real route, and a crawler that cannot fetch the URL
          // never sees the redirect, so the legacy URL keeps its own entry in the
          // index and passes no signal on. /login and /products are the
          // paths from the pre-Next.js site, and are the URLs Search Console lists
          // under "Not found (404)"; /register and /signup were made permanent
          // redirects for exactly this purpose.
          '/login',
          '/products',
          '/register',
          '/signup',
          // The rest of the pre-Next.js URL set, allowed for that same reason.
          // Each one 308s to the page that replaced it (see next.config.ts). A
          // crawler blocked from fetching the old URL never learns it moved, so
          // blocking these would keep every one of them in the index as its own
          // dead entry and hand the destination nothing.
          '/terms',
          '/privacy',
          '/refunds',
          '/cookies',
          '/tutorials',
          '/blog',
          '/support',
          '/help',
          '/docs',
          // Anchored with "$": a bare "/contact" prefix would also unblock the
          // private /contact_directory and /contact_import_logs dashboards.
          '/contact$',
          '/faq',
          '/faqs',
          '/features',
          '/pricing',
          '/integrations',
          '/about',
          '/press',
          '/demo',
          '/careers',
          '/whatsapp-api',
          // The rest of the pre-Next.js URL set, taken from the Search Console
          // coverage export of 2026-08-24. Same reasoning as above: a crawler
          // blocked from fetching the old URL never learns it moved.
          '/forgot-password',
          '/gdpr',
          '/gdpr-policy',
          '/terms-conditions',
          '/community',
          '/blog/',
          '/integrations/',
          '/whatsapp-chatbot',
          '/whatsapp-broadcast',
          '/whatsapp-payments',
          '/whatsapp-business-api',
          '/whatsapp-conversation-pricing-calculator',
          '/assets/',
          '/_next/static/',
          '/_next/image',
          '/favicon.ico',
          '/manifest.json',
          // Must be explicitly allowed: the catch-all "Disallow: /" below also
          // blocks these, and Googlebot refuses to fetch a robots-blocked
          // sitemap (reported as "Couldnt fetch" in Search Console).
          '/sitemap.xml',
          '/robots.txt',
        ],
        // The catch-all already covers these; listed explicitly so the intent
        // survives anyone loosening the whitelist above.
        disallow: ['/', '/api/', '/workspace', '/instagram-callback'],
      },
    ],
    sitemap: `${BASE}/sitemap.xml`,
  };
}
