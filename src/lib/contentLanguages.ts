/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Contact-facing content localisation, builder side.
 *
 * Mirrors `backend/utils/i18n-content.js`. The two have to agree on the value
 * shape and on the fallback chains, so if you change a chain or add a language,
 * change it in both. The server is the authority on which languages a tenant has
 * ENABLED (that comes from GET /api/content-languages); this file is only the
 * static catalogue and the pure helpers, kept local so a node can render its
 * language tabs without waiting on a fetch.
 *
 * The shape is the same one the engine reads:
 *
 *   { __i18n: true, en: "Thanks!", hi: "धन्यवाद!", mr: "धन्यवाद!" }
 *
 * A plain string is still perfectly valid and means "the same text in every
 * language". Single-language flows never grow a wrapper at all.
 */

export type LocalizedValue = { __i18n: true } & Record<string, string | true>;
export type MaybeLocalized = string | LocalizedValue | undefined | null;

export interface ContentLanguage {
  code: string;
  label: string;
  native: string;
  dir: "ltr" | "rtl";
  /** WhatsApp template language code, or null where Meta has no template for it. */
  meta: string | null;
  fallback: string[];
}

export const CONTENT_LANGUAGES: ContentLanguage[] = [
  { code: "en", label: "English", native: "English", dir: "ltr", meta: "en", fallback: [] },
  { code: "hi", label: "Hindi", native: "हिन्दी", dir: "ltr", meta: "hi", fallback: ["en"] },
  { code: "mr", label: "Marathi", native: "मराठी", dir: "ltr", meta: "mr", fallback: ["hi", "en"] },
  { code: "gu", label: "Gujarati", native: "ગુજરાતી", dir: "ltr", meta: "gu", fallback: ["hi", "en"] },
  { code: "bn", label: "Bengali", native: "বাংলা", dir: "ltr", meta: "bn", fallback: ["en"] },
  { code: "ta", label: "Tamil", native: "தமிழ்", dir: "ltr", meta: "ta", fallback: ["en"] },
  { code: "te", label: "Telugu", native: "తెలుగు", dir: "ltr", meta: "te", fallback: ["en"] },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ", dir: "ltr", meta: "kn", fallback: ["en"] },
  { code: "ml", label: "Malayalam", native: "മലയാളം", dir: "ltr", meta: "ml", fallback: ["en"] },
  { code: "pa", label: "Punjabi", native: "ਪੰਜਾਬੀ", dir: "ltr", meta: "pa", fallback: ["hi", "en"] },
  { code: "or", label: "Odia", native: "ଓଡ଼ିଆ", dir: "ltr", meta: null, fallback: ["hi", "en"] },
  { code: "as", label: "Assamese", native: "অসমীয়া", dir: "ltr", meta: null, fallback: ["bn", "en"] },
  { code: "ur", label: "Urdu", native: "اردو", dir: "rtl", meta: "ur", fallback: ["hi", "en"] },
  { code: "ar", label: "Arabic", native: "العربية", dir: "rtl", meta: "ar", fallback: ["en"] },
  { code: "es", label: "Spanish", native: "Español", dir: "ltr", meta: "es", fallback: ["en"] },
  { code: "fr", label: "French", native: "Français", dir: "ltr", meta: "fr", fallback: ["en"] },
  { code: "pt", label: "Portuguese", native: "Português", dir: "ltr", meta: "pt_BR", fallback: ["en"] },
  { code: "id", label: "Indonesian", native: "Bahasa Indonesia", dir: "ltr", meta: "id", fallback: ["en"] },
];

export const CONTENT_LANGUAGE_MAP: Record<string, ContentLanguage> = CONTENT_LANGUAGES.reduce(
  (acc, lang) => {
    acc[lang.code] = lang;
    return acc;
  },
  {} as Record<string, ContentLanguage>,
);

export const DEFAULT_CONTENT_LANGUAGE = "en";

/**
 * WhatsApp's hard limits on interactive text, mirrored from
 * `WHATSAPP_LIST_LIMITS` in the engine.
 *
 * These matter far more once a flow is translated than they ever did in English.
 * "Yes" is three characters; "होय" is three too, but "Book an appointment" is
 * nineteen and "भेटीची वेळ निश्चित करा" is twenty-two — over the twenty-character
 * button limit, which Meta rejects outright. The builder has to show the count
 * per language tab, or a tenant translates a whole flow and only finds out at
 * send time.
 */
export const WHATSAPP_LIMITS = {
  BUTTON_LABEL: 20,
  ROW_TITLE: 24,
  ROW_DESCRIPTION: 72,
  LIST_BUTTON: 20,
  SECTION_TITLE: 24,
  HEADER: 60,
  BODY: 1024,
  FOOTER: 60,
} as const;

export const normalizeLanguage = (value: unknown): string | null => {
  if (!value || typeof value !== "string") return null;
  const cleaned = value.trim().toLowerCase().replace(/[_\s]+/g, "-");
  if (!cleaned) return null;
  if (CONTENT_LANGUAGE_MAP[cleaned]) return cleaned;
  const base = cleaned.split("-")[0];
  return CONTENT_LANGUAGE_MAP[base] ? base : null;
};

export const isLocalized = (value: unknown): value is LocalizedValue =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  (value as any).__i18n === true;

export const fallbackChain = (lang: string, defaultLang = DEFAULT_CONTENT_LANGUAGE): string[] => {
  const base = normalizeLanguage(defaultLang) || DEFAULT_CONTENT_LANGUAGE;
  const requested = normalizeLanguage(lang) || base;
  const chain = [
    requested,
    ...(CONTENT_LANGUAGE_MAP[requested]?.fallback || []),
    base,
    DEFAULT_CONTENT_LANGUAGE,
  ];
  return chain.filter((code, index) => code && chain.indexOf(code) === index);
};

/** The text to show for one language, walking the fallback chain. */
export const resolveLocalized = (
  value: MaybeLocalized,
  lang: string,
  defaultLang = DEFAULT_CONTENT_LANGUAGE,
): string => {
  if (value === null || value === undefined) return "";
  if (!isLocalized(value)) return typeof value === "string" ? value : "";

  for (const code of fallbackChain(lang, defaultLang)) {
    const text = value[code];
    if (typeof text === "string" && text.trim() !== "") return text;
  }
  for (const [key, text] of Object.entries(value)) {
    if (key === "__i18n") continue;
    if (typeof text === "string" && text.trim() !== "") return text;
  }
  return "";
};

/**
 * What is actually typed into THIS language's tab, with no fallback.
 *
 * The editor needs this and not resolveLocalized: a Marathi tab showing the
 * English text because Marathi is empty looks translated and is not, and typing
 * one character into it would then save the whole English sentence as Marathi.
 */
export const rawValueFor = (
  value: MaybeLocalized,
  lang: string,
  defaultLang = DEFAULT_CONTENT_LANGUAGE,
): string => {
  if (value === null || value === undefined) return "";
  if (!isLocalized(value)) {
    // An untranslated plain string IS the default language's text and nothing
    // else — it must not show up prefilled under Marathi.
    return (normalizeLanguage(lang) || defaultLang) === (normalizeLanguage(defaultLang) || DEFAULT_CONTENT_LANGUAGE)
      ? value
      : "";
  }
  const code = normalizeLanguage(lang);
  const text = code ? value[code] : undefined;
  return typeof text === "string" ? text : "";
};

/** The tenant-default reading. This is what ids and routing keys are minted from. */
export const defaultValueOf = (
  value: MaybeLocalized,
  defaultLang = DEFAULT_CONTENT_LANGUAGE,
): string => {
  if (value === null || value === undefined) return "";
  if (!isLocalized(value)) return typeof value === "string" ? value : "";
  const base = normalizeLanguage(defaultLang) || DEFAULT_CONTENT_LANGUAGE;
  const text = value[base];
  if (typeof text === "string" && text.trim() !== "") return text;
  return resolveLocalized(value, base, base);
};

/**
 * Writes one language's text back onto a field.
 *
 * Collapses back to a plain string whenever only the default language is left,
 * so a tenant who tries a second language and clears it again ends up with
 * exactly the flow they started with rather than a canvas full of wrappers.
 */
export const setLocalized = (
  current: MaybeLocalized,
  lang: string,
  text: string,
  defaultLang = DEFAULT_CONTENT_LANGUAGE,
): string | LocalizedValue => {
  const code = normalizeLanguage(lang) || DEFAULT_CONTENT_LANGUAGE;
  const base = normalizeLanguage(defaultLang) || DEFAULT_CONTENT_LANGUAGE;

  const next: Record<string, string> = {};
  if (isLocalized(current)) {
    for (const [key, value] of Object.entries(current)) {
      if (key === "__i18n") continue;
      if (typeof value === "string") next[key] = value;
    }
  } else if (typeof current === "string" && current !== "") {
    next[base] = current;
  }

  if (text === "") delete next[code];
  else next[code] = text;

  const codes = Object.keys(next);
  if (codes.length === 0) return "";
  if (codes.length === 1 && codes[0] === base) return next[base];
  return { __i18n: true, ...next } as LocalizedValue;
};

/**
 * Every language whose text for this field is over a WhatsApp limit.
 *
 * Checked across all of them, not just the tab on screen, because a length
 * overrun is a hard rejection rather than a cosmetic problem: Meta answers a
 * 131009 and the whole interactive message fails to send. The English a flow was
 * drafted in almost always fits; the Marathi, Tamil or Malayalam for the same
 * sentence very often does not, and the tenant has usually moved on to the next
 * node by the time it matters.
 */
export const allLengthsOver = (
  value: MaybeLocalized,
  limit: number,
  languages: string[],
): { language: string; length: number }[] => {
  if (value === null || value === undefined) return [];

  if (!isLocalized(value)) {
    const text = typeof value === "string" ? value : "";
    return text.length > limit ? [{ language: DEFAULT_CONTENT_LANGUAGE, length: text.length }] : [];
  }

  const out: { language: string; length: number }[] = [];
  for (const code of languages) {
    const text = value[code];
    if (typeof text === "string" && text.length > limit) {
      out.push({ language: code, length: text.length });
    }
  }
  return out;
};

export const languageLabel = (code: string): string =>
  CONTENT_LANGUAGE_MAP[code]?.native || CONTENT_LANGUAGE_MAP[code]?.label || code;

export const languageDirection = (code: string): "ltr" | "rtl" =>
  CONTENT_LANGUAGE_MAP[code]?.dir || "ltr";
