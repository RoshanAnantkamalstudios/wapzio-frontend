"use client";

import { ROUTES } from "@/src/constants";
import {
  facebookFaqItems,
  featureSections,
  stepsSections,
  toolsSections,
} from "@/src/data/ChannelConnectionInfo";
import { Button } from "@/src/elements/ui/button";
import { useAppSelector } from "@/src/redux/hooks";
import { FacebookPageProps } from "@/src/types/channel";
import { getResolvedImageUrl } from "@/src/utils/image";
import { Check, Facebook, Zap, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import FacebookFeatures from "./components/FacebookFeatures";
import FacebookSalesCTA from "./components/FacebookSalesCTA";
import FacebookSteps from "./components/FacebookSteps";
import FacebookTools from "./components/FacebookTools";
import RelatedPages from "@/src/components/seo/RelatedPages";
import ScrollReveal from "@/src/components/landing/ScrollReveal";
import ChannelFAQs from "../common/ChannelFAQs";

const FacebookPage = ({ pageData }: FacebookPageProps) => {
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  const fbGradient =
    "linear-gradient(135deg, #1877F2 0%, #0D65D9 50%, #0A57C2 100%)";
  const fbGradientLight =
    "color-mix(in oklab, #1877F2 12%, white)";

  const page = pageData?.data;
  const isPageValid = page && page.status && page.dynamic_content;
  const content = isPageValid ? page.dynamic_content : {};

  const hero = {
    badge:
      content.hero_section?.badge !== undefined
        ? content.hero_section.badge
        : "Official Facebook Connection",
    title:
      !content.hero_section?.title || content.hero_section?.title?.toLowerCase().includes("automate your facebook")
        ? "Facebook Messenger Automation for Sales & Lead Capture"
        : content.hero_section.title,
    subtitle:
      content.hero_section?.subtitle || (
        <>
          Connect your Facebook business pages, automatically sync lead ads with the{" "}
          <Link href="/channel/whatsapp" className="text-blue-600 font-semibold underline underline-offset-2 decoration-blue-400/30 hover:decoration-blue-600 transition-colors">
            WhatsApp Business API
          </Link>
          , chat in a single inbox, and trigger instant automated replies.
        </>
      ),
    button_text:
      content.hero_section?.button_text || "Connect Your Facebook Account",
    button_url: content.hero_section?.button_url || ROUTES.SignUp,
    button_2_text: content.hero_section?.button_2_text || "View Pricing",
    button2_url: content.hero_section?.button2_url || ROUTES.BillingPlans,
    bullets: Array.isArray(content.hero_section?.bullets)
      ? content.hero_section.bullets
      : ["Easy Form Syncing", "Simple Ad Reports", "Automatic Message Replies"],
    side_image: content.hero_section?.side_image || null,
  };

  const counters = Array.isArray(content.counters)
    ? content.counters
    : [
        { count: "+85%", title: "Lead Form Conversion", desc: "Instant automated lead follow-up" },
        { count: "4x", title: "Faster Response Time", desc: "Zero delay instant customer engagement" },
        { count: "99%", title: "Delivery Accuracy", desc: "Official Meta Graph API sync" },
        { count: "24/7", title: "Automated Messenger", desc: "Continuous round-the-clock replies" },
      ];

  const featuresSection = {
    badge:
      content.features?.badge !== undefined
        ? content.features.badge
        : "Core Features",
    title: content.features?.title || "Grow Your Facebook Page Automatically",
    subtitle:
      content.features?.subtitle ||
      "Here is everything you can set up to manage your customer conversations and ads in one place.",
    features: Array.isArray(content.features?.features)
      ? content.features.features
      : featureSections,
  };

  const toolsSection = {
    badge:
      content.tools?.badge !== undefined
        ? content.tools.badge
        : "Complete Tools",
    title: content.tools?.title || "Built-In Page & Message Tools",
    sub_title:
      content.tools?.sub_title ||
      "Every tool you need to track delivery, send replies, and manage customer chats.",
    tools: Array.isArray(content.tools?.tools)
      ? content.tools.tools
      : toolsSections,
  };

  const stepsSection = {
    badge:
      content.steps?.badge !== undefined ? content.steps.badge : "How It Works",
    title: content.steps?.title || "Start in under 2 minutes",
    subtitle:
      content.steps?.subtitle ||
      "No complicated codes or technical steps. Just connect and go.",
    steps: Array.isArray(content.steps?.steps)
      ? content.steps.steps
      : stepsSections,
  };

  const sales = {
    title:
      content.sales_section?.title ||
      "Automate Your Facebook Ads & Leads Today",
    subtitle:
      content.sales_section?.subtitle ||
      "Link your pages, track active ad campaigns, save lead form answers, and reply to customers automatically.",
    button1_title: content.sales_section?.button1_title || "Try For Free",
    button1_url: content.sales_section?.button1_url || ROUTES.SignUp,
    button2_title: content.sales_section?.button2_title || "View Pricing",
    button2_url:
      content.sales_section?.button2_url ||
      content.sales_section?.button2_description ||
      ROUTES.BillingPlans,
    bullets: Array.isArray(content.sales_section?.bullets)
      ? content.sales_section.bullets
      : ["Easy Sign In", "Official Meta Connection", "Cancel Anytime"],
  };

  const faqs = {
    badge: content.faqs?.badge || "FAQs",
    title:
      content.faqs?.title || "Frequently Asked Questions about Facebook",
    subtitle:
      content.faqs?.subtitle ||
      "Everything you need to know about Facebook Business Page integration, Instant Lead Ads sync, and automated Messenger chatbots.",
    items: Array.isArray(content.faqs?.items) && content.faqs.items.length > 0
      ? content.faqs.items
      : facebookFaqItems,
  };

  return (
    <div className="relative overflow-x-clip bg-white text-slate-800 select-none">
      
      {/* ════════════════ HERO SECTION ════════════════ */}
      <section className="relative pt-6 sm:pt-10 pb-12 sm:pb-16 overflow-hidden bg-white">
        
        {/* Soft Ambient Radial Glow Behind Mockup */}
        <div className="absolute top-1/4 right-5 w-[450px] h-[450px] bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-[350px] h-[350px] bg-indigo-400/10 rounded-full blur-[90px] pointer-events-none" />

        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            
            {/* ════════════════ LEFT COLUMN: TYPOGRAPHY & CONVERSION ACTIONS ════════════════ */}
            <div className="lg:col-span-6 flex flex-col justify-center text-left items-start">
              <ScrollReveal variant="fade-up" duration={800}>
                
                {/* Announcement Badge Pill */}
                {hero.badge && (
                  <div className="mb-5 flex justify-start">
                    <div
                      onClick={() => router.push(ROUTES.Login)}
                      className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-950 font-bold text-xs tracking-tight shadow-2xs hover:bg-blue-100/70 transition-all cursor-pointer group"
                    >
                      <Facebook size={13} className="text-[#1877F2]" />
                      <span>{hero.badge}</span>
                      <ArrowRight size={13} className="text-blue-700 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                )}

                {/* Headline with Facebook Brand Highlight */}
                <h1 className="text-3xl sm:text-4xl lg:text-[46px] xl:text-[52px] font-black text-slate-950 leading-[1.08] tracking-tight mb-5">
                  {hero.title ? (
                    hero.title.includes("Facebook") ? (
                      <>
                        {hero.title.split("Facebook")[0]}
                        <span className="bg-gradient-to-r from-[#1877F2] via-[#0D65D9] to-[#0A57C2] bg-clip-text text-transparent font-black">
                          Facebook
                        </span>
                        {hero.title.split("Facebook")[1]}
                      </>
                    ) : (
                      hero.title
                    )
                  ) : (
                    "Automate Your Facebook Messages"
                  )}
                </h1>

                {/* Subtitle Description */}
                <p className="text-base sm:text-lg text-slate-600 font-normal leading-relaxed mb-8 max-w-xl">
                  {hero.subtitle}
                </p>

                {/* CTA Buttons Row */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-6 w-full sm:w-auto">
                  <Button
                    onClick={() =>
                      router.push(
                        isAuthenticated ? ROUTES.Dashboard : hero.button_url,
                      )
                    }
                    className="rounded-xl text-white font-bold text-base px-8 py-3.5 h-12 shadow-xl shadow-blue-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] border-none flex items-center justify-center gap-2 cursor-pointer"
                    style={{
                      background:
                        "linear-gradient(135deg, #1877F2 0%, #0D65D9 50%, #0A57C2 100%)",
                    }}
                  >
                    <Zap
                      size={18}
                      strokeWidth={2.5}
                      className="text-white fill-white"
                    />
                    <span>{hero.button_text}</span>
                  </Button>

                  <Button
                    variant="outline"
                    onClick={() => router.push(hero.button2_url || ROUTES.BillingPlans)}
                    className="rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-900 font-bold text-base px-6 py-3.5 h-12 shadow-xs transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer group"
                  >
                    <span>{hero.button_2_text}</span>
                    <ArrowRight size={15} className="text-slate-500 group-hover:text-slate-900 group-hover:translate-x-0.5 transition-all" />
                  </Button>
                </div>

                {/* Feature Bullets */}
                {hero.bullets.length > 0 && (
                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs sm:text-sm font-semibold text-slate-600">
                    {hero.bullets.map((bullet: string, idx: number) => (
                      <span key={idx} className="flex items-center gap-1.5">
                        <Check size={14} strokeWidth={3} className="text-[#1877F2]" />
                        <span>{bullet}</span>
                      </span>
                    ))}
                  </div>
                )}

              </ScrollReveal>
            </div>

            {/* ════════════════ RIGHT COLUMN: SIGNATURE FACEBOOK SHOWCASE CARD ════════════════ */}
            <div className="lg:col-span-6 w-full flex justify-center lg:justify-end">
              <ScrollReveal variant="scale-up" duration={850} delay={150} className="w-full flex justify-center lg:justify-end">
                <div
                  className="relative w-full max-w-[550px] xl:max-w-[580px] rounded-[28px] sm:rounded-[36px] p-4 sm:p-6 lg:p-7 overflow-hidden shadow-2xl shadow-blue-950/25 border border-blue-400/30 ring-1 ring-white/20 flex flex-col justify-between text-white select-none group"
                  style={{
                    background:
                      "linear-gradient(135deg, #091e42 0%, #172b4d 30%, #0052cc 70%, #0747a6 100%)",
                  }}
                >
                  
                  {/* Background Coordinate Grid Overlay */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff12_1px,transparent_1px),linear-gradient(to_bottom,#ffffff12_1px,transparent_1px)] bg-[size:28px_28px] pointer-events-none" />

                  {/* Background Ambient Radial Glow */}
                  <div className="absolute top-0 right-0 w-64 h-64 bg-blue-400/25 rounded-full blur-2xl pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-60 h-60 bg-sky-400/25 rounded-full blur-xl pointer-events-none" />

                  {/* Top Floating Partner Badge & Starburst */}
                  <div className="relative z-10 flex items-center justify-between w-full mb-4">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/70 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold shadow-md">
                      <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                      <span>Official Meta Tech Partner</span>
                    </div>

                    <div className="relative flex items-center gap-1.5">
                      <svg
                        viewBox="0 0 100 100"
                        className="w-7 h-7 text-blue-300 filter drop-shadow-md hover:rotate-45 transition-transform duration-700"
                        fill="currentColor"
                      >
                        <g transform="translate(50,50)">
                          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
                            <rect
                              key={i}
                              x="-5.5"
                              y="-38"
                              width="11"
                              height="30"
                              rx="5.5"
                              transform={`rotate(${angle})`}
                            />
                          ))}
                        </g>
                      </svg>
                    </div>
                  </div>

                  {/* Mockup Showcase Canvas */}
                  <div className="relative z-10 w-full rounded-2xl overflow-hidden shadow-xl border border-white/20 bg-white/95 backdrop-blur-sm p-1.5 flex items-center justify-center group-hover:scale-[1.01] transition-transform duration-500">
                    <Image
                      src={getResolvedImageUrl(hero.side_image)}
                      alt="Facebook Integrations"
                      width={1000}
                      height={900}
                      unoptimized
                      className="w-full h-auto object-contain rounded-xl"
                    />
                  </div>

                </div>
              </ScrollReveal>
            </div>

          </div>
        </div>
      </section>

      {/* ════════════════ METRICS & COUNTERS STRIP ════════════════ */}
      {counters.length > 0 && (
        <section className="bg-[#0B1120] border-y border-white/10 relative overflow-hidden text-white">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <ScrollReveal variant="fade" duration={700} className="w-full">
              <div className="grid grid-cols-2 lg:grid-cols-4 divide-y-0 sm:divide-y-0 divide-x-0 lg:divide-x divide-white/10 gap-y-6 sm:gap-y-8 lg:gap-y-0 py-6 sm:py-10">
                {counters.map((c: any, idx: number) => (
                  <div
                    key={idx}
                    className="flex flex-col justify-center items-center sm:items-start px-3 sm:px-6 lg:px-8 hover:bg-white/[0.04] transition-colors text-center sm:text-left group"
                  >
                    <span className="text-2xl sm:text-3xl lg:text-5xl font-black text-blue-400 tracking-tight leading-none mb-1.5 sm:mb-2.5 group-hover:scale-105 transition-transform duration-300 origin-center sm:origin-left inline-block">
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
      )}

      <FacebookFeatures
        featuresSection={featuresSection}
        getResolvedImageUrl={getResolvedImageUrl}
        fbGradient={fbGradient}
      />

      <FacebookTools
        toolsSection={toolsSection}
        fbGradient={fbGradient}
        fbGradientLight={fbGradientLight}
      />

      <FacebookSteps stepsSection={stepsSection} fbGradient={fbGradient} />

      <ChannelFAQs
        faqs={faqs}
        primaryColor="#1877F2"
        badgeGradient={fbGradient}
      />

      <RelatedPages slug="facebook" />

      <FacebookSalesCTA
        sales={sales}
        isAuthenticated={isAuthenticated}
        fbGradient={fbGradient}
        router={router}
      />
    </div>
  );
};

export default FacebookPage;
