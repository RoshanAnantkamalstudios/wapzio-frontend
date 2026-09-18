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
          '/channel/',
          '/free-tools/',
          '/guides',
          '/help_center',
          // Dedicated 8 feature routes
          '/ai-call-agent',
          '/abandoned-cart-recovery',
          '/dpdp-consent',
          '/whatsapp-automation',
          '/instagram-automation',
          '/ai-whatsapp-agent',
          '/whatsapp-crm',
          '/mcp-ai-agent',
          // Legal pages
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
        disallow: ['/api/', '/workspace', '/instagram-callback'],
      },
      // GSEO (Googlebot) & Generative Search / Search AI (Bingbot, Perplexity)
      {
        userAgent: ['Googlebot', 'Googlebot-Image', 'Bingbot', 'PerplexityBot'],
        allow: ['/'],
        disallow: ['/api/', '/workspace'],
      },
      // ASEO (AI Search Optimization / LLM citation crawlers: OpenAI, Anthropic, Applebot)
      {
        userAgent: ['GPTBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-Web', 'Applebot', 'Applebot-Extended'],
        allow: ['/'],
        disallow: ['/api/', '/workspace'],
      },
    ],
    sitemap: `${BASE}/sitemap.xml`,
  };
}
