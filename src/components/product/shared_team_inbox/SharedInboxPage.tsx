"use client";

import React from "react";
import { Check, ShieldCheck, Sparkles, Zap, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/src/constants";
import { useAppSelector } from "@/src/redux/hooks";
import { Button } from "@/src/elements/ui/button";
import { getResolvedImageUrl } from "@/src/utils/image";
import Image from "next/image";

import InboxPlayground from "./components/InboxPlayground";
import InboxFeatures from "./components/InboxFeatures";
import InboxTeam from "./components/InboxTeam";
import InboxCounter from "./components/InboxCounter";
import InboxFAQs from "./components/InboxFAQs";
import { SharedInboxPageProps } from "@/src/types/product";
import { inboxCard, inboxCounter, inboxTeam } from "@/src/data/product";
import RelatedPages from "@/src/components/seo/RelatedPages";
import ScrollReveal from "@/src/components/landing/ScrollReveal";

const SharedInboxPage = ({ pageData }: SharedInboxPageProps) => {
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  const page = pageData?.data;
  const isPageValid = page && page.status && page.dynamic_content;
  const dc = isPageValid ? page.dynamic_content : {};

  const hero = {
    badge: dc.hero?.badge || "Omnichannel Team Hub",
    title:
      !dc.hero?.title || dc.hero?.title?.toLowerCase().includes("one unified shared inbox")
        ? "WhatsApp Shared Team Inbox for Customer Support"
        : dc.hero.title,
    subtitle:
      dc.hero?.subtitle || (
        <>
          Stop sharing phones or scanning QR codes. Manage conversations with an all-in-one{" "}
          <Link href="/whatsapp-crm" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
            WhatsApp CRM
          </Link>
          . Help your agents resolve tickets 10x faster with an integrated{" "}
          <Link href="/ai-whatsapp-agent" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
            AI WhatsApp agent
          </Link>{" "}
          and real-time collaboration.
        </>
      ),
    button_text: dc.hero?.button_text || "Start Free Trial",
    button_url: dc.hero?.button_url || ROUTES.SignUp,
    button_2_text: "View Pricing Plans",
    button_2_url: ROUTES.BillingPlans,
    bullets: Array.isArray(dc.hero?.bullets)
      ? dc.hero.bullets
      : [
          "Multi-Agent Routing",
          "AI Response Suggestion",
          "Mask Numbers (Privacy)",
        ],
    image: dc.hero?.image || dc.hero?.side_image || null,
  };

  const counters = [
    { count: "99.2%", title: "First-Response Rate", desc: "Automated routing to active agents" },
    { count: "10x", title: "Faster Ticket Resolution", desc: "Integrated AI copilot and canned replies" },
    { count: "100%", title: "Number Privacy Masking", desc: "Keep customer phone numbers secure" },
    { count: "4 in 1", title: "Omnichannel Inbox", desc: "WhatsApp, Instagram, FB, Telegram" },
  ];

  const sandbox = dc.sandbox || {};

  const features = {
    badge: dc.features?.badge || "Core Capabilities",
    title: dc.features?.title || "Everything You Need to Automate Customer Success",
    cards: Array.isArray(dc.features?.cards) ? dc.features.cards : inboxCard,
  };

  const team = {
    badge: dc.team?.badge || "Team Collaboration",
    title: dc.team?.title || "Build Better Collaborations Behind the Scenes",
    description:
      dc.team?.description ||
      "Enable your agents to coordinate on customer issues in real-time. Share labels, leave private internal instructions, and track agent activity logs without switching windows.",
    cards: Array.isArray(dc.team?.cards) ? dc.team.cards : inboxTeam,
    side_image: dc.team?.side_image || null,
  };

  const counter = {
    badge: dc.counter?.badge || "Performance Impact",
    title: dc.counter?.title || "Grow Your Business on Solid Numbers",
    subtitle:
      dc.counter?.subtitle ||
      "See how adding a multi-agent Shared Inbox affects key business performance indicators. By automating drafts and routing chats instantly, teams respond faster and keep customers happier.",
    counters: Array.isArray(dc.counter?.counters)
      ? dc.counter.counters
      : inboxCounter,
  };

  const faqs = {
    badge: dc.faqs?.badge || "FAQs",
    title: dc.faqs?.title || "Got Questions about the Shared Inbox?",
    items: Array.isArray(dc.faqs?.items)
      ? dc.faqs.items
      : [
          {
            question: "Do agents need their own separate mobile devices?",
            answer:
              "No. The entire workspace runs on a single official WhatsApp Business API profile or social page. Support agents login through their own dashboard accounts and share access dynamically.",
          },
          {
            question:
              "How does the contact masking / privacy control feature work?",
            answer:
              "Admins can enable contact masking in settings. Once activated, phone numbers are masked on the screen (e.g. +1 •••• ••-9922). Agents can send and receive texts, but cannot view or export complete contact numbers.",
          },
          {
            question: "Can we write notes to other team members during a chat?",
            answer:
              "Yes. Private Internal Notes can be written directly on the chat flow. They are highlighted with a distinct yellow theme and are completely invisible to customers.",
          },
          {
            question: "How do AI suggestions and text transformation work?",
            answer:
              "Our integrated LLM evaluates the client question and context to draft a reply instantly. Agents can hit the \"Suggest Reply\" button to insert it or use the rewrite panel to adjust tone guidelines.",
          },
          {
            question: "Can we track agent response times and SLA metrics?",
            answer:
              "Yes, the Shared Inbox provides real-time analytics for First Response Time (FRT), resolution speed, daily conversation volume, and agent performance leaderboards.",
          },
        ],
  };

  return (
    <div className="relative overflow-x-hidden bg-white text-slate-800 font-sans selection:bg-emerald-500 selection:text-white">
      
      {/* ════════════════ HERO SECTION ════════════════ */}
      <section className="relative pt-6 sm:pt-10 lg:pt-14 pb-16 sm:pb-20 lg:pb-24 overflow-hidden border-b border-slate-100 bg-gradient-to-b from-emerald-50/40 via-white to-slate-50/50">
        
        {/* Subtle Ambient Glow */}
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-emerald-400/10 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[450px] h-[450px] rounded-full bg-teal-400/10 blur-[120px] pointer-events-none" />
        
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-14 items-center">
            
            {/* ──── LEFT COLUMN: HERO CONTENT ──── */}
            <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left">
              <ScrollReveal variant="fade-up" duration={800}>
                
                {/* Badge */}
                {hero.badge && (
                  <div
                    className="inline-flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider px-4 py-1.5 rounded-full mb-5 shadow-md shadow-emerald-500/20"
                    style={{
                      background:
                        "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
                    }}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{hero.badge}</span>
                  </div>
                )}

                {/* Title */}
                <h1 className="text-3xl sm:text-4xl lg:text-[42px] xl:text-[46px] font-black text-slate-950 tracking-tight leading-[1.15] mb-4">
                  {hero.title.includes("Shared Inbox") ? (
                    <>
                      {hero.title.split("Shared Inbox")[0]}
                      <span className="bg-gradient-to-r from-[#059669] via-[#10B981] to-[#047857] bg-clip-text text-transparent">
                        Shared Inbox
                      </span>
                      {hero.title.split("Shared Inbox")[1]}
                    </>
                  ) : (
                    hero.title
                  )}
                </h1>

                {/* Subtitle */}
                <p className="text-base sm:text-lg font-normal text-slate-600 leading-relaxed max-w-xl mb-7">
                  {hero.subtitle}
                </p>

                {/* Dual CTA Action Row */}
                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 w-full sm:w-auto mb-7">
                  <Button
                    onClick={() =>
                      router.push(
                        isAuthenticated ? ROUTES.Dashboard : hero.button_url,
                      )
                    }
                    className="rounded-xl text-white font-bold text-base px-7 py-3.5 h-12 shadow-lg shadow-emerald-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] border-none flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
                    style={{
                      background:
                        "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
                    }}
                  >
                    <Zap size={18} className="fill-white" />
                    <span>{hero.button_text}</span>
                  </Button>

                  <Button
                    variant="outline"
                    onClick={() => router.push(hero.button_2_url)}
                    className="rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-900 font-bold text-base px-6 py-3.5 h-12 shadow-xs transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer group w-full sm:w-auto"
                  >
                    <span>{hero.button_2_text}</span>
                    <ArrowRight size={15} className="text-slate-500 group-hover:text-slate-900 group-hover:translate-x-0.5 transition-all" />
                  </Button>
                </div>

                {/* Feature Bullet Points */}
                {hero.bullets.length > 0 && (
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-3 text-xs sm:text-sm font-semibold text-slate-700">
                    {hero.bullets.map((b: string, i: number) => (
                      <div key={i} className="inline-flex items-center gap-2">
                        <Check size={16} strokeWidth={3} className="text-[#059669] shrink-0" />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>
                )}

              </ScrollReveal>
            </div>

            {/* ──── RIGHT COLUMN: HERO VISUAL ──── */}
            <div className="lg:col-span-6 w-full flex justify-center lg:justify-end">
              <ScrollReveal variant="scale-up" duration={850} delay={150} className="w-full flex justify-center lg:justify-end">
                <div className="relative w-full max-w-[580px] lg:max-w-[620px] xl:max-w-[660px] flex items-center justify-center">
                  <Image
                    src={getResolvedImageUrl(hero.image)}
                    alt="Shared Team Inbox Workspace"
                    width={1000}
                    height={750}
                    priority
                    unoptimized
                    className="w-full h-auto object-contain transition-transform duration-500 hover:scale-[1.015]"
                  />
                </div>
              </ScrollReveal>
            </div>

          </div>
        </div>
      </section>

      {/* ════════════════ METRICS STRIP ════════════════ */}
      <section className="bg-[#0B1120] border-y border-white/10 relative overflow-hidden text-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
          <ScrollReveal variant="fade" duration={700} className="w-full">
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y-0 sm:divide-y-0 divide-x-0 lg:divide-x divide-white/10 gap-y-6 sm:gap-y-8 lg:gap-y-0 py-6 sm:py-10">
              {counters.map((c: any, idx: number) => (
                <div
                  key={idx}
                  className="flex flex-col justify-center items-center sm:items-start px-3 sm:px-6 lg:px-8 hover:bg-white/[0.04] transition-colors text-center sm:text-left group"
                >
                  <span className="text-2xl sm:text-3xl lg:text-5xl font-black text-emerald-400 tracking-tight leading-none mb-1.5 sm:mb-2.5 group-hover:scale-105 transition-transform duration-300 origin-center sm:origin-left inline-block">
                    {c.count}
                  </span>
                  <span className="text-xs sm:text-sm lg:text-base font-bold text-white leading-snug">
                    {c.title}
                  </span>
                  {c.desc && (
                    <span className="text-[11px] sm:text-xs text-slate-400 font-medium mt-1 leading-relaxed">
                      {c.desc}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ──── Child Subcomponents ──── */}
      <InboxPlayground sandbox={sandbox} />

      <InboxFeatures features={features} />

      <InboxTeam team={team} />

      <InboxCounter counter={counter} />

      <RelatedPages slug="shared_team_inbox" />

      <InboxFAQs faqs={faqs} />

    </div>
  );
};

export default SharedInboxPage;

