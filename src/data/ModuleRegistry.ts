import { ROUTES } from "@/src/constants";

/**
 * Client-side mirror of backend/config/modules.js.
 *
 * The KEYS are the contract between the two files — the backend decides whether
 * a module is granted, this file decides which screens that module covers. Add a
 * module to both or to neither.
 *
 * A plan that is not module-scoped (every plan that existed before custom plans)
 * ignores all of this: `isModuleAllowed` answers true and the sidebar behaves
 * exactly as it did before.
 */

export type ModuleKey =
  | "dashboard"
  | "whatsapp_setup"
  | "guide"
  | "privacy_centre"
  | "wa_chat"
  | "campaigns"
  | "whatsapp_groups"
  | "templates"
  | "quick_replies"
  | "media_library"
  | "contacts"
  | "custom_fields"
  | "segments"
  | "tags"
  | "workspace_variables"
  | "automation_builder"
  | "keyword_actions"
  | "reply_materials"
  | "ai_calling"
  | "form_builder"
  | "appointments"
  | "pipeline"
  | "catalogue"
  | "ecommerce"
  | "facebook"
  | "instagram"
  | "telegram"
  | "social_media"
  | "event_notifications"
  | "integration_api"
  | "google_workspace"
  | "tools"
  | "teams"
  | "agents"
  | "billing"
  | "payment_gateway"
  | "ai_setup";

export interface ModuleDefinition {
  key: ModuleKey;
  /** Sidebar paths this module owns. Matched by prefix. */
  paths: string[];
  /** Sidebar sections this module owns outright (channels). */
  sections?: string[];
  /** Always granted, even on a module-scoped plan. */
  locked?: boolean;
}

/*
 * A few screens exist on one branch and not another while a feature is still
 * rolling out (Competitor Analysis is on main, not yet on dev). Reading those
 * through a loose lookup and dropping the blanks keeps this file compiling on
 * both, instead of forcing a route constant to be back-ported just to satisfy
 * a module definition.
 */
const OPTIONAL_ROUTES = ROUTES as unknown as Record<string, string | undefined>;

const paths = (...values: Array<string | undefined>): string[] => values.filter(Boolean) as string[];

export const MODULE_DEFINITIONS: ModuleDefinition[] = [
  { key: "dashboard", locked: true, paths: [ROUTES.Dashboard] },
  { key: "whatsapp_setup", locked: true, paths: [ROUTES.WABAConnection, ROUTES.WABAPhoneNumbers] },
  { key: "guide", locked: true, paths: [ROUTES.Guide] },
  { key: "privacy_centre", locked: true, paths: [ROUTES.PrivacyCentre] },

  { key: "wa_chat", paths: [ROUTES.WAChat, ROUTES.MessageLogs, ROUTES.ChatTheme] },
  { key: "campaigns", paths: [ROUTES.MessageCampaigns] },
  { key: "whatsapp_groups", paths: [ROUTES.WhatsappGroups] },
  { key: "templates", paths: [ROUTES.MessageTemplates] },
  { key: "quick_replies", paths: [ROUTES.QuickReplies] },
  { key: "media_library", paths: [ROUTES.Media] },

  { key: "contacts", paths: [ROUTES.ContactDirectory, ROUTES.ImportJobs] },
  { key: "custom_fields", paths: [ROUTES.Columns] },
  { key: "segments", paths: [ROUTES.Segments] },
  { key: "tags", paths: [ROUTES.Tags] },

  { key: "workspace_variables", paths: [ROUTES.WorkspaceVariables] },
  { key: "automation_builder", paths: [ROUTES.BotFlow] },
  { key: "keyword_actions", paths: [ROUTES.DefaultAction, ROUTES.KeywordAction] },
  { key: "reply_materials", paths: [ROUTES.ReplyMaterials] },
  { key: "ai_calling", paths: [ROUTES.AICall] },
  { key: "form_builder", paths: [ROUTES.WhatsappForm] },

  { key: "appointments", paths: [ROUTES.AppointmentBooking] },
  { key: "pipeline", paths: [ROUTES.PipelineBoard] },

  {
    key: "catalogue",
    paths: [
      ROUTES.Orders,
      ROUTES.Catalogues,
      ROUTES.CatalogueCollections,
      ROUTES.CatalogueBots,
      ROUTES.CatalogueTemplates,
      ROUTES.CatalogueSettings,
    ],
  },
  {
    key: "ecommerce",
    paths: [
      ROUTES.EcommerceStores,
      ROUTES.EcommerceCarts,
      ROUTES.EcommerceRecovery,
      ROUTES.EcommerceReports,
      ROUTES.EcommerceOrderMessages,
      ROUTES.ShopifyConnect,
      ROUTES.ShopifyProducts,
    ],
  },

  // Channels own a whole sidebar section; their per-screen paths are not listed
  // because the section already names every one of them.
  // Meta Ads is a second section of the same channel, so it is listed here
  // rather than given its own module — one Facebook entitlement still covers
  // Click To WhatsApp Ads and Lead Generation Forms.
  { key: "facebook", paths: [], sections: ["facebook_sidebar_title", "meta_ads_sidebar_title"] },
  { key: "instagram", paths: [], sections: ["instagram_sidebar_title"] },
  { key: "telegram", paths: [], sections: ["telegram_sidebar_title"] },
  // Matched by section AND by path: the section covers the sidebar group, the
  // paths cover deep links and any item rendered outside it.
  {
    key: "social_media",
    sections: ["social_media_sidebar_title"],
    paths: [ROUTES.SocialMediaConnect, ROUTES.SocialMediaPublish, ROUTES.SocialMediaActivity],
  },

  { key: "event_notifications", paths: [ROUTES.Webhooks] },
  { key: "integration_api", paths: [ROUTES.IntegrationTools, ROUTES.Integrations] },
  { key: "google_workspace", paths: [ROUTES.GoogleAccount] },
  { key: "tools", paths: paths(ROUTES.Tools, OPTIONAL_ROUTES.CompetitorAnalysis) },

  { key: "teams", paths: [ROUTES.Teams] },
  { key: "agents", paths: [ROUTES.Agents, ROUTES.Tasks] },

  { key: "billing", paths: [ROUTES.BillingPlans, ROUTES.PaymentTransactions] },
  { key: "payment_gateway", paths: [ROUTES.PaymentGateway] },
  { key: "ai_setup", paths: [ROUTES.AIConfig] },
];

export const LOCKED_MODULE_KEYS: ModuleKey[] = MODULE_DEFINITIONS.filter((m) => m.locked).map((m) => m.key);

/**
 * Which module owns a sidebar entry.
 * Longest path wins, so /catalogue/orders is not claimed by a shorter prefix.
 */
export const moduleForSidebarItem = (path?: string, section?: string): ModuleKey | null => {
  if (section) {
    const bySection = MODULE_DEFINITIONS.find((m) => m.sections?.includes(section));
    if (bySection) return bySection.key;
  }
  if (!path) return null;

  let best: { key: ModuleKey; length: number } | null = null;
  for (const mod of MODULE_DEFINITIONS) {
    for (const modPath of mod.paths) {
      if (!modPath) continue;
      if (path === modPath || path.startsWith(`${modPath}/`)) {
        if (!best || modPath.length > best.length) best = { key: mod.key, length: modPath.length };
      }
    }
  }
  return best?.key ?? null;
};
