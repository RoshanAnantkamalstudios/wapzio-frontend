/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  DEFAULT_CONTENT_LANGUAGE,
  defaultValueOf,
  isLocalized,
  rawValueFor,
  setLocalized,
  WHATSAPP_LIMITS,
  type MaybeLocalized,
} from "@/src/lib/contentLanguages";

/**
 * Which fields of each node are text a CONTACT reads.
 *
 * This exists for one reason. A flow built before the tenant switched a second
 * language on stores plain strings, not localised objects, so walking the tree
 * looking for `__i18n` wrappers finds nothing in it — the translate button would
 * report "nothing to translate" on a flow that is entirely untranslated, which is
 * the exact moment a tenant most needs it to work.
 *
 * Declaring the paths is the honest fix. The alternative — promoting every string
 * field to a wrapper as soon as the builder opens — would mark an untouched flow
 * dirty and autosave a change the tenant never made.
 *
 * Drift here is contained: a field missing from this list is simply skipped by
 * the AI fill and by the completeness count. The tenant types it into the tab by
 * hand and everything downstream still works, because the resolver reads the
 * value's shape and never this list.
 *
 * `limit` is the WhatsApp cap for the slot, passed to the translator so it is
 * asked for a shorter wording rather than returning something that gets rejected
 * at send time.
 */

export interface ContentFieldSpec {
  /** Dot/bracket path into the node's data, e.g. `sections[0].items[1].title`. */
  path: string;
  limit?: number;
}

/** Fixed, non-repeating fields, by `data.nodeType`. */
const SIMPLE_FIELDS: Record<string, ContentFieldSpec[]> = {
  text_message: [{ path: "message", limit: WHATSAPP_LIMITS.BODY }],
  "send-message": [{ path: "message", limit: WHATSAPP_LIMITS.BODY }],
  button_message: [{ path: "message", limit: WHATSAPP_LIMITS.BODY }],
  list_message: [
    { path: "headerText", limit: WHATSAPP_LIMITS.HEADER },
    { path: "bodyText", limit: WHATSAPP_LIMITS.BODY },
    { path: "footerText", limit: WHATSAPP_LIMITS.FOOTER },
    { path: "buttonText", limit: WHATSAPP_LIMITS.LIST_BUTTON },
  ],
  media_message: [{ path: "caption", limit: WHATSAPP_LIMITS.BODY }],
  location: [{ path: "name" }, { path: "address" }],
  cta_button: [
    { path: "text", limit: WHATSAPP_LIMITS.BODY },
    { path: "button_text", limit: WHATSAPP_LIMITS.BUTTON_LABEL },
  ],
  form_flow: [
    { path: "message_body", limit: WHATSAPP_LIMITS.BODY },
    { path: "button_text", limit: WHATSAPP_LIMITS.BUTTON_LABEL },
  ],
  ask_and_wait: [
    { path: "message", limit: WHATSAPP_LIMITS.BODY },
    { path: "retry_message", limit: WHATSAPP_LIMITS.BODY },
  ],
  set_language: [{ path: "prompt_message", limit: WHATSAPP_LIMITS.BODY }],
};

/** Reads a path like `sections[0].items[1].title` out of a node's data. */
export const readPath = (data: any, path: string): any => {
  const segments = path.replace(/\[(\d+)\]/g, ".$1").split(".");
  let current = data;
  for (const segment of segments) {
    if (current === null || current === undefined) return undefined;
    current = current[segment];
  }
  return current;
};

/** Writes a path, cloning only the objects along the way. */
export const writePath = (data: any, path: string, value: any): any => {
  const segments = path.replace(/\[(\d+)\]/g, ".$1").split(".");

  const assign = (node: any, index: number): any => {
    const key = segments[index];
    const isLast = index === segments.length - 1;

    if (Array.isArray(node)) {
      const next = [...node];
      next[Number(key)] = isLast ? value : assign(next[Number(key)] ?? {}, index + 1);
      return next;
    }

    const next = { ...(node ?? {}) };
    next[key] = isLast ? value : assign(next[key] ?? {}, index + 1);
    return next;
  };

  return assign(data, 0);
};

/** Every contact-facing text field of one node, repeating structures expanded. */
export const contentFieldsOf = (nodeData: any): ContentFieldSpec[] => {
  if (!nodeData) return [];
  const fields: ContentFieldSpec[] = [...(SIMPLE_FIELDS[nodeData.nodeType] || [])];

  // Quick Reply buttons.
  if (Array.isArray(nodeData.buttons)) {
    nodeData.buttons.forEach((_: any, index: number) => {
      fields.push({ path: `buttons[${index}].text`, limit: WHATSAPP_LIMITS.BUTTON_LABEL });
    });
  }

  // Selection List sections and rows.
  if (Array.isArray(nodeData.sections)) {
    nodeData.sections.forEach((section: any, sIdx: number) => {
      fields.push({ path: `sections[${sIdx}].title`, limit: WHATSAPP_LIMITS.SECTION_TITLE });
      if (Array.isArray(section?.items)) {
        section.items.forEach((_: any, iIdx: number) => {
          fields.push({
            path: `sections[${sIdx}].items[${iIdx}].title`,
            limit: WHATSAPP_LIMITS.ROW_TITLE,
          });
          fields.push({
            path: `sections[${sIdx}].items[${iIdx}].description`,
            limit: WHATSAPP_LIMITS.ROW_DESCRIPTION,
          });
        });
      }
    });
  }

  // Ask & Wait branch answers. Matched against what the contact TYPES, so they
  // are worth having in every language the contact might type in.
  if (Array.isArray(nodeData.expected_answers)) {
    nodeData.expected_answers.forEach((_: any, index: number) => {
      fields.push({ path: `expected_answers[${index}].value` });
    });
  }

  return fields;
};

export interface PendingTranslation {
  path: string;
  source: string;
  limit?: number;
}

/**
 * The fields of one node that have source text but nothing yet in `language`.
 *
 * Works for plain strings and localised wrappers alike, which is the whole point:
 * the plain-string case IS the untranslated flow.
 */
export const pendingTranslations = (
  nodeData: any,
  language: string,
  defaultLanguage = DEFAULT_CONTENT_LANGUAGE,
): PendingTranslation[] => {
  if (language === defaultLanguage) return [];

  const out: PendingTranslation[] = [];
  for (const field of contentFieldsOf(nodeData)) {
    const value = readPath(nodeData, field.path) as MaybeLocalized;
    const source = defaultValueOf(value, defaultLanguage);
    if (!source || source.trim() === "") continue;

    const existing = isLocalized(value) ? rawValueFor(value, language, defaultLanguage) : "";
    if (existing.trim() !== "") continue;

    out.push({ path: field.path, source, limit: field.limit });
  }
  return out;
};

/** Writes a translation map back onto one node's data. */
export const applyNodeTranslations = (
  nodeData: any,
  language: string,
  translations: Record<string, string>,
  defaultLanguage = DEFAULT_CONTENT_LANGUAGE,
): any => {
  let next = nodeData;
  for (const [path, text] of Object.entries(translations)) {
    if (typeof text !== "string" || text.trim() === "") continue;
    const current = readPath(next, path) as MaybeLocalized;
    next = writePath(next, path, setLocalized(current, language, text, defaultLanguage));
  }
  return next;
};
