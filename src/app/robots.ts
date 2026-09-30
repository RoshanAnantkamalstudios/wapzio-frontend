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
          '/',
          '/landing',
          '/product/',
          '/page/',
          '/channel/',
          '/free-tools/',
          '/guides',
          '/help_center',
          '/services',
          '/partners',
          '/about',
          '/ai-call-agent',
          '/abandoned-cart-recovery',
          '/dpdp-consent',
          '/whatsapp-automation',
          '/instagram-automation',
          '/ai-whatsapp-agent',
          '/whatsapp-crm',
          '/mcp-ai-agent',
          '/bakers-cake-shops',
          '/car-garages-mechanics',
          '/doctors-health-clinics',
          '/gym-fitness-centres',
          '/handyman-services',
          '/pest-control-businesses',
          '/restaurant-bars',
          '/salon-owners',
          '/tours-and-travels',
          '/yoga-wellness',
          '/industry/',
          '/privacy-policy',
          '/terms-and-conditions',
          '/refund-policy',
          '/cookie-policy',
          '/delete-account',
          '/legal',
          '/grievance-redressal',
          '/data-request',
          '/sub-processors',
          '/auth/login',
          '/auth/register',
          '/assets/',
          '/_next/static/',
          '/_next/image',
          '/favicon.ico',
          '/manifest.json',
          '/sitemap.xml',
          '/robots.txt',
        ],
        disallow: [
          '/api/',
          '/workspace',
          '/workspace/',
          '/admin',
          '/admin/',
          '/instagram-callback',
          '/*?*preview=*',
          '/*?*token=*',
        ],
      },
      // Search Engines: Googlebot, Bingbot, DuckDuckBot, Baiduspider, Yandex
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: ['/api/', '/workspace', '/workspace/', '/instagram-callback'],
      },
      {
        userAgent: 'Googlebot-Image',
        allow: ['/assets/', '/_next/image', '/_next/static/'],
        disallow: ['/api/', '/workspace'],
      },
      {
        userAgent: 'Bingbot',
        allow: '/',
        disallow: ['/api/', '/workspace', '/workspace/', '/instagram-callback'],
      },
      {
        userAgent: 'DuckDuckBot',
        allow: '/',
        disallow: ['/api/', '/workspace', '/workspace/', '/instagram-callback'],
      },
      {
        userAgent: 'Baiduspider',
        allow: '/',
        disallow: ['/api/', '/workspace', '/workspace/', '/instagram-callback'],
      },
      {
        userAgent: 'YandexBot',
        allow: '/',
        disallow: ['/api/', '/workspace', '/workspace/', '/instagram-callback'],
      },
      // AI Search & LLM Citation Crawlers (ASEO / Geo-AI / SearchGPT / Perplexity / Claude)
      {
        userAgent: 'GPTBot',
        allow: '/',
        disallow: ['/api/', '/workspace', '/workspace/', '/instagram-callback'],
      },
      {
        userAgent: 'ChatGPT-User',
        allow: '/',
        disallow: ['/api/', '/workspace', '/workspace/', '/instagram-callback'],
      },
      {
        userAgent: 'ClaudeBot',
        allow: '/',
        disallow: ['/api/', '/workspace', '/workspace/', '/instagram-callback'],
      },
      {
        userAgent: 'Claude-Web',
        allow: '/',
        disallow: ['/api/', '/workspace', '/workspace/', '/instagram-callback'],
      },
      {
        userAgent: 'PerplexityBot',
        allow: '/',
        disallow: ['/api/', '/workspace', '/workspace/', '/instagram-callback'],
      },
      {
        userAgent: 'Applebot',
        allow: '/',
        disallow: ['/api/', '/workspace', '/workspace/', '/instagram-callback'],
      },
      {
        userAgent: 'Applebot-Extended',
        allow: '/',
        disallow: ['/api/', '/workspace', '/workspace/', '/instagram-callback'],
      },
    ],
    sitemap: `${BASE}/sitemap.xml`,
    host: 'https://wapzio.com',
  };
}
