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

/**
 * Whether Google has finished verifying the OAuth app behind YouTube publishing.
 *
 * While this is `false`, every client who connects a YouTube channel is shown
 * Google's red "Google hasn't verified this app" interstitial and has to click
 * Advanced → Go to Wapzio CRM (unsafe) to continue. That screen is not a fault
 * and nothing in our code can suppress it: the app requests `youtube.upload` and
 * `youtube.readonly`, which Google classes as sensitive, and an unverified app
 * asking for sensitive scopes always gets it. It disappears when Google approves
 * verification, which takes weeks.
 *
 * What we can do in the meantime is make sure nobody meets it unprepared, which
 * is the difference between "this product looks dodgy" and "right, the two
 * clicks they told me about". GoogleVerificationNotice renders on Connect
 * Platforms while this is off.
 *
 * Flip to `true` the day verification is granted — that is the whole change.
 * Status and what is still outstanding: docs/GOOGLE-VERIFICATION-2026-10-02.md
 */
export const GOOGLE_APP_VERIFIED = false;

/**
 * The "Open in the phone's browser" tick on a template URL button. Hidden while
 * the backend's EXTERNAL_LINK_STRATEGY is `off` (since 2026-10-30): the
 * plain-http escape was disproven on a handset, the bridge prints a Wapzio host
 * the client refused, and a bridge on the client's own domain is not built. The
 * value is still stored and sent as `open_externally`, so flipping this back to
 * `true` restores the tick with every saved choice intact.
 */
export const EXTERNAL_LINK_OPTION_ENABLED = false;
