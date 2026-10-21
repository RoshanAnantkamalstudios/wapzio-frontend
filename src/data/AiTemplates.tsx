/**
 * An AI rewrite of a rejected template, carried from the rejection dialog into
 * the template editor. sessionStorage rather than a query string: it is a whole
 * template body, and it should die with the tab rather than resurface over a
 * half-edited template days later.
 */
export const TEMPLATE_AI_FIX_STORAGE_KEY = "wapzio.template_ai_fix";

/**
 * A template drafted elsewhere — today by Build with AI on a campaign, when no
 * approved template fitted the brief — carried into the template builder in
 * create mode. Same one-shot sessionStorage handover as the fix above: without
 * it the client was dropped on the template list and had to retype the body.
 */
export const TEMPLATE_AI_DRAFT_STORAGE_KEY = "wapzio.template_ai_draft";

export const LANGUAGES = [
  { value: "en_US", label: "English (US)" },
  { value: "en_GB", label: "English (UK)" },
  { value: "es_ES", label: "Spanish" },
  { value: "pt_BR", label: "Portuguese (Brazil)" },
  { value: "pt_PT", label: "Portuguese (Portugal)" },
  { value: "hi_IN", label: "Hindi" },
  { value: "other", label: "Other" },
];

export const INDUSTRIES = [
  { value: "Real Estate", label: "Real Estate" },
  { value: "E-commerce", label: "E-commerce" },
  { value: "Healthcare", label: "Healthcare" },
  { value: "Education", label: "Education" },
  { value: "Finance", label: "Finance" },
  { value: "Travel & Tourism", label: "Travel & Tourism" },
  { value: "Food & Beverage", label: "Food & Beverage" },
  { value: "Technology", label: "Technology" },
  { value: "other", label: "Other" },
];

export const OCCASIONS = [
  { value: "Eid al-Adha (Jun/Jul)", label: "Eid al-Adha (Jun/Jul)" },
  { value: "Diwali", label: "Diwali" },
  { value: "Christmas", label: "Christmas" },
  { value: "New Year", label: "New Year" },
  { value: "Black Friday", label: "Black Friday" },
  { value: "Product Launch", label: "Product Launch" },
  { value: "Anniversary Sales", label: "Anniversary Sales" },
  { value: "None", label: "None" },
  { value: "other", label: "Other" },
];

export const PURPOSES = [
  { value: "Lead Generation", label: "Lead Generation" },
  { value: "Appointment Booking", label: "Appointment Booking" },
  { value: "Sales Inquiry", label: "Sales Inquiry" },
  { value: "Customer Support", label: "Customer Support" },
  { value: "Promotion / Offer", label: "Promotion / Offer" },
  { value: "Order Confirmation", label: "Order Confirmation" },
  { value: "other", label: "Other" },
];

export const ACTIONS = [
  { value: "Store Visit", label: "Store Visit" },
  { value: "Visit Website", label: "Visit Website" },
  { value: "Call Us", label: "Call Us" },
  { value: "Book an Appointment", label: "Book an Appointment" },
  { value: "Click Link", label: "Click Link" },
  { value: "other", label: "Other" },
];

export const TONES = [
  { value: "Friendly & Casual", label: "Friendly & Casual" },
  { value: "Professional & Polished", label: "Professional & Polished" },
  { value: "Exciting & Energetic", label: "Exciting & Energetic" },
  { value: "Exclusive & VIP", label: "Exclusive & VIP" },
  { value: "Urgent & Limited-time", label: "Urgent & Limited-time" },
  { value: "Informative & Educational", label: "Informative & Educational" },
  { value: "Grateful & Appreciative", label: "Grateful & Appreciative" },
  { value: "Inspiring & Motivational", label: "Inspiring & Motivational" },
  { value: "Fun & Playful", label: "Fun & Playful" },
  { value: "Sophisticated & Elegant", label: "Sophisticated & Elegant" },
  { value: "other", label: "Other" },
];
