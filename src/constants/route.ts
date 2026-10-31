export const ROUTES = {
  // The landing page is the site root; "/landing" 308-redirects here.
  Landing: "/",
  About: "/about",
  Services: "/services",
  Terms: "/terms-and-conditions",
  Privacy: "/privacy-policy",
  Refund: "/refund-policy",
  Cookies: "/cookie-policy",
  DeleteAccount: "/delete-account",
  Workspace: "/workspace",
  Dashboard: "/dashboard",
  Login: "/auth/login",
  SignUp: "/auth/register",
  ForgotPassword: "/auth/forgot_password",
  OTPVerification: "/auth/verify_otp",
  OTPVerificationSignUp: "/auth/verify_signup",
  BusinessRegistration: "/auth/business_registration",
  ResetPassword: "/auth/reset_password",
  WAChat: "/wa_chat",
  MessageLogs: "/message_logs",
  ChatTheme: "/chat_appearance",
  WABAConnection: "/integrate_waba",
  TelegramConnect: "/telegram_connect",
  FacebookConnect: "/facebook_connect",
  InstagramConnect: "/instagram_connect",
  TwitterConnect: "/twitter_connect",
  TelegramCampaigns: "/telegram_campaigns",
  TelegramCampaignsAdd: "/telegram_campaigns/add",
  FacebookCampaigns: "/facebook_campaigns",
  FacebookCampaignsAdd: "/facebook_campaigns/add",
  InstagramCampaigns: "/instagram_campaigns",
  InstagramCampaignsAdd: "/instagram_campaigns/add",
  FacebookPostsAutomation: "/facebook_posts_automation",
  FacebookStoriesAutomation: "/facebook_stories_automation",
  FacebookReelsAutomation: "/facebook_reels_automation",
  InstagramPostsAutomation: "/instagram_posts_automation",
  InstagramStoriesAutomation: "/instagram_stories_automation",
  InstagramReelsAutomation: "/instagram_reels_automation",
  InstagramPublishCenter: "/instagram_publish_center",
  FacebookPublishCenter: "/facebook_publish_center",
  WABAPhoneNumbers: "/waba_phone_numbers",
  MessageTemplates: "/message_templates",
  TemplatesLibrary: "/templates_library",
  Tools: "/toolset",
  ToolsLinkGenerator: "/toolset/link_generator",
  ToolsLinks: "/toolset/links",
  ToolsLinksConfig: "/toolset/links/config",
  ToolsWidget: "/toolset/widget",
  ToolsWidgets: "/toolset/widgets",
  CompetitorAnalysis: "/competitor_analysis",
  ToolsWidgetsConfig: "/toolset/widgets/config",
  FreeToolsWidget: "/free-tools/whatsapp-button",
  FreeToolsLinkGenerator: "/free-tools/whatsapp-link-generator",
  FreeToolsPricingCalculator: "/free-tools/whatsapp-pricing-calculator",
  PublicGuides: "/guides",
  BakersCakeShops: "/bakers-cake-shops",
  CarGaragesMechanics: "/car-garages-mechanics",
  DoctorsHealthClinics: "/doctors-health-clinics",
  GymFitnessCentres: "/gym-fitness-centres",
  HandymanServices: "/handyman-services",
  PestControlBusinesses: "/pest-control-businesses",
  RestaurantBars: "/restaurant-bars",
  SalonOwners: "/salon-owners",
  ToursAndTravels: "/tours-and-travels",
  YogaWellness: "/yoga-wellness",
  Partners: "/partners",
  PartnerLogin: "https://partners.wapzio.com/login",
  Tags: "/badges",
  Media: "/media_library",
  Teams: "/organization_teams",
  TeamsCreate: "/organization_teams/create",
  Agents: "/agents",
  AgentsCreate: "/agents/create",
  AgentsTask: "/agents/task",
  BotFlow: "/automation_builder",
  BuilderBotFlow: "/automation_builder/builder",
  DefaultAction: "/predefined_action",
  DefaultActionWorkingHours: "/predefined_action/working_hours",
  ReplyMaterials: "/response_resources",
  KeywordAction: "/keyword_trigger",
  KeywordActionCreate: "/keyword_trigger/create",
  AICall: "/ai_call_assistant",
  AICallAgents: "/ai_call_assistant/agents",
  AICallAgentsCreate: "/ai_call_assistant/agents/create",
  AICallAgentsEdit: "/ai_call_assistant/agents/edit",
  AICallLogs: "/ai_call_assistant/logs",
  WhatsappForm: "/whatsapp_form",
  WhatsappFormCreate: "/whatsapp_form/create",
  BillingPlans: "/billing_plans",
  BillingHistory: "/billing_history",
  MessageCampaigns: "/broadcast_campaigns",
  WhatsappGroups: "/whatsapp_groups",
  MessageCampaignsAdd: "/broadcast_campaigns/add",
  // Catalogue — the WhatsApp storefront. Everything a merchant needs for the
  // native catalogue lives under /catalogue; the old /product_catalogs and
  // /order_management paths redirect here so saved links keep working.
  Orders: "/catalogue/orders",
  OrdersAutoMessage: "/catalogue/orders/auto_message",
  Catalogues: "/catalogue/products",
  CataloguesManage: "/catalogue/products",
  CataloguesManageAdd: "/catalogue/products/add",
  CataloguesManageEdit: "/catalogue/products/edit",
  CatalogueCollections: "/catalogue/collections",
  CatalogueBots: "/catalogue/bots",
  CatalogueTemplates: "/catalogue/templates",
  CatalogueSettings: "/catalogue/settings",
  Webhooks: "/event_notifications",
  WebhooksMapTemplate: "/event_notifications/map_template",
  WebhooksLogs: "/event_notifications/logs",
  ContactDirectory: "/contact_directory",
  Segments: "/segments",
  Columns: "/data_fields",
  ImportJobs: "/contact_import_logs",
  AIConfig: "/ai_settings",
  // The languages customers are written to, not the language the panel is
  // rendered in — those are different settings with different scopes.
  ContentLanguages: "/content_languages",
  IntegrationTools: "/integration_tools",
  // One-click connectors (Google Sheets, HubSpot, Zoho CRM…). Distinct from
  // Integration Tools above, which is the developer console (API keys, docs).
  // Not "/integrations": next.config.ts permanently redirects that old
  // marketing URL to the landing page, and browsers cache 308s.
  Integrations: "/integrations_hub",
  PrivacyCentre: "/privacy_centre",
  // Public compliance surface — reachable without a session by design. The people
  // who need these pages (message recipients, data principals, regulators) have no
  // account, and publishing the Grievance Officer is a condition of the s.79 safe
  // harbour under Rule 3(2), IT Rules 2021.
  GrievanceRedressal: "/grievance-redressal",
  DataRequest: "/data-request",
  SubProcessors: "/sub-processors",
  WorkspaceVariables: "/workspace_variables",
  Tasks: "/tasks",
  TasksEdit: "/tasks/edit",
  GoogleAccount: "/google_account",
  PaymentGateway: "/payment_gateway",
  PaymentTransactions: "/payment_transactions",
  AppointmentBooking: "/whatsapp_appointment",
  QuickReplies: "/quick_replies",
  FacebookAccount: "/click_whatsapp_ads",
  MetaAdsOverview: "/meta_ads_overview",
  MetaAdsLeads: "/meta_ads_leads",
  MetaAdsCreatives: "/meta_ads_creatives",
  InstagramAccount: "/instagram_account",
  PipelineBoard: "/pipeline_board",
  Guide: "/user_guide",
  FacebookLead: "/lead_generation_forms",
  FacebookLeadMapping: "/lead_generation_forms/:id/mapping",
  FacebookLeadSubmissions: "/lead_generation_forms/:id/leads",
  ShopifyConnect: "/shopify_connect",
  ShopifyProducts: "/shopify_products",
  // Ecommerce — the tenant's OWN online store (Shopify / WooCommerce / custom)
  // and the abandoned-cart recovery built on it. Distinct from /catalogue, which
  // is the WhatsApp-native storefront. Shopify Connect/Products above keep their
  // old paths and simply move into this sidebar section.
  EcommerceStores: "/ecommerce/stores",
  EcommerceCarts: "/ecommerce/carts",
  EcommerceRecovery: "/ecommerce/recovery",
  EcommerceReports: "/ecommerce/reports",
  EcommerceOrderMessages: "/ecommerce/order_messages",
  HelpCenter: "/help_center",
  SocialMediaConnect: "/social_media/connect",
  SocialMediaPublish: "/social_media/publish",
  SocialMediaActivity: "/social_media/activity",
};


// Public marketing routes that render their own <title>/<meta description> via
// Next's Metadata API. DynamicSettingsProvider rewrites document.title and the
// description meta after mount for white-label branding, which would silently
// clobber that server-rendered metadata on every page load — so it skips these
// paths. Any new route that exports generateMetadata belongs in this list.
const SSR_METADATA_PREFIXES = [
  "/product",
  "/channel",
  "/free-tools",
  "/guides",
  "/help_center",
  "/page",
];

const SSR_METADATA_EXACT = [
  "/",
  "/landing",
  "/about",
  ROUTES.Partners,
  ROUTES.Terms,
  ROUTES.Privacy,
  ROUTES.Refund,
  ROUTES.Cookies,
];

export const ownsItsMetadata = (pathname: string): boolean =>
  SSR_METADATA_EXACT.includes(pathname) ||
  SSR_METADATA_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export const PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL;

export const ImagePath: string = "/assets/images";
export const ImageBaseUrl = process.env.NEXT_PUBLIC_STORAGE_URL;
