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