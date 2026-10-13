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