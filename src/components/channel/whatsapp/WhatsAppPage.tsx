"use client";

import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import { useAppSelector } from "@/src/redux/hooks";
import {
  Bot,
  Calendar,
  Check,
  Code,
  FileText,
  Phone,
  Send,
  Sliders,
  Smartphone,
  Sparkles,
  Users,
  Zap,
  ArrowRight,
  ShieldCheck,
  MessageSquare,
  TrendingUp,
} from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

import {
  featureWhatsappSections,
  platformFeatures,
  stepsWhatsappSection,
  whatsappFaqItems,
} from "@/src/data/ChannelConnectionInfo";
import { WhatsAppPageProps } from "@/src/types/channel";
import { getResolvedImageUrl } from "@/src/utils/image";
import ComparisonTable from "./components/ComparisonTable";
import FeatureShowcase from "./components/FeatureShowcase";
import SalesCTA from "./components/SalesCTA";
import StepTimeline from "./components/StepTimeline";
import WhatsAppHeroMockup from "./components/WhatsAppHeroMockup";
import Image from "next/image";
import Link from "next/link";
import RelatedPages from "@/src/components/seo/RelatedPages";
import ScrollReveal from "@/src/components/landing/ScrollReveal";
import ChannelFAQs from "../common/ChannelFAQs";

export default function WhatsAppPage({ pageData }: WhatsAppPageProps) {
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const [activeFeatureIndex, setActiveFeatureIndex] = useState(0);
  const [imageError, setImageError] = useState(false);

  const page = pageData?.data;
  const isPageValid = page && page.status && page.dynamic_content;
  const content = isPageValid ? page.dynamic_content : {};

  useEffect(() => {
    setImageError(false);
  }, [activeFeatureIndex]);

  const hero = {
    badge:
      content.hero_section?.badge !== undefined
        ? content.hero_section.badge
        : "Official WhatsApp Connection",
    title:
      !content.hero_section?.title || content.hero_section?.title?.toLowerCase().includes("scale your sales")
        ? "WhatsApp Business API Platform for Modern Businesses"
        : content.hero_section.title,
    subtitle:
      content.hero_section?.subtitle || (
        <>
          Manage customer chats together in a{" "}
          <Link href="/whatsapp-crm" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
            WhatsApp CRM
          </Link>
          , design custom workflows in the visual{" "}
          <Link href="/product/automation_builder" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
            WhatsApp chatbot builder
          </Link>
          , and deploy end-to-end{" "}
          <Link href="/whatsapp-automation" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
            WhatsApp automation
          </Link>
          .
        </>
      ),
    button_text: content.hero_section?.button_text || "Start Free Trial",
    button_url: content.hero_section?.button_url || ROUTES.SignUp,
    button_2_text: content.hero_section?.button_2_text || "View Pricing",
    button2_url: content.hero_section?.button2_url || ROUTES.BillingPlans,
    bullets: Array.isArray(content.hero_section?.bullets)
      ? content.hero_section.bullets
      : ["Instant QR Setup", "Official Meta Partner", "No Hidden Setup Fees"],
    side_gif: content.hero_section?.side_gif || null,
  };

  const counters = Array.isArray(content.counters)
    ? content.counters
    : [
        { count: "+45%", title: "Broadcast Click Rate", desc: "Compared to traditional email" },
        { count: "3x", title: "Sales Conversion", desc: "Through conversational flows" },
        { count: "99%", title: "Message Read Rate", desc: "Within first 5 minutes" },
        { count: "24/7", title: "Auto-Response", desc: "Instant AI-driven engagement" },
      ];

  const comparison = {
    badge:
      content.comparison?.badge !== undefined
        ? content.comparison.badge
        : "FEATURE COMPARISON",
    title:
      content.comparison?.title || "Standard WhatsApp vs Official Cloud API",
    subtitle:
      content.comparison?.subtitle ||
      "Discover why scaling on WhatsApp requires switching from the generic mobile app to an official API-powered team workflow.",
    platform_feature_array: Array.isArray(
      content.comparison?.platform_feature_array,
    )
      ? content.comparison.platform_feature_array
      : platformFeatures,
  };

  const featuresSection = {
    badge:
      content.features?.badge !== undefined
        ? content.features.badge
        : "CAPABILITIES OVERVIEW",
    title:
      content.features?.title ||
      "Powerful Tools to Turn WhatsApp into a Sales Engine",
    sub_title:
      content.features?.sub_title ||
      "Explore the enterprise capabilities engineered within Wapzio to help your team automate customer operations seamlessly.",
    features: Array.isArray(content.features?.features)
      ? content.features.features
      : featureWhatsappSections,
  };

  const stepsSection = {
    badge:
      content.steps?.badge !== undefined ? content.steps.badge : "HOW IT WORKS",
    title: content.steps?.title || "Start in 4 Easy Steps",
    subtitle:
      content.steps?.subtitle ||
      "Setting up your official WhatsApp assistant takes less than 10 minutes from registration to live.",
    steps: Array.isArray(content.steps?.steps)
      ? content.steps.steps
      : stepsWhatsappSection,
  };

  const sales = {
    title:
      content.sales_section?.title ||
      "Turn Your WhatsApp Into A Sales Engine Today",
    subtitle:
      content.sales_section?.subtitle ||
      "Start sending announcements, managing team chats, and answering customer questions automatically right now.",
    button1_title: content.sales_section?.button1_title || "Start Free Trial",
    button1_url: content.sales_section?.button1_url || ROUTES.SignUp,
    button2_title: content.sales_section?.button2_title || "Talk to Sales",
    button2_url:
      content.sales_section?.button2_url ||
      content.sales_section?.button2_description ||
      ROUTES.BillingPlans,
    bullets: Array.isArray(content.sales_section?.bullets)
      ? content.sales_section.bullets
      : ["5-Minute Setup", "Official Meta Connection", "Cancel Anytime"],
  };

  const faqs = {
    badge: content.faqs?.badge || "FAQs",
    title:
      content.faqs?.title || "Frequently Asked Questions about WhatsApp",
    subtitle:
      content.faqs?.subtitle ||
      "Everything you need to know about official WhatsApp API connection, multi-agent inbox, broadcasts, and chatbots.",
    items: Array.isArray(content.faqs?.items) && content.faqs.items.length > 0
      ? content.faqs.items
      : whatsappFaqItems,
  };

  const getWhatsAppIcon = (index: number) => {
    const icons = [
      <Users key="0" className="w-5 h-5" />,
      <Sliders key="1" className="w-5 h-5" />,
      <Send key="2" className="w-5 h-5" />,
      <Phone key="3" className="w-5 h-5" />,
      <Calendar key="4" className="w-5 h-5" />,
      <FileText key="5" className="w-5 h-5" />,
      <Bot key="6" className="w-5 h-5" />,
      <Code key="7" className="w-5 h-5" />,
      <Smartphone key="8" className="w-5 h-5" />,
    ];
    return icons[index] || <Sparkles key="default" className="w-5 h-5" />;
  };

  const handlePrimaryAuthAction = () => {
    if (isAuthenticated) {
      router.push(ROUTES.Dashboard);
    } else {
      router.push(hero.button_url || ROUTES.SignUp);
    }
  };

  return (
    <div className="relative overflow-hidden bg-white text-slate-900 select-none">
      
      {/* ════════════════ HERO SECTION ════════════════ */}
      <section className="relative pt-6 sm:pt-10 pb-12 sm:pb-16 overflow-hidden bg-white">
        
        {/* Soft Ambient Radial Glow Behind Mockup */}
        <div className="absolute top-1/4 right-5 w-[450px] h-[450px] bg-emerald-400/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-[350px] h-[350px] bg-teal-400/10 rounded-full blur-[90px] pointer-events-none" />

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
                      className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-950 font-bold text-xs tracking-tight shadow-2xs hover:bg-emerald-100/70 transition-all cursor-pointer group"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{hero.badge}</span>
                      <ArrowRight size={13} className="text-emerald-700 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                )}

                {/* Headline with Emerald Gradient Highlight */}
                <h1 className="text-3xl sm:text-4xl lg:text-[46px] xl:text-[52px] font-black text-slate-950 leading-[1.08] tracking-tight mb-5">
                  {hero.title.includes("WhatsApp") ? (
                    <>
                      {hero.title.split("WhatsApp")[0]}
                      <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-700 bg-clip-text text-transparent font-black">
                        WhatsApp
                      </span>
                      {hero.title.split("WhatsApp")[1]}
                    </>
                  ) : (
                    hero.title
                  )}
                </h1>

                {/* Subtitle Description */}
                <p className="text-base sm:text-lg text-slate-600 font-normal leading-relaxed mb-8 max-w-xl">
                  {hero.subtitle}
                </p>

                {/* CTA Buttons Row */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-6 w-full sm:w-auto">
                  <Button
                    onClick={handlePrimaryAuthAction}
                    className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base px-8 py-3.5 h-12 shadow-xl shadow-emerald-600/25 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Zap size={17} className="fill-white" />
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
                        <Check size={14} strokeWidth={3} className="text-emerald-600" />
                        <span>{bullet}</span>
                      </span>
                    ))}
                  </div>
                )}
              </ScrollReveal>
            </div>

            {/* ════════════════ RIGHT COLUMN: SIGNATURE EMERALD SHOWCASE CARD ════════════════ */}
            <div className="lg:col-span-6 w-full flex justify-center lg:justify-end">
              <ScrollReveal variant="scale-up" duration={850} delay={150} className="w-full flex justify-center lg:justify-end">
                <div className="relative w-full max-w-[500px] xl:max-w-[520px] rounded-[28px] sm:rounded-[36px] bg-gradient-to-br from-[#059669] via-[#047857] to-[#022c22] p-4 sm:p-6 lg:p-7 overflow-hidden shadow-2xl shadow-emerald-950/30 border border-emerald-500/30 ring-1 ring-white/10 flex flex-col justify-between text-white select-none group">
                  
                  {/* Background Coordinate Grid Overlay */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0f_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0f_1px,transparent_1px)] bg-[size:28px_28px] pointer-events-none" />

                  {/* Background Ambient Radial Glow */}
                  <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-400/20 rounded-full blur-2xl pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-60 h-60 bg-teal-400/20 rounded-full blur-xl pointer-events-none" />

                  {/* Top Floating Partner Badge & Mint Starburst */}
                  <div className="relative z-10 flex items-center justify-between w-full mb-4">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/70 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold shadow-md">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Official Meta Tech Partner</span>
                    </div>

                    <div className="relative flex items-center gap-1.5">
                      <svg
                        viewBox="0 0 100 100"
                        className="w-7 h-7 text-emerald-300 filter drop-shadow-md hover:rotate-45 transition-transform duration-700"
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
                  <div className="relative z-10 w-full flex items-center justify-center">
                    {hero.side_gif ? (
                      <div className="relative w-full rounded-2xl overflow-hidden shadow-xl border border-white/15 bg-white/95 backdrop-blur-sm p-1.5 group-hover:scale-[1.01] transition-transform duration-500">
                        <Image
                          unoptimized
                          src={getResolvedImageUrl(hero.side_gif)}
                          alt="WhatsApp Official Connection"
                          width={800}
                          height={600}
                          className="w-full h-auto max-h-[440px] sm:max-h-[480px] object-contain rounded-xl"
                        />
                      </div>
                    ) : (
                      <WhatsAppHeroMockup />
                    )}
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
      )}

      {/* ════════════════ COMPARISON TABLE ════════════════ */}
      <ComparisonTable comparison={comparison} primaryColor="#059669" />

      {/* ════════════════ FEATURE SHOWCASE ════════════════ */}
      <FeatureShowcase
        featuresSection={featuresSection}
        activeFeatureIndex={activeFeatureIndex}
        setActiveFeatureIndex={setActiveFeatureIndex}
        imageError={imageError}
        setImageError={setImageError}
        getWhatsAppIcon={getWhatsAppIcon}
      />

      {/* ════════════════ STEP TIMELINE ════════════════ */}
      <StepTimeline stepsSection={stepsSection} primaryColor="#059669" />

      {/* ════════════════ FAQ ACCORDION ════════════════ */}
      <ChannelFAQs
        faqs={faqs}
        primaryColor="#059669"
        badgeGradient="linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)"
      />

      {/* ════════════════ RELATED SEO PAGES ════════════════ */}
      <RelatedPages slug="whatsapp" />

      {/* ════════════════ SALES CTA BANNER ════════════════ */}
      <SalesCTA
        sales={sales}
        isAuthenticated={isAuthenticated}
        primaryColor="#059669"
        router={router}
      />
    </div>
  );
}

