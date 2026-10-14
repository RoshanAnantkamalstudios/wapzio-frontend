export const OBJECTIVES = [
  { value: "OUTCOME_AWARENESS", label: "Awareness" },
  { value: "OUTCOME_TRAFFIC", label: "Traffic" },
  { value: "MESSAGING", label: "Messaging" },
  { value: "OUTCOME_ENGAGEMENT", label: "Engagement" },
  { value: "OUTCOME_LEADS", label: "Leads" },
  { value: "OUTCOME_SALES", label: "Sales" },
];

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