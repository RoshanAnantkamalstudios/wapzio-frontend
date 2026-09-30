"use client";

import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import { useAppSelector } from "@/src/redux/hooks";
import { getResolvedImageUrl } from "@/src/utils/image";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  broadcastFaqItems,
  campaignSettingsFeatures,
  templateType,
} from "@/src/data/product";
import { BroadcastBulkMessagesPageProps } from "@/src/types/product";
import BroadcastFAQs from "./components/BroadcastFAQs";
import BroadcastFeatures from "./components/BroadcastFeatures";
import BroadcastTemplates from "./components/BroadcastTemplates";
import RelatedPages from "@/src/components/seo/RelatedPages";
import ScrollReveal from "@/src/components/landing/ScrollReveal";

const BroadcastBulkMessagesPage = ({
  pageData,
}: BroadcastBulkMessagesPageProps) => {
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  const page = pageData?.data;
  const isPageValid = page && page.status && page.dynamic_content;
  const dc = isPageValid ? page.dynamic_content : {};

  const hero = {
    badge: dc.hero?.badge || "Official WhatsApp Broadcasts",
    title:
      !dc.hero?.title || dc.hero?.title?.toLowerCase().includes("scale your customer reach")
        ? "WhatsApp Broadcast Software for High-Impact Marketing"
        : dc.hero.title,
    subtitle:
      dc.hero?.subtitle || (
        <>
          Connect with your audience everywhere using the official{" "}
          <Link href="/channel/whatsapp" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
            WhatsApp Business API
          </Link>
          . Launch targeted marketing campaigns, automate multi-day drip follow-ups with{" "}
          <Link href="/whatsapp-automation" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
            WhatsApp automation
          </Link>
          , and monitor real-time message analytics.
        </>
      ),
    button_text: dc.hero?.button_text || "Start Broadcasting Free",
    button_url: dc.hero?.button_url || ROUTES.SignUp,
    button_2_text: "View Pricing Plans",
    button_2_url: ROUTES.BillingPlans,
    bullet_points: Array.isArray(dc.hero?.bullet_points)
      ? dc.hero.bullet_points
      : [
          "Official Meta Business API",
          "Schedule date & times",
          "Personalization variables",
        ],
    side_image: "/assets/images2/broadcast_campaign_showcase.png",
  };

  const counters = [
    { count: "98%", title: "Average Open Rate", desc: "Meta-approved high-converting templates" },
    { count: "4.8x", title: "Higher Campaign ROI", desc: "Instant customer engagement over email" },
    { count: "10M+", title: "Messages Dispatched", desc: "High-throughput cloud delivery engine" },
    { count: "< 1.2s", title: "Delivery Latency", desc: "Instant multi-channel webhook dispatch" },
  ];

  const campaignSettings = {
    badge: dc.campaign_settings?.badge || "Campaign Features",
    title:
      dc.campaign_settings?.title ||
      "High-Converting Marketing Campaign Capabilities",
    subtitle:
      dc.campaign_settings?.subtitle ||
      "Connect templates and segmented subscriber lists to dispatch bulk broadcasts safely with no risk of ban.",
    features: Array.isArray(dc.campaign_settings?.features)
      ? dc.campaign_settings.features
      : campaignSettingsFeatures,
  };

  const templateTypes = {
    badge: dc.template_types?.badge || "Template Builder",
    title: dc.template_types?.title || "Marketing Template Types",
    description:
      dc.template_types?.description ||
      "Choose the type of marketing experience to deliver. Personalize with variables, buttons, or interactive media.",
    types: Array.isArray(dc.template_types?.types)
      ? dc.template_types.types
      : templateType,
  };

  const faqs = {
    badge: dc.faqs?.badge || "FAQs",
    title: dc.faqs?.title || "Got Questions About Broadcast Campaigns?",
    items: Array.isArray(dc.faqs?.items) ? dc.faqs.items : broadcastFaqItems,
  };

  return (
    <div className="relative overflow-x-hidden bg-white text-slate-800 font-sans selection:bg-emerald-500 selection:text-white">
      
      {/* ════════════════ HERO SECTION ════════════════ */}
      <section className="relative pt-0 sm:pt-2 pb-16 sm:pb-24 overflow-hidden border-b border-slate-100 bg-gradient-to-b from-emerald-50/40 via-white to-slate-50/50">
        
        {/* Subtle Ambient Glow */}
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-emerald-400/10 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[450px] h-[450px] rounded-full bg-teal-400/10 blur-[120px] pointer-events-none" />
        
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-16 items-center">
            
            {/* ──── LEFT COLUMN: HERO CONTENT ──── */}
            <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left">
              <ScrollReveal variant="fade-up" duration={800}>
                
                {/* Badge */}
                {hero.badge && (
                  <div
                    className="inline-flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider px-4 py-1.5 rounded-full mb-6 shadow-md shadow-emerald-500/20"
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
                <h1 className="text-2xl sm:text-3xl lg:text-[38px] xl:text-[42px] font-black text-slate-950 tracking-tight leading-[1.15] mb-4">
                  {hero.title.includes("Broadcast Software") ? (
                    <>
                      {hero.title.split("Broadcast Software")[0]}
                      <span className="bg-gradient-to-r from-[#059669] via-[#10B981] to-[#047857] bg-clip-text text-transparent">
                        Broadcast Software
                      </span>
                      {hero.title.split("Broadcast Software")[1]}
                    </>
                  ) : (
                    hero.title
                  )}
                </h1>

                {/* Subtitle */}
                <p className="text-base sm:text-lg font-normal text-slate-600 leading-relaxed max-w-xl mb-8">
                  {hero.subtitle}
                </p>

                {/* Dual CTA Action Row */}
                <div className="flex flex-col sm:flex-row gap-3.5 w-full sm:w-auto mb-8">
                  <Button
                    onClick={() =>
                      router.push(
                        isAuthenticated ? ROUTES.Dashboard : hero.button_url,
                      )
                    }
                    className="rounded-xl text-white font-bold text-base px-7 py-3.5 h-12 shadow-lg shadow-emerald-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] border-none flex items-center justify-center gap-2 cursor-pointer"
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
                    className="rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-900 font-bold text-base px-6 py-3.5 h-12 shadow-xs transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer group"
                  >
                    <span>{hero.button_2_text}</span>
                    <ArrowRight size={15} className="text-slate-500 group-hover:text-slate-900 group-hover:translate-x-0.5 transition-all" />
                  </Button>
                </div>

                {/* Feature Bullets */}
                {hero.bullet_points.length > 0 && (
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs sm:text-sm font-semibold text-slate-600">
                    {hero.bullet_points.map((b: string, i: number) => (
                      <span key={i} className="flex items-center gap-1.5">
                        <Check size={14} strokeWidth={3} className="text-[#059669]" />
                        <span>{b}</span>
                      </span>
                    ))}
                  </div>
                )}

              </ScrollReveal>
            </div>

            {/* ──── RIGHT COLUMN: MULTI-CHANNEL HERO VISUAL (COMPACT & BALANCED) ──── */}
            <div className="lg:col-span-6 w-full flex justify-center lg:justify-end">
              <ScrollReveal variant="scale-up" duration={850} delay={150} className="w-full flex justify-center lg:justify-end">
                <div className="relative w-full max-w-[510px] sm:max-w-[550px] lg:max-w-[580px] xl:max-w-[610px] flex items-center justify-center">
                  <Image
                    src={getResolvedImageUrl(hero.side_image)}
                    alt="Multi-Channel Social Broadcast Campaigns"
                    width={1000}
                    height={1150}
                    priority
                    unoptimized
                    className="w-full h-auto max-h-[480px] sm:max-h-[520px] lg:max-h-[560px] object-contain transition-transform duration-500 hover:scale-[1.015]"
                  />
                </div>
              </ScrollReveal>
            </div>

          </div>
        </div>
      </section>

      {/* ════════════════ METRICS & COUNTERS STRIP ════════════════ */}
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

      {/* ════════════════ AEO ANSWER SECTIONS: DEFINITION & HOW IT WORKS ════════════════ */}
      <section className="py-14 sm:py-20 bg-white border-t border-slate-100">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
          <div className="max-w-4xl mx-auto">
            {/* Direct Definition */}
            <ScrollReveal variant="fade-up" duration={700}>
              <div className="mb-12">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-200/80 mb-3.5 inline-block">
                  Direct Overview
                </span>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-950 tracking-tight leading-tight mb-4">
                  What is WhatsApp Broadcast Messaging?
                </h2>
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                  WhatsApp broadcast messaging is a one-to-many communication method that allows businesses to deliver personalized messages, product announcements, and transactional updates to large lists of opt-in contacts simultaneously. Delivered through the official WhatsApp Business Cloud API, every recipient receives the broadcast as an individual, private chat conversation.
                </p>
              </div>
            </ScrollReveal>

            {/* How It Works - 4 Steps */}
            <ScrollReveal variant="fade-up" duration={750} delay={100}>
              <div className="bg-slate-50/70 border border-slate-200/80 rounded-3xl p-6 sm:p-10 mb-12">
                <h3 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight mb-6">
                  How WhatsApp Broadcast Messaging Works
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-2xs flex gap-4 items-start">
                    <span className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 font-bold text-sm flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <div>
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 mb-1">
                        Select Opt-In Audience
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        Import or filter segmented contact lists with verified user consent and active tags.
                      </p>
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-2xs flex gap-4 items-start">
                    <span className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 font-bold text-sm flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <div>
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 mb-1">
                        Choose Meta-Approved Template
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        Select pre-approved marketing or utility message templates containing buttons, media, or copy-able codes.
                      </p>
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-2xs flex gap-4 items-start">
                    <span className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 font-bold text-sm flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </span>
                    <div>
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 mb-1">
                        Personalize Dynamic Variables
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        Populate personalized parameters such as customer name, order number, custom links, or unique discount codes.
                      </p>
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-2xs flex gap-4 items-start">
                    <span className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 font-bold text-sm flex items-center justify-center shrink-0 mt-0.5">
                      4
                    </span>
                    <div>
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 mb-1">
                        Send, Schedule &amp; Track
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        Dispatch immediately or schedule for targeted timezones, tracking real-time sent, delivered, and read metrics.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Core Broadcast Capabilities List */}
            <ScrollReveal variant="fade-up" duration={800} delay={150}>
              <div className="border-t border-slate-100 pt-8">
                <h3 className="text-lg sm:text-xl font-black text-slate-950 tracking-tight mb-4">
                  Key Capabilities of Wapzio Broadcast Campaigns
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-slate-700">
                  <li className="flex items-start gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Template-Based Messaging:</strong> Dispatch Meta-approved utility, authentication, and marketing templates.</span>
                  </li>
                  <li className="flex items-start gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Dynamic Personalization:</strong> Insert recipient attributes and variables into headers, body text, and button links.</span>
                  </li>
                  <li className="flex items-start gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Audience Segmentation:</strong> Filter recipients by CRM tags, custom fields, and opt-in status.</span>
                  </li>
                  <li className="flex items-start gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Automated Inbound Routing:</strong> Route campaign replies directly to your team in the Shared Team Inbox or trigger automated chatbot flows.</span>
                  </li>
                </ul>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ──── Product Subcomponents ──── */}
      <BroadcastFeatures campaignSettings={campaignSettings} />

      <BroadcastTemplates
        templateTypes={templateTypes}
        getResolvedImageUrl={getResolvedImageUrl}
      />

      <RelatedPages slug="broadcast_bulk_messages" />

      <BroadcastFAQs faqs={faqs} />
    </div>
  );
};

export default BroadcastBulkMessagesPage;

