/**
 * Telegram is hidden from every client-facing surface while the channel's legal
 * exposure is being reviewed. Nothing is deleted: the backend routes, models,
 * webhooks and workers stay live, existing connections keep working, and the
 * superadmin panel still exposes Telegram. Only what an end user can see or
 * reach in the app UI and on the marketing site is switched off.
 *
 * Flip this back to `true` to restore Telegram everywhere in one edit.
 *
 * Consumers:
 *   - hooks/useFeatureAccess.ts        the chokepoint: sidebar, campaigns,
 *                                      templates, chat tabs, automation,
 *                                      keyword actions, contacts, sequences
 *   - components/connect-channel/*     the hardcoded connect card
 *   - components/message-logs/*        the platform filter option
 *   - the app/telegram_ routes and app/channel/telegram  direct-URL entry points
 *   - components/landing/*, Footer, sitemap, FloatingWidget  marketing surface
 */
export const TELEGRAM_UI_ENABLED = false;

/** Case-insensitive "does this label/path/id refer to Telegram" test. */
export const isTelegramRef = (value?: string | null) =>
  typeof value === "string" && value.toLowerCase().includes("telegram");

/**
 * Drops Telegram entries from a CMS- or data-driven link list while the flag is
 * off. Menus are admin-editable, so filtering by content is what keeps a
 * Telegram item added in the CMS from reappearing in the header or footer.
 */
export const filterHiddenChannelLinks = <T extends { title?: string; path?: string }>(
  items: T[] = []
): T[] =>
  TELEGRAM_UI_ENABLED
    ? items
    : items.filter((item) => !isTelegramRef(item?.title) && !isTelegramRef(item?.path));

/**
 * Recursive variant for nav trees: drops Telegram entries at any depth and
 * removes a submenu left with no children. Used by the marketing header, whose
 * menu can also be authored in the admin panel.
 */
export const stripHiddenMenuItems = <T extends { title?: string; path?: string; children?: T[] }>(
  items: T[] = []
): T[] => {
  if (TELEGRAM_UI_ENABLED) return items;

  return items.reduce<T[]>((kept, item) => {
    if (isTelegramRef(item?.title) || isTelegramRef(item?.path)) return kept;

    if (Array.isArray(item?.children)) {
      const children = stripHiddenMenuItems(item.children);
      if (children.length === 0) return kept;
      kept.push({ ...item, children });
      return kept;
    }

    kept.push(item);
    return kept;
  }, []);
};
