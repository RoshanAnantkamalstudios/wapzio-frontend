import { LucideIcon } from "lucide-react";
import { ReactNode } from "react";
import { CampaignFormValues } from "./components";

export type CampaignCard = {
  header: { type: string; link: string; localFile?: File };
  body: string;
  /** Values for {{1}}, {{2}}… in the approved card body, in order. */
  body_params?: string[];
  buttons: { type: string; text: string; url_value?: string; payload?: string }[];
};

export type TemplateCarouselCard = {
  components: {
    type: string;
    format?: string;
    text?: string;
    buttons?: { type: string; text: string; url?: string; example?: string[] }[];
    example?: { header_handle?: string[]; body_text?: string[][] };
    /** Card media stored by Wapzio when the template was built. */
    media_url?: string;
  }[];
};

export type CarouselProduct = { product_retailer_id: string; catalog_id: string };

export interface CampaignStatsProps {
  totalCampaigns: number;
  totalSent: number;
  delivered: number;
  read: number;
}

export interface DetailRowProps {
  label: string;
  value: React.ReactNode;
}

export interface RecipientTypeCardProps {
  type: string;
  label: string;
  description: string;
  isSelected: boolean;
  onSelect: () => void;
}

export interface RecipientOption {
  label: string;
  value: string;
}

export interface RecipientSelectionFieldProps {
  options: RecipientOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
  placeholder?: string;
}

export interface DetailRowProps {
  label: string;
  value: React.ReactNode;
  icon: LucideIcon;
}

export interface AllContactsAlertProps {
  count: number;
  totalCount?: number;
  avoidUnsubscribers?: boolean;
}

export interface Option {
  label: string;
  value: string;
}

export interface RecipientSelectionFieldData {
  label: string;
  placeholder: string;
  options: Option[];
  selectedValues?: string[];
  onChange: (values: string[]) => void;
}

export interface RecipientTypeCardData {
  id: string;
  title: string;
  description: string;
  icon: ReactNode;
  isSelected: boolean;
  onClick: () => void;
}

export interface CampaignStatsData {
  stats: {
    totalCampaignsCreated: number;
    totalSent: number;
    messagesDelivered: number;
    messagesRead: number;
  };
  isLoading: boolean;
}

export interface StatBoxProps {
  label: string;
  count: number;
  color: "blue" | "emerald" | "purple" | "red" | "orange";
}

export interface CampaignWizardProps {
  platform?: "whatsapp" | "telegram" | "facebook" | "instagram";
}

export interface CampaignsPageProps {
  platform?: "whatsapp" | "telegram" | "facebook" | "instagram";
}

export interface ContactsResponse {
  success: boolean;
  data?: {
    contacts: import("./components").Contact[];
  };
}

export interface TagsResponse {
  success: boolean;
  data?: {
    tags: import("./components").Tag[];
  };
}

export interface SegmentsResponse {
  success: boolean;
  data?: {
    segments: import("./segment").Segment[];
  };
}

export interface CardItemProps {
  title: string;
  description: string;
  icon: ReactNode;
  isActive: boolean;
  onClick: () => void;
}
/**
 * Build with AI for a broadcast. The brief the client fills in, and the plan
 * that comes back — a plan only: nothing is created or sent by it.
 */
export interface CampaignAiBrief {
  product: string;
  offer?: string;
  goal?: string;
  audience?: string;
  tone?: string;
  /** The human label, for the prompt. */
  send_when?: string;
  /**
   * The raw choice, enforced in code on the backend. "after_review" means the
   * client sends it themselves, and no schedule is set whatever the AI suggests.
   */
  send_when_key?: string;
  notes?: string;
}

/** One blank in the template, and what it is filled with. */
export interface CampaignAiPlanVariable {
  key: string;
  /** The raw mapping: a {{token}} or a literal. */
  value: string;
  /** Plain English for the client — "Each contact's name", or the literal. */
  label: string;
  /** True when it changes per contact, false when everyone gets the same text. */
  per_contact: boolean;
}

export interface CampaignAiPlanSummary {
  template_name: string;
  template_category: string;
  template_language: string;
  template_body: string;
  audience_count: number;
  /** The tags or segments by name, not a count. */
  audience_label: string;
  audience_kind: string;
  /** Local "YYYY-MM-DDTHH:mm", or "" when the client sends it themselves. */
  schedule_at: string;
  variables: CampaignAiPlanVariable[];
}

/** The template to create when nothing approved fits the brief. */
export interface CampaignAiTemplateBrief {
  purpose: string;
  /** Meta-legal name: lowercase, digits and underscores. */
  suggested_name: string;
  category: string;
  suggested_body: string;
  /** One row per variable in the body — Meta rejects a variable with no example. */
  variables_example: { key: string; example: string }[];
}

export interface CampaignAiPlan {
  /** True when no approved template fits, so no plan could be built. */
  needs_template: boolean;
  template_brief?: CampaignAiTemplateBrief;
  /** The wizard's own form shape, minus the compliance affirmations. */
  form?: Partial<CampaignFormValues>;
  summary?: CampaignAiPlanSummary;
  why?: string;
  warnings: string[];
}

export interface CampaignAiPlanResponse {
  success: boolean;
  data: CampaignAiPlan;
}
