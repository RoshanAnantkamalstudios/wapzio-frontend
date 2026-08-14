import type { Metadata } from "next";
import { getCmsPageBySlug } from "./cms.server";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXTAUTH_URL ||
  "http://localhost:3000"
).replace(/\/$/, "");

const BASE = `${SITE_URL}${process.env.NEXT_PUBLIC_BASE_PATH || ""}`;

const SITE_NAME = "Wapzio";
const BRAND_SUFFIX = ` | ${SITE_NAME}`;

const TITLE_LIMIT = 60;
const DESCRIPTION_LIMIT = 155;

/**
 * No CMS page sets meta_image, so every page shares this one.
 *
 * It used to be /assets/images/home.png, which is not a screenshot — it is the
 * landing hero's *background layer*: a dark green gradient with a faint grid and
 * nothing else. Every WhatsApp, LinkedIn and X share of any marketing page showed
 * a blank green rectangle. This card is that same gradient with the wordmark and
 * the site's own headline on it, at the 1200x630 the crawlers expect.
 */
const FALLBACK_OG_IMAGE = "/assets/images/og-default.png";
const OG_IMAGE_WIDTH = 1200;
const OG_IMAGE_HEIGHT = 630;

/** The same card, for routes that build their metadata without buildMarketingMetadata. */
export const defaultOgImage = () => ({
  url: absoluteUrl(FALLBACK_OG_IMAGE),
  width: OG_IMAGE_WIDTH,
  height: OG_IMAGE_HEIGHT,
});

export const absoluteUrl = (path: string): string =>
  `${BASE}${path.startsWith("/") ? path : `/${path}`}`;

/**
 * Fit a title inside TITLE_LIMIT including the brand suffix, without inventing copy.
 *
 * Several CMS titles are written as "Feature – longer explanatory clause". When the
 * whole thing will not fit, the part before the dash is the feature name on its own,
 * which is a better title than a sentence cut mid-word. Hard truncation at a word
 * boundary is the last resort.
 */
export const buildTitle = (rawTitle: string): string => {
  const title = rawTitle.trim();

  // A title that already opens with the brand does not need it appended as well:
  // "Wapzio – WhatsApp Marketing & Automation Platform | Wapzio" reads like a bug
  // and burns nine of the ~60 characters Google shows. Only the homepage leads
  // with the brand today; every other page keeps the "… | Wapzio" suffix, which
  // is the pattern the rest of the site has always used.
  if (new RegExp(`^${SITE_NAME}\\b`, "i").test(title)) {
    if (title.length <= TITLE_LIMIT) return title;
    const clipped = title.slice(0, TITLE_LIMIT);
    return (clipped.slice(0, clipped.lastIndexOf(" ")) || clipped).trim();
  }

  if (`${title}${BRAND_SUFFIX}`.length <= TITLE_LIMIT) return `${title}${BRAND_SUFFIX}`;

  const leadSegment = title.split(/\s[–—-]\s/)[0].trim();
  if (leadSegment && `${leadSegment}${BRAND_SUFFIX}`.length <= TITLE_LIMIT) {
    return `${leadSegment}${BRAND_SUFFIX}`;
  }

  const room = TITLE_LIMIT - BRAND_SUFFIX.length;
  const clipped = leadSegment.slice(0, room);
  const atWord = clipped.slice(0, clipped.lastIndexOf(" ")) || clipped;
  return `${atWord.trim()}${BRAND_SUFFIX}`;
};

/**
 * Fit a description inside DESCRIPTION_LIMIT by keeping whole sentences of the real
 * copy. A description cut mid-clause reads badly in a search result, and Google
 * truncates anything longer anyway.
 */
export const buildDescription = (rawDescription: string): string => {
  const description = rawDescription.trim().replace(/\s+/g, " ");
  if (description.length <= DESCRIPTION_LIMIT) return description;

  const sentences = description.match(/[^.!?]+[.!?]*/g) || [description];
  let kept = "";
  for (const sentence of sentences) {
    if ((kept + sentence).trim().length > DESCRIPTION_LIMIT) break;
    kept += sentence;
  }
  if (kept.trim().length > 0) return kept.trim();

  const clipped = description.slice(0, DESCRIPTION_LIMIT - 1);
  return `${clipped.slice(0, clipped.lastIndexOf(" ")).trim()}…`;
};

interface MarketingMetadataInput {
  /** Canonical path for this page, e.g. "/product/ai_calling". */
  path: string;
  /** CMS slug to read meta_title / meta_description from, when the page has one. */
  slug?: string;
  /** Used when the CMS has no record or no meta fields — must be copy already on the page. */
  fallbackTitle: string;
  fallbackDescription: string;
}

/**
 * Build page metadata from the copy that is actually on the page.
 *
 * Prefers the CMS meta fields an admin has already written, falling back to the
 * page's own hero copy. Nothing here invents claims about the product.
 *
 * Note the fetch is shared with the page component's own getCmsPageBySlug call —
 * Next dedupes identical fetches within a render, so this costs no extra request.
 */
export async function buildMarketingMetadata({
  path,
  slug,
  fallbackTitle,
  fallbackDescription,
}: MarketingMetadataInput): Promise<Metadata> {
  let title = fallbackTitle;
  let description = fallbackDescription;
  let image = FALLBACK_OG_IMAGE;

  if (slug) {
    const page = (await getCmsPageBySlug(slug))?.data;
    if (page?.meta_title) title = page.meta_title;
    if (page?.meta_description) description = page.meta_description;
    if (page?.meta_image) image = page.meta_image;
  }

  const finalTitle = buildTitle(title);

  // buildDescription only resorts to a mid-sentence cut when no whole sentence of
  // the CMS copy fits, which reads badly in a result snippet ("…billing links
  // directly inside…"). The page's own shorter description is real copy too and
  // makes a better snippet, so prefer it over a truncated one.
  const cmsDescription = buildDescription(description);
  const finalDescription =
    cmsDescription.endsWith("…") && fallbackDescription.trim().length <= DESCRIPTION_LIMIT
      ? buildDescription(fallbackDescription)
      : cmsDescription;
  const url = absoluteUrl(path);
  const imageUrl = image.startsWith("http") ? image : absoluteUrl(image);
  // Dimensions only describe the shipped card. A CMS meta_image can be any size,
  // so declaring 1200x630 for it would lie to the crawler.
  const isDefaultImage = image === FALLBACK_OG_IMAGE;

  return {
    title: finalTitle,
    description: finalDescription,
    alternates: { canonical: url },
    openGraph: {
      title: finalTitle,
      description: finalDescription,
      url,
      siteName: SITE_NAME,
      type: "website",
      images: [
        isDefaultImage
          ? { url: imageUrl, width: OG_IMAGE_WIDTH, height: OG_IMAGE_HEIGHT, alt: finalTitle }
          : { url: imageUrl, alt: finalTitle },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: finalTitle,
      description: finalDescription,
      images: [imageUrl],
    },
  };
}
