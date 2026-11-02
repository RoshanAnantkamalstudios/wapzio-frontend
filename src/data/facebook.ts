/**
 * Meta's campaign objectives, in the order and words Ads Manager uses.
 *
 * Mirrors OBJECTIVE_RULES in backend/config/meta-ads-rules.js. The backend is
 * the authority on what gets sent; this copy only drives the picker and the
 * ad-set step, so a choice the objective does not offer is never shown.
 *
 * `locations` are the "conversion locations" Wapzio can build under the
 * objective — WhatsApp for anything that has a destination, the instant form
 * for Leads, nothing for Awareness. `unsupported` marks an objective Meta
 * lists that Wapzio cannot build; it is shown so the list matches Ads
 * Manager, and refused with the reason.
 */
export type ConversionLocationKey = "NONE" | "WHATSAPP" | "ON_AD";

export interface ObjectiveLocation {
  value: ConversionLocationKey;
  goals: string[];
  default_goal: string;
}

export interface MetaObjective {
  value: string;
  label: string;
  tagline: string;
  description: string;
  good_for: string[];
  locations: ObjectiveLocation[];
  unsupported?: string;
}

export const META_OBJECTIVES: MetaObjective[] = [
  {
    value: "OUTCOME_AWARENESS",
    label: "Awareness",
    tagline: "Reach people and build recall",
    description: "Show your ads to people who are most likely to remember them.",
    good_for: ["Reach", "Brand awareness", "Video views"],
    locations: [{ value: "NONE", goals: ["REACH", "IMPRESSIONS", "AD_RECALL_LIFT"], default_goal: "REACH" }],
  },
  {
    value: "OUTCOME_TRAFFIC",
    label: "Traffic",
    tagline: "Send people to a destination",
    description: "Send people to a destination, like your website, app, Instagram profile or Facebook event.",
    good_for: ["Link clicks", "Landing page views", "Instagram profile visits", "Messenger, Instagram and WhatsApp", "Calls"],
    locations: [{ value: "WHATSAPP", goals: ["LINK_CLICKS", "CONVERSATIONS"], default_goal: "LINK_CLICKS" }],
  },
  {
    value: "OUTCOME_ENGAGEMENT",
    label: "Engagement",
    tagline: "Messages, video views, interactions",
    description: "Get more messages, video views, post engagement, Page likes or event responses.",
    good_for: ["Messenger, Instagram and WhatsApp", "Video views", "Post engagement", "Conversions", "Calls"],
    locations: [{ value: "WHATSAPP", goals: ["CONVERSATIONS", "LINK_CLICKS"], default_goal: "CONVERSATIONS" }],
  },
  {
    value: "OUTCOME_LEADS",
    label: "Leads",
    tagline: "Instant forms, calls or messaging",
    description: "Collect leads for your business or brand.",
    good_for: ["Website and instant forms", "Instant forms", "Messenger, Instagram and WhatsApp", "Conversions", "Calls"],
    locations: [
      { value: "ON_AD", goals: ["LEAD_GENERATION"], default_goal: "LEAD_GENERATION" },
      { value: "WHATSAPP", goals: ["CONVERSATIONS"], default_goal: "CONVERSATIONS" },
    ],
  },
  {
    value: "OUTCOME_APP_PROMOTION",
    label: "App promotion",
    tagline: "Drive app installs and activity",
    description: "Find new people to install your app and continue using it.",
    good_for: ["App installs", "App events"],
    unsupported: "Needs a mobile app registered with Meta and its store listing, which Wapzio does not collect. Create this one in Meta Ads Manager.",
    locations: [],
  },
  {
    value: "OUTCOME_SALES",
    label: "Sales",
    tagline: "Conversions and purchases",
    description: "Find people likely to purchase your product or service.",
    good_for: ["Conversions", "Catalogue sales", "Messenger, Instagram and WhatsApp", "Calls"],
    locations: [{ value: "WHATSAPP", goals: ["CONVERSATIONS"], default_goal: "CONVERSATIONS" }],
  },
];

/**
 * Wapzio's older objective names, mapped the way the backend maps them
 * (OBJECTIVE_ALIASES). A campaign saved with one of these opens on the card it
 * really means.
 */
export const OBJECTIVE_ALIASES: Record<string, string> = {
  MESSAGING: "OUTCOME_ENGAGEMENT",
  OUTREACH: "OUTCOME_AWARENESS",
};

export const toMetaObjective = (objective?: string | null) =>
  (objective && OBJECTIVE_ALIASES[objective]) || objective || "OUTCOME_ENGAGEMENT";

export const findObjective = (objective?: string | null) =>
  META_OBJECTIVES.find((o) => o.value === toMetaObjective(objective));

/** value/label pairs, old names included, for lists and tables. */
export const OBJECTIVES = [
  ...META_OBJECTIVES.map(({ value, label }) => ({ value, label })),
  ...Object.entries(OBJECTIVE_ALIASES).map(([value, target]) => ({
    value,
    label: META_OBJECTIVES.find((o) => o.value === target)?.label || value,
  })),
];

/** How the campaign is bought. Only Auction can be built here. */
export const BUYING_TYPES = [
  {
    value: "AUCTION",
    label: "Auction",
    supported: true,
    note: "Meta runs the ad wherever it can get the best result for the budget. This is what nearly every campaign uses.",
  },
  {
    value: "RESERVED",
    label: "Reservation",
    supported: false,
    note: "Fixed reach and frequency at a fixed price, booked in advance. Needs a prediction and an account Meta has enabled for it — create these in Ads Manager.",
  },
];

/** Ads Manager's "conversion location", as Wapzio can build it. */
export const CONVERSION_LOCATIONS: Record<
  ConversionLocationKey,
  { label: string; note: string; destination_type: string | null; needs_lead_form?: boolean }
> = {
  NONE: {
    label: "No destination",
    note: "The ad is shown; it does not send people anywhere.",
    destination_type: null,
  },
  WHATSAPP: {
    label: "WhatsApp",
    note: "Tapping the ad opens a WhatsApp chat with your number.",
    destination_type: "WHATSAPP",
  },
  ON_AD: {
    label: "Instant form",
    note: "Tapping the ad opens a Meta instant form, without leaving Facebook or Instagram.",
    destination_type: "ON_AD",
    needs_lead_form: true,
  },
};

/** Ads Manager's "performance goal" wording for each Meta optimisation goal. */
export const OPTIMIZATION_GOALS: Record<string, { label: string; note: string }> = {
  REACH: { label: "Maximise reach", note: "Show the ad to as many different people as possible." },
  IMPRESSIONS: { label: "Maximise impressions", note: "Show the ad as many times as possible, to the same people if need be." },
  AD_RECALL_LIFT: { label: "Maximise ad recall lift", note: "Show the ad to people likely to remember seeing it." },
  CONVERSATIONS: { label: "Maximise number of conversations", note: "Show the ad to people most likely to start a WhatsApp chat." },
  LINK_CLICKS: { label: "Maximise link clicks", note: "Show the ad to people most likely to tap it." },
  LEAD_GENERATION: { label: "Maximise number of leads", note: "Show the ad to people most likely to fill in the form." },
  REPLIES: { label: "Maximise replies", note: "Older name for conversations." },
};

/**
 * What the backend will send for an ad set under an objective — the same
 * rule as resolveAdSetDelivery there: a location the objective offers is
 * kept, a goal that location allows is kept, anything else falls back to the
 * objective's default. The ad-set step shows this rather than the raw form
 * value, so what the client sees is what Meta gets.
 */
export const resolveDeliveryForForm = (
  objective: string | null | undefined,
  adset: { conversion_location?: string | null; destination_type?: string | null; optimization_goal?: string | null } = {},
) => {
  const def = findObjective(objective);
  const locations = def?.locations || [];
  const location =
    locations.find((l) => adset.conversion_location && l.value === adset.conversion_location) ||
    locations.find(
      (l) => adset.destination_type && CONVERSION_LOCATIONS[l.value].destination_type === adset.destination_type,
    ) ||
    locations[0] ||
    null;
  const goal = location
    ? location.goals.includes(adset.optimization_goal || "")
      ? (adset.optimization_goal as string)
      : location.default_goal
    : adset.optimization_goal || "";
  return {
    objective: def || null,
    locations,
    location,
    conversion_location: location?.value || null,
    destination_type: location ? CONVERSION_LOCATIONS[location.value].destination_type : null,
    optimization_goal: goal,
    needs_lead_form: !!(location && CONVERSION_LOCATIONS[location.value].needs_lead_form),
  };
};

export const PLATFORMS = [
  { value: "facebook", label: "Facebook" },
  { value: "instagram", label: "Instagram" },
  { value: "messenger", label: "Messenger" },
  { value: "audience_network", label: "Audience Network" },
];

/**
 * Meta's Special Ad Categories, mirroring backend/config/meta-ads-rules.js.
 *
 * Declaring one is required by law in several countries, and Meta then
 * restricts how the ad may be targeted. The campaign was always sent an empty
 * list, which answered "none of the above" for advertisers nobody had asked.
 */
export const SPECIAL_AD_CATEGORY_OPTIONS = [
  {
    value: "NONE",
    label: "None",
    note: "The ad is not about housing, employment, credit, politics, gambling or financial products.",
  },
  {
    value: "HOUSING",
    label: "Housing",
    note: "Property for sale or rent, estate agents, mortgages, home insurance.",
  },
  {
    value: "EMPLOYMENT",
    label: "Employment",
    note: "Jobs, internships, recruitment and professional certification.",
  },
  {
    value: "CREDIT",
    label: "Credit",
    note: "Credit cards, loans, vehicle finance and long-term instalment plans.",
  },
  {
    value: "ISSUES_ELECTIONS_POLITICS",
    label: "Social issues, elections or politics",
    note: "Needs the advertiser to be authorised by Meta first, and a country has to be named.",
  },
  {
    value: "ONLINE_GAMBLING_AND_GAMING",
    label: "Online gambling and gaming",
    note: "Needs written permission from Meta before the ad will run.",
  },
  {
    value: "FINANCIAL_PRODUCTS_SERVICES",
    label: "Financial products and services",
    note: "Investments, insurance and financial advice, where the category applies in your country.",
  },
];

/** How Meta is told to bid. Mirrors BID_STRATEGIES on the backend. */
export const BID_STRATEGY_OPTIONS = [
  {
    value: "LOWEST_COST_WITHOUT_CAP",
    label: "Lowest cost",
    needsAmount: false,
    amountLabel: "",
    note: "Meta spends the whole budget as cheaply as it can. No ceiling on an individual result.",
  },
  {
    value: "COST_CAP",
    label: "Cost cap",
    needsAmount: true,
    amountLabel: "Average cost per result",
    note: "Meta keeps the average cost per result near this figure. Individual results may cost more.",
  },
  {
    value: "LOWEST_COST_WITH_BID_CAP",
    label: "Bid cap",
    needsAmount: true,
    amountLabel: "Maximum bid per result",
    note: "Meta never bids above this. The hardest ceiling, and the most likely to under-deliver.",
  },
];

/**
 * Placements inside a platform. Mirrors PLACEMENTS in
 * backend/config/meta-ads-rules.js — the backend refuses a position it does
 * not list, so the two must agree.
 *
 * Nothing chosen for a platform means all of its placements, which is Meta's
 * default and what every existing ad set does.
 */
export const PLACEMENT_OPTIONS: Record<string, { field: string; label: string; options: { value: string; label: string }[] }> = {
  facebook: {
    field: "facebook_positions",
    label: "Facebook",
    options: [
      { value: "feed", label: "Feed" },
      { value: "story", label: "Stories" },
      { value: "facebook_reels", label: "Reels" },
      { value: "video_feeds", label: "Video feeds" },
      { value: "marketplace", label: "Marketplace" },
      { value: "right_hand_column", label: "Right column (desktop)" },
      { value: "search", label: "Search results" },
    ],
  },
  instagram: {
    field: "instagram_positions",
    label: "Instagram",
    options: [
      { value: "stream", label: "Feed" },
      { value: "story", label: "Stories" },
      { value: "reels", label: "Reels" },
      { value: "explore", label: "Explore" },
      { value: "explore_home", label: "Explore home" },
      { value: "profile_feed", label: "Profile feed" },
      { value: "ig_search", label: "Search results" },
    ],
  },
  messenger: {
    field: "messenger_positions",
    label: "Messenger",
    options: [
      { value: "messenger_home", label: "Inbox" },
      { value: "story", label: "Stories" },
    ],
  },
};

/**
 * Every placement of every platform, which is what a new ad set starts with
 * ticked.
 *
 * Meta's own default is the opposite — send nothing and it picks for you,
 * which usually delivers better. Ticked by request, so the advertiser sees
 * the whole list and unticks what they do not want rather than having to
 * discover that an empty list meant "all of them". A fresh object each call:
 * two ad sets must not end up sharing one array.
 *
 * Worth knowing: Meta does not run every placement for every destination. A
 * WhatsApp-destination ad set may be refused over a placement it cannot use
 * (Marketplace, Search and the desktop right column are the usual ones), and
 * the fix is to untick it here.
 */
export const allPlacements = () => ({
  facebook_positions: PLACEMENT_OPTIONS.facebook.options.map((o) => o.value),
  instagram_positions: PLACEMENT_OPTIONS.instagram.options.map((o) => o.value),
  messenger_positions: PLACEMENT_OPTIONS.messenger.options.map((o) => o.value),
});

/**
 * Meta's `ad_format` values offered for a Meta-rendered preview. Mirrors
 * PREVIEW_FORMATS in backend/utils/meta-ad-preview.js — the backend refuses
 * a format it does not list.
 */
export const META_PREVIEW_FORMATS = [
  { value: "MOBILE_FEED_STANDARD", label: "Facebook feed (mobile)", platform: "facebook" },
  { value: "DESKTOP_FEED_STANDARD", label: "Facebook feed (desktop)", platform: "facebook" },
  { value: "FACEBOOK_STORY_MOBILE", label: "Facebook Stories", platform: "facebook" },
  { value: "FACEBOOK_REELS_MOBILE", label: "Facebook Reels", platform: "facebook" },
  { value: "INSTAGRAM_STANDARD", label: "Instagram feed", platform: "instagram" },
  { value: "INSTAGRAM_STORY", label: "Instagram Stories", platform: "instagram" },
  { value: "INSTAGRAM_REELS", label: "Instagram Reels", platform: "instagram" },
  { value: "MESSENGER_MOBILE_INBOX_MEDIA", label: "Messenger inbox", platform: "messenger" },
];

/**
 * Meta's custom-audience subtypes, in words. Mirrors nothing on the backend:
 * the backend passes Meta's value through and the label is a display matter.
 */
export const AUDIENCE_SUBTYPE_LABELS: Record<string, string> = {
  CUSTOM: "Customer list",
  WEBSITE: "Website visitors",
  APP: "App users",
  OFFLINE_CONVERSION: "Offline activity",
  ENGAGEMENT: "Engagement",
  VIDEO: "Video viewers",
  LOOKALIKE: "Lookalike",
  CLAIM: "Claim",
  PARTNER: "Partner",
  MANAGED: "Managed",
  DATA_SET: "Data set",
  BAG_OF_ACCOUNTS: "Accounts",
};

/** Lookalike sizes offered: share of a country's population. Mirrors AUDIENCES on the backend (0.01–0.2). */
export const LOOKALIKE_RATIO_OPTIONS = [
  { value: 0.01, label: "1% — closest match" },
  { value: 0.02, label: "2%" },
  { value: 0.03, label: "3%" },
  { value: 0.05, label: "5%" },
  { value: 0.1, label: "10% — widest reach" },
];

/** AI ad copy and image choices. Mirror COPY_TONES, IMAGE_STYLES and IMAGE_ASPECTS in backend/utils/meta-ad-ai.js. */
export const AI_COPY_TONES = [
  { value: "friendly", label: "tone_friendly" },
  { value: "professional", label: "tone_professional" },
  { value: "urgent", label: "tone_urgent" },
  { value: "playful", label: "tone_playful" },
  { value: "premium", label: "tone_premium" },
];

/**
 * Build with AI — the goals the client picks from, in plain words.
 *
 * Each one is pinned on the backend to the Meta objective, conversion
 * location, optimization goal and billing event it requires (see
 * backend/utils/meta-ai-campaign.js CAMPAIGN_GOALS). The client never sees
 * an enum, and the model is never allowed to choose one.
 */
export const AI_CAMPAIGN_GOALS = [
  { value: "whatsapp_chats", label: "Get WhatsApp chats", note: "People tap the ad and a WhatsApp chat with you opens." },
  { value: "lead_form", label: "Collect leads with a form", note: "People fill a short form without leaving Facebook or Instagram." },
  { value: "lead_whatsapp", label: "Collect leads over WhatsApp", note: "Lead campaign, but the answers come as a WhatsApp chat." },
  { value: "clicks", label: "Get more clicks", note: "Cheapest taps. Good when you want volume and will reply yourself." },
  { value: "sales", label: "Sell over WhatsApp", note: "Shown to people most likely to buy after a chat." },
  { value: "awareness", label: "Reach as many people as possible", note: "No destination. The ad is seen, it does not send anyone anywhere." },
];

/**
 * How a Build-with-AI plan reaches the wizard.
 *
 * The wizard is a page of its own, so the plan travels in sessionStorage
 * rather than in the URL: it is a whole campaign, far past what a query
 * string holds, and it is the client's own draft — it belongs in their tab,
 * not in a link they might paste. Written by AiCampaignDialog, read once and
 * cleared by AdCampaignWizard.
 */
export const AI_PLAN_STORAGE_KEY = "wapzio.fb_ai_campaign_plan";

export const AI_RUN_FOR = [
  { value: "ongoing", label: "No end date" },
  { value: "7", label: "7 days" },
  { value: "14", label: "14 days" },
  { value: "30", label: "30 days" },
];

export const AI_IMAGE_STYLES = [
  { value: "photo", label: "style_photo" },
  { value: "illustration", label: "style_illustration" },
  { value: "minimal", label: "style_minimal" },
  { value: "bold", label: "style_bold" },
];

export const AI_IMAGE_ASPECTS = [
  { value: "square", label: "aspect_square" },
  { value: "portrait", label: "aspect_portrait" },
  { value: "story", label: "aspect_story" },
  { value: "landscape", label: "aspect_landscape" },
];

/** Human labels for the flexible_spec keys Meta returns as `type`. */
export const DETAILED_TARGETING_TYPE_LABELS: Record<string, string> = {
  behaviors: "Behaviour",
  life_events: "Life event",
  industries: "Industry",
  income: "Income",
  family_statuses: "Family status",
  education_statuses: "Education",
  relationship_statuses: "Relationship",
  work_employers: "Employer",
  work_positions: "Job title",
  education_schools: "School",
  education_majors: "Field of study",
  user_device: "Device",
  user_os: "Operating system",
  home_type: "Home type",
  home_ownership: "Home ownership",
  household_composition: "Household",
  generation: "Generation",
  politics: "Politics",
};

/**
 * Meta's bounds for the radius around a city, for included and excluded
 * cities alike: 17–80 km (10–50 miles). Mirrors TARGETING_LIMITS on the
 * backend. Under the floor Meta refuses the ad set with "The geographical
 * radius you selected isn't within the specified bounds" — which is what
 * every excluded city used to get, at 10 km. The default is the floor, the
 * closest Meta gets to "the city itself".
 */
export const CITY_RADIUS_KM = { min: 17, max: 80, default: 17 };

// Meta's own device_platforms values. Leaving both on is Meta's default and
// almost always right for a Click-to-WhatsApp ad.
export const DEVICE_PLATFORMS = [
  { value: "mobile", label: "device_mobile" },
  { value: "desktop", label: "device_desktop" },
];

export const CREATIVE_TYPES = [
  { value: "IMAGE", label: "creative_type_image" },
  { value: "VIDEO", label: "creative_type_video" },
  { value: "CAROUSEL", label: "creative_type_carousel" },
];

export const WELCOME_TYPES = [
  { value: "prefilled", label: "welcome_type_prefilled" },
  { value: "faq", label: "welcome_type_faq" },
];

/**
 * The fields the wizard's ad takes from a saved Creative Library item.
 * Mirrors creativeToAdFields in backend/utils/meta-ads-creatives.js. The
 * ad's own name and welcome message are not touched: a creative is the
 * ad's face, not its settings.
 */
export const creativeToAdFields = (creative: {
  _id?: string;
  creative_type?: string;
  ad_creative?: {
    title?: string | null;
    body?: string | null;
    description?: string | null;
    image_url?: string | null;
    video_url?: string | null;
    carousel_cards?: Record<string, unknown>[] | null;
  } | null;
}) => {
  const c = creative.ad_creative || {};
  const type = ["IMAGE", "VIDEO", "CAROUSEL"].includes(creative.creative_type || "") ? (creative.creative_type as "IMAGE" | "VIDEO" | "CAROUSEL") : "IMAGE";
  return {
    creative_type: type,
    ad_creative: {
      title: c.title || "",
      body: c.body || "",
      description: c.description || "",
      image_url: c.image_url || "",
      video_url: c.video_url || "",
      carousel_cards: Array.isArray(c.carousel_cards) ? c.carousel_cards.map((card) => ({ ...card })) : [],
    },
    local_file: null as File | null,
    library_creative_id: creative._id ? String(creative._id) : null,
  };
};
