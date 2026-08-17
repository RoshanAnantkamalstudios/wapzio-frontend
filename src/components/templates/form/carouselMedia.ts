import { ButtonTemplate, CarouselMediaErrors, CarouselMediaType, MediaCard, MediaCardErrors } from "@/src/types/components/template";

/**
 * Meta's published limits for media-card carousel templates. Everything the editor
 * enforces comes from here so the UI hints, the counters and the submit guard can
 * never drift apart.
 * https://developers.facebook.com/docs/whatsapp/business-management-api/message-templates/carousel-templates
 */
export const CAROUSEL_LIMITS = {
  minCards: 2,
  maxCards: 10,
  minButtons: 1,
  maxButtons: 2,
  cardBodyChars: 160,
  buttonTextChars: 25,
  bubbleBodyChars: 1024,
} as const;

export const CAROUSEL_MEDIA_ACCEPT: Record<CarouselMediaType, string> = {
  image: "image/jpeg,image/png",
  video: "video/mp4,video/3gpp",
};

export const cardHasMedia = (card: MediaCard) => Boolean(card.file || card.media_url || card.media_handle);

/** Positional variables only — Meta rejects named params inside carousel cards. */
export const extractCardVariables = (text: string): string[] => {
  const matches = (text || "").match(/{{\s*([^}]+?)\s*}}/g) || [];
  return Array.from(new Set(matches.map((m) => m.replace(/[{}]/g, "").trim()))).filter(Boolean);
};

const isHttpUrl = (value: string) => /^https?:\/\/\S+$/i.test((value || "").trim());

/**
 * Everything that would make Meta reject the template, collected per card so each
 * input can show its own message instead of a single opaque toast.
 */
export const validateCarouselMedia = (cards: MediaCard[], buttonTemplates: ButtonTemplate[], mediaType: CarouselMediaType): CarouselMediaErrors => {
  const errors: CarouselMediaErrors = { cards: {}, general: [], count: 0 };

  if (cards.length < CAROUSEL_LIMITS.minCards) errors.general.push(`Add at least ${CAROUSEL_LIMITS.minCards} cards — a carousel needs 2 to 10.`);
  if (cards.length > CAROUSEL_LIMITS.maxCards) errors.general.push(`Remove cards — a carousel allows a maximum of ${CAROUSEL_LIMITS.maxCards}.`);
  if (buttonTemplates.length < CAROUSEL_LIMITS.minButtons) errors.general.push("Add at least one button — every carousel card must carry a button.");
  if (buttonTemplates.length > CAROUSEL_LIMITS.maxButtons) errors.general.push(`Remove buttons — Meta allows a maximum of ${CAROUSEL_LIMITS.maxButtons} per card.`);

  cards.forEach((card) => {
    const cardErrors: MediaCardErrors = { variables: {}, buttons: {} };

    if (!cardHasMedia(card)) cardErrors.media = `Upload the card ${mediaType}.`;
    else if (card.file && !CAROUSEL_MEDIA_ACCEPT[mediaType].split(",").includes(card.file.type)) cardErrors.media = `All cards must use the same media type — this file is not ${mediaType === "image" ? "an image" : "a video"}.`;

    const body = (card.body_text || "").trim();
    if (!body) cardErrors.body = "Card body text is required.";
    else if (body.length > CAROUSEL_LIMITS.cardBodyChars) cardErrors.body = `Card body must stay within ${CAROUSEL_LIMITS.cardBodyChars} characters.`;

    extractCardVariables(card.body_text).forEach((key) => {
      if (!/^\d+$/.test(key)) cardErrors.variables![key] = "Use numbered variables only, e.g. {{1}}.";
      else if (!(card.variables || []).find((v) => v.key === key)?.example?.trim()) cardErrors.variables![key] = "Add a sample value for Meta's review.";
    });

    buttonTemplates.forEach((tmpl, idx) => {
      const value = card.buttonValues.find((v) => v.templateId === tmpl.id);
      const label = `Button ${idx + 1}`;
      const text = (value?.text || "").trim();
      if (!text) cardErrors.buttons![tmpl.id] = `${label} text is required.`;
      else if (text.length > CAROUSEL_LIMITS.buttonTextChars) cardErrors.buttons![tmpl.id] = `${label} text must stay within ${CAROUSEL_LIMITS.buttonTextChars} characters.`;
      else if (tmpl.type === "url") {
        const url = (value?.url || "").trim();
        if (!url) cardErrors.buttons![tmpl.id] = `${label} needs a URL.`;
        else if (!isHttpUrl(url.replace(/{{\s*\d+\s*}}/g, "sample"))) cardErrors.buttons![tmpl.id] = `${label} URL must start with http:// or https://`;
        else if ((url.match(/{{\s*\d+\s*}}/g) || []).length > 1) cardErrors.buttons![tmpl.id] = `${label} URL supports a single variable.`;
        else if (url.includes("{{") && !(value?.url_example || "").trim()) cardErrors.buttons![tmpl.id] = `${label} needs a sample URL for the variable.`;
      } else if (tmpl.type === "phone_number") {
        const phone = (value?.phone_number || "").trim();
        if (!phone) cardErrors.buttons![tmpl.id] = `${label} needs a phone number.`;
        else if (!/^\+?\d{6,20}$/.test(phone)) cardErrors.buttons![tmpl.id] = `${label} phone number must be digits in international format.`;
      }
    });

    const hasCardError = Boolean(cardErrors.media || cardErrors.body || Object.keys(cardErrors.variables!).length || Object.keys(cardErrors.buttons!).length);
    if (hasCardError) errors.cards[card.id] = cardErrors;
  });

  errors.count =
    errors.general.length +
    Object.values(errors.cards).reduce((sum, c) => sum + (c.media ? 1 : 0) + (c.body ? 1 : 0) + Object.keys(c.variables || {}).length + Object.keys(c.buttons || {}).length, 0);

  return errors;
};
