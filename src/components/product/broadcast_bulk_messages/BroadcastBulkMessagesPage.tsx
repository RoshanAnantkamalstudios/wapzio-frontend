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
      dc.hero?.title || "Scale Your Customer Reach Across All Social Channels",
    subtitle:
      dc.hero?.subtitle ||
      "Connect with your audience everywhere — WhatsApp, Instagram, Facebook, and Telegram. Launch targeted campaigns, personalize every message with dynamic variables, automate follow-ups, and monitor performance in real-time.",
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
                  {hero.title.includes("All Social Channels") ? (
                    <>
                      {hero.title.split("All Social Channels")[0]}
                      <span className="bg-gradient-to-r from-[#059669] via-[#10B981] to-[#047857] bg-clip-text text-transparent">
                        All Social Channels
                      </span>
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

