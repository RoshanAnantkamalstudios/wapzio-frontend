import Link from "next/link";
import React from "react";

/**
 * Contextual internal links between the product and channel pages.
 *
 * Before this, the only paths between these pages ran through the header mega
 * menu and the footer — the same block of links on every page, which search
 * engines discount heavily as boilerplate. A link inside body copy, with anchor
 * text describing the page it points at, is the one that carries relevance.
 *
 * No hooks and no "use client", so this renders into the server HTML rather than
 * arriving with hydration.
 *
 * Each entry is a hand-written sentence with the links sitting where they
 * naturally fall, rather than a shared template with a list of links bolted on
 * the end — that version read like a link dump, which is what it would have been.
 * Every pairing states the real reason the two features get used together, and
 * anchor text names the destination ("shared team inbox", never "learn more").
 */

type RelatedLink = { label: string; href: string };

/** A sentence is plain strings interleaved with the links it contains. */
type Part = string | RelatedLink;

const P = {
  aiCalling: { label: "AI voice call agents", href: "/product/ai_calling" },
  aiSupport: { label: "AI support agent", href: "/product/ai_support_agent" },
  aiWhatsappAgent: { label: "AI WhatsApp agent", href: "/ai-whatsapp-agent" },
  booking: { label: "WhatsApp appointment booking", href: "/product/appointment_booking" },
  automation: { label: "WhatsApp chatbot builder", href: "/product/automation_builder" },
  whatsappAutomation: { label: "WhatsApp automation", href: "/whatsapp-automation" },
  whatsappCrm: { label: "WhatsApp CRM", href: "/whatsapp-crm" },
  broadcast: { label: "WhatsApp broadcast software", href: "/product/broadcast_bulk_messages" },
  catalog: { label: "WhatsApp catalog", href: "/product/catalog" },
  ctwa: { label: "Click to WhatsApp ads", href: "/product/ctwa" },
  inbox: { label: "WhatsApp shared team inbox", href: "/product/shared_team_inbox" },
  forms: { label: "WhatsApp Forms", href: "/product/whatsapp_forms" },
  whatsapp: { label: "WhatsApp Business API", href: "/channel/whatsapp" },
  instagram: { label: "Instagram automation", href: "/channel/instagram" },
  facebook: { label: "Facebook Messenger automation", href: "/channel/facebook" },
  telegram: { label: "Telegram automation", href: "/channel/telegram" },
} as const;

export const RELATED_PAGES: Record<string, Part[]> = {
  whatsapp_automation: [
    "Connect visual conversational workflows from the ",
    P.automation,
    " with your ",
    P.whatsappCrm,
    " to track customer deals. For complex inquiries, route chats between an ",
    P.aiWhatsappAgent,
    " and your ",
    P.inbox,
    ", or capture verified contact data with native ",
    P.forms,
    " before launching a targeted ",
    P.broadcast,
    ".",
  ],
  ai_whatsapp_agent: [
    "Deploy conversational intelligence on the official ",
    P.whatsapp,
    ". Unresolved questions escalate with full context to the ",
    P.inbox,
    " and sync contact qualification tags straight into your ",
    P.whatsappCrm,
    ", while repetitive triggers execute through ",
    P.whatsappAutomation,
    ".",
  ],
  whatsapp_crm: [
    "Built on the official ",
    P.whatsapp,
    ", this CRM centralizes multi-agent chat management inside a ",
    P.inbox,
    ". Automate lead assignment and follow-up stages with ",
    P.whatsappAutomation,
    ", or let an ",
    P.aiWhatsappAgent,
    " qualify prospects before sales reps take over.",
  ],
  automation_builder: [
    "Power full-funnel ",
    P.whatsappAutomation,
    " using visual drag-and-drop branching. Collect structured lead data with native ",
    P.forms,
    ", dispatch targeted campaigns with ",
    P.broadcast,
    ", or hand off open-ended customer questions to an ",
    P.aiWhatsappAgent,
    ".",
  ],
  whatsapp_forms: [
    "In-chat form responses instantly trigger next steps in your ",
    P.whatsappAutomation,
    " flows and update lead stages directly inside your ",
    P.whatsappCrm,
    ". You can also turn confirmed submissions into scheduled calendar slots with ",
    P.booking,
    ".",
  ],
  broadcast_bulk_messages: [
    "Launch high-throughput outbound campaigns on the official ",
    P.whatsapp,
    ". When recipients reply, instantly engage them with automated ",
    P.whatsappAutomation,
    " drip flows, showcase items from your ",
    P.catalog,
    ", or route conversations to your ",
    P.inbox,
    ".",
  ],
  shared_team_inbox: [
    "Scale collaborative customer support with a unified ",
    P.whatsappCrm,
    ". Resolve repetitive queries instantly with an ",
    P.aiWhatsappAgent,
    ", handle high-volume phone calls with ",
    P.aiCalling,
    ", and assign remaining tickets dynamically through the ",
    P.automation,
    ".",
  ],
  whatsapp: [
    "Scale your official WhatsApp presence with advanced ",
    P.whatsappAutomation,
    ", visual flow design in the ",
    P.automation,
    ", and deal tracking in the ",
    P.whatsappCrm,
    ". You can also connect your audience across ",
    P.instagram,
    ", ",
    P.facebook,
    ", and ",
    P.telegram,
    ".",
  ],
  instagram: [
    "Instagram DMs, Story mentions, and comments land in the same ",
    P.inbox,
    " alongside your ",
    P.whatsapp,
    ". Build automated comment-to-DM flows in the ",
    P.automation,
    ", and let an ",
    P.aiWhatsappAgent,
    " handle repetitive product questions.",
  ],
  facebook: [
    "Connect Facebook Messenger and lead ads with your central ",
    P.inbox,
    " and ",
    P.whatsapp,
    " workflows. Direct paid ad traffic through ",
    P.ctwa,
    " and trigger instant replies from the ",
    P.automation,
    ".",
  ],
  telegram: [
    "Telegram operates alongside your other channels rather than in a silo. Unified routing through the ",
    P.inbox,
    " and ",
    P.whatsappAutomation,
    " engine ensures customers moving between Telegram and the ",
    P.whatsapp,
    " experience a seamless journey.",
  ],
  ai_calling: [
    "Calls the agent cannot close hand off to a person in the ",
    P.inbox,
    ", and callers who only want a slot can be sent straight to ",
    P.booking,
    ". Which call goes where is decided in the ",
    P.automation,
    ".",
  ],
  ai_support_agent: [
    "Questions the AI cannot answer escalate to a human in the ",
    P.inbox,
    ". For customers who would rather talk than type, the same knowledge base drives ",
    P.aiCalling,
    ", and you set the point where each one takes over in the ",
    P.automation,
    ".",
  ],
  appointment_booking: [
    "Customers book whichever way suits them — over the phone through ",
    P.aiCalling,
    ", or by filling in ",
    P.forms,
    " that feed straight into the calendar. Reminders and no-show follow-ups run from the ",
    P.automation,
    ".",
  ],
  catalog: [
    "A catalog earns its keep when people actually see it. Push it to a segment with a ",
    P.broadcast,
    ", put it behind ",
    P.ctwa,
    ", and let your team send individual items from the ",
    P.inbox,
    ".",
  ],
  ctwa: [
    "An ad click is the start of a conversation, not the end of one. Answer the first message automatically with the ",
    P.automation,
    ", pass the rest to your team in the ",
    P.inbox,
    ", and follow up weeks later with a ",
    P.broadcast,
    ".",
  ],
};

/**
 * `slug` is the page's own key in RELATED_PAGES. Renders nothing for an unknown
 * slug rather than throwing, so a typo degrades to a missing paragraph.
 */
const RelatedPages = ({ slug }: { slug: string }) => {
  const parts = RELATED_PAGES[slug];
  if (!parts) return null;

  return (
    <section aria-label="Related features" className="w-full bg-white">
      <div className="max-w-3xl mx-auto px-[calc(16px+16*((100vw-320px)/1600))] py-[calc(24px+20*((100vw-320px)/1600))]">
        <p className="text-[calc(14px+2*((100vw-320px)/1600))] text-slate-600 leading-relaxed text-center">
          {parts.map((part, i) =>
            typeof part === "string" ? (
              <React.Fragment key={i}>{part}</React.Fragment>
            ) : (
              <Link
                key={i}
                href={part.href}
                className="text-primary font-semibold underline underline-offset-4 decoration-primary/30 hover:decoration-primary transition-colors"
              >
                {part.label}
              </Link>
            )
          )}
        </p>
      </div>
    </section>
  );
};

export default RelatedPages;
