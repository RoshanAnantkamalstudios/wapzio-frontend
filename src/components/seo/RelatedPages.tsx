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
  booking: { label: "WhatsApp appointment booking", href: "/product/appointment_booking" },
  automation: { label: "automation builder", href: "/product/automation_builder" },
  broadcast: { label: "bulk WhatsApp broadcast", href: "/product/broadcast_bulk_messages" },
  catalog: { label: "WhatsApp catalog", href: "/product/catalog" },
  ctwa: { label: "Click to WhatsApp ads", href: "/product/ctwa" },
  inbox: { label: "shared team inbox", href: "/product/shared_team_inbox" },
  forms: { label: "WhatsApp forms", href: "/product/whatsapp_forms" },
  whatsapp: { label: "WhatsApp Business API", href: "/channel/whatsapp" },
} as const;

export const RELATED_PAGES: Record<string, Part[]> = {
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
  automation_builder: [
    "A flow needs something to send and somewhere to escalate. Most builds end in a ",
    P.broadcast,
    ", in ",
    P.forms,
    " that collect the details you are missing, or in a handover to the ",
    P.aiSupport,
    ".",
  ],
  broadcast_bulk_messages: [
    "A campaign is only half the job. Send products straight from your ",
    P.catalog,
    ", and make sure the replies land where your team can answer them, in a ",
    P.inbox,
    ". To reach people who have never messaged you, start with ",
    P.ctwa,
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
  shared_team_inbox: [
    "The fastest way to shrink a queue is to stop it forming. An ",
    P.aiSupport,
    " takes the repetitive questions, ",
    P.aiCalling,
    " cover the phone, and the ",
    P.automation,
    " routes whatever is left to the right person.",
  ],
  whatsapp_forms: [
    "A completed form usually needs a next step. Turn a response into a confirmed slot with ",
    P.booking,
    ", trigger the follow-up in the ",
    P.automation,
    ", or let the ",
    P.aiSupport,
    " carry the conversation on from there.",
  ],

  whatsapp: [
    "Most WhatsApp accounts grow into the same three tools: a ",
    P.inbox,
    " for the team, a ",
    P.broadcast,
    " for campaigns, and the ",
    P.automation,
    " for everything that should happen without anyone touching it.",
  ],
  instagram: [
    "Instagram behaves like any other channel once it is connected. DMs and comments land in the same ",
    P.inbox,
    ", reply rules are built in the ",
    P.automation,
    ", and an ",
    P.aiSupport,
    " can handle the questions that repeat.",
  ],
  facebook: [
    "Facebook is where a lot of paid traffic starts, which makes it a natural pair with ",
    P.ctwa,
    ". Conversations from both land in the ",
    P.inbox,
    ", and the first reply can come from the ",
    P.automation,
    ".",
  ],
  telegram: [
    "Telegram sits alongside your other channels rather than replacing them. The same ",
    P.inbox,
    " and ",
    P.automation,
    " drive it, so a customer who starts on Telegram and finishes on the ",
    P.whatsapp,
    " stays one conversation.",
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
