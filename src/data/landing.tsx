import { BillingTab, MenuItem } from "../types/landingPage";

export const defaultMenuItems: MenuItem[] = [
    {
      title: "Home",
      link_type: "Link",
      path: "/",
      status: true,
    },
    {
      title: "Channels",
      link_type: "Sub",
      status: true,
      children: [
        { title: "WhatsApp", link_type: "Link", path: "/channel/whatsapp", status: true, icon: "Phone" },
        { title: "Instagram", link_type: "Link", path: "/channel/instagram", status: true, icon: "Instagram" },
        { title: "Telegram", link_type: "Link", path: "/channel/telegram", status: true, icon: "Send" },
        { title: "Facebook", link_type: "Link", path: "/channel/facebook", status: true, icon: "Facebook" },
      ],
    },
    {
      title: "Features",
      link_type: "Sub",
      mega_menu: true,
      mega_menu_type: "Link With Image",
      status: true,
      children: [
        // WhatsApp & Messaging Core
        { title: "Bulk Broadcast", link_type: "Link", path: "/product/broadcast_bulk_messages", description: "Send broadcast campaigns to thousands instantly", status: true, icon: "Send" },
        { title: "Shared Team Inbox", link_type: "Link", path: "/product/shared_team_inbox", description: "Centralized multi-agent chat inbox", status: true, icon: "Inbox" },
        { title: "WhatsApp CRM", link_type: "Link", path: "/whatsapp-crm", description: "Visual Kanban pipelines & lead management", status: true, icon: "Users" },
        { title: "WhatsApp Catalog", link_type: "Link", path: "/product/catalog", description: "Showcase products & collections in chat", status: true, icon: "ShoppingBag" },
        { title: "Click-to-WhatsApp Ads", link_type: "Link", path: "/product/ctwa", description: "Drive direct ad traffic to conversations", status: true, icon: "Sparkles" },
        { title: "WhatsApp Forms", link_type: "Link", path: "/product/whatsapp_forms", description: "Capture structured data with native forms", status: true, icon: "FileText" },
        
        // Automation & E-Commerce
        { title: "WhatsApp Automation", link_type: "Link", path: "/whatsapp-automation", description: "Visual flows, drip sequences & webhooks", status: true, icon: "Zap" },
        { title: "Instagram Automation", link_type: "Link", path: "/instagram-automation", description: "Auto-reply to DMs, story tags & Reel comments", status: true, icon: "Instagram" },
        { title: "Abandoned Cart Recovery", link_type: "Link", path: "/abandoned-cart-recovery", description: "Recover abandoned store checkouts automatically", status: true, icon: "ShoppingCart" },
        { title: "Appointment Booking", link_type: "Link", path: "/product/appointment_booking", description: "Self-serve calendar booking in chat", status: true, icon: "Calendar" },
        
        // AI Agents & Compliance
        { title: "AI Voice Calling", link_type: "Link", path: "/ai-call-agent", description: "Human-like AI phone agents for inbound/outbound calls", status: true, icon: "PhoneCall" },
        { title: "AI WhatsApp Agent", link_type: "Link", path: "/ai-whatsapp-agent", description: "RAG-powered AI chatbot trained on your docs", status: true, icon: "Brain" },
        { title: "MCP AI Agent", link_type: "Link", path: "/mcp-ai-agent", description: "Model Context Protocol tool execution runtime", status: true, icon: "Cpu" },
        { title: "DPDP Consent Manager", link_type: "Link", path: "/dpdp-consent", description: "100% compliant data consent & audit ledger", status: true, icon: "ShieldCheck" },
      ],
    },
    {
      title: "Pricing",
      link_type: "Link",
      path: "/#pricing",
      status: true,
    },
  ];

  export const DEFAULT_BILLING_TABS: { id: BillingTab; label: string; badge?: string }[] = [
  { id: "monthly", label: "Monthly" },
  { id: "yearly", label: "Yearly", badge: "SAVE" },
  { id: "lifetime", label: "One Time" },
];

export const PRICE_SUFFIX: Record<string, string> = {
  "free trial": "",
  "free Trial": "",
  monthly: "/mo",
  yearly: "/yr",
  lifetime: "",
};