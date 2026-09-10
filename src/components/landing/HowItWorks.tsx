"use client";

import React from "react";
import { PlatformProps } from "../../types/landingPage";
import ScrollReveal from "./ScrollReveal";
import {
  Check,
  ArrowRight,
  Sparkles,
  Zap,
  Smartphone,
  Bot,
  Send,
  ShoppingBag,
  Code2,
  BarChart3,
  CheckCircle2,
} from "lucide-react";

import { getResolvedImageUrl } from "@/src/utils/image";

interface StepCardData {
  step: string;
  tagline: string;
  title: string;
  description: string;
  highlight: string;
}

interface StepCardConfig extends StepCardData {
  image: string;
  imageAlt: string;
  icon: React.ReactNode;
  badge: string;
}

const STEP_CARDS: StepCardConfig[] = [
  {
    step: "01",
    tagline: "CONNECT NUMBER",
    title: "One-Click WhatsApp Business Onboarding",
    description:
      "Connect your WhatsApp Business number directly through official Meta embedded signup. No developer account needed — just a few clicks and you're live.",
    highlight: "Under 2 min Meta verification",
    badge: "Official Meta API",
    image: "/assets/images2/how_it_works_meta_onboarding.png",
    imageAlt: "Meta Business Signup Onboarding",
    icon: <Smartphone className="w-4 h-4 text-emerald-600" />,
  },
  {
    step: "02",
    tagline: "BUILD BOT",
    title: "No-Code Chatbot & Automation Builder",
    description:
      "Design powerful WhatsApp automation flows with a visual drag-and-drop canvas. Set up keyword triggers, button responses, and multi-step conversation logic.",
    highlight: "100+ Pre-built industry templates",
    badge: "Drag & Drop Canvas",
    image: "/assets/images2/how_it_works_chatbot_builder.png",
    imageAlt: "No-Code Chatbot Flow Builder",
    icon: <Bot className="w-4 h-4 text-emerald-600" />,
  },
  {
    step: "03",
    tagline: "LAUNCH BROADCASTS",
    title: "Broadcast Campaigns That Actually Convert",
    description:
      "Send highly targeted WhatsApp campaigns to segmented audiences. Personalize with variables, schedule delivery, and track real-time open and reply rates.",
    highlight: "98% Open rate with zero ban risk",
    badge: "High-Volume Telemetry",
    image: "/assets/images2/how_it_works_broadcast_campaigns.png",
    imageAlt: "Broadcast Campaigns Telemetry",
    icon: <Send className="w-4 h-4 text-emerald-600" />,
  },
  {
    step: "04",
    tagline: "ECOMMERCE SYNC",
    title: "Automate Your Entire Ecommerce Journey",
    description:
      "Sync your store and let Wapzio handle the customer journey — from order confirmations to delivery tracking, abandoned cart recovery, and COD verification.",
    highlight: "Shopify, WooCommerce & custom sync",
    badge: "Automated Commerce",
    image: "/assets/images2/how_it_works_ecommerce_sync.png",
    imageAlt: "Automate Ecommerce Flow",
    icon: <ShoppingBag className="w-4 h-4 text-emerald-600" />,
  },
  {
    step: "05",
    tagline: "CUSTOM INTEGRATIONS",
    title: "Powerful REST API for Developers",
    description:
      "Integrate WhatsApp messaging into your CRM, ERP, or web application with clean, well-documented REST APIs and webhooks for custom automated pipelines.",
    highlight: "Fast Webhooks & 99.99% uptime SLA",
    badge: "Developer Friendly",
    image: "/assets/images2/how_it_works_rest_api.png",
    imageAlt: "Developer REST API Integration",
    icon: <Code2 className="w-4 h-4 text-emerald-600" />,
  },
  {
    step: "06",
    tagline: "TELEMETRY & ROI",
    title: "Real-Time Analytics & Agent Performance",
    description:
      "Track every message, campaign, and conversation with a granular analytics dashboard. Monitor delivery rates, agent response times, and campaign ROI in real time.",
    highlight: "Granular agent & campaign reports",
    badge: "Live Telemetry",
    image: "/assets/images2/how_it_works_analytics_telemetry.png",
    imageAlt: "Real-Time Analytics & Performance Reports",
    icon: <BarChart3 className="w-4 h-4 text-emerald-600" />,
  },
];

const HowItWorks: React.FC<PlatformProps> = ({ data }) => {
  return (
    <section id="how-it-works" className="py-8 sm:py-10 lg:py-12 bg-slate-50/70 select-none overflow-hidden relative border-y border-slate-200/60">
      
      {/* Background Architectural Coordinate Grid Lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000008_1px,transparent_1px),linear-gradient(to_bottom,#00000008_1px,transparent_1px)] bg-[size:36px_36px] pointer-events-none" />

      {/* Ambient Radial Glows */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-teal-400/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <ScrollReveal variant="fade-up" duration={800}>
          <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-100/70 border border-emerald-200/80 text-emerald-900 text-xs font-bold uppercase tracking-wider mb-4 shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>{data?.badge || "HOW IT WORKS"}</span>
            </div>
            
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight uppercase leading-[1.08] mb-4">
              {data?.title || "Go Live in Minutes, Not Months"}
            </h2>
            
            <p className="text-slate-500 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto font-normal">
              {data?.description ||
                "Automate customer chats, deploy AI voice call agents, broadcast personalized campaigns, and manage team workflows on the official WhatsApp Business platform."}
            </p>
          </div>
        </ScrollReveal>

        {/* 6-Card Responsive Grid (3 per row on desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {STEP_CARDS.map((card, idx) => {
            const cmsItem = data?.items?.[idx];
            const title = cmsItem?.title || card.title;
            const description = cmsItem?.description || card.description;
            const rawImage = cmsItem?.image;
            const cardImage =
              rawImage &&
              typeof rawImage === "string" &&
              !rawImage.toLowerCase().includes("default") &&
              !rawImage.includes("1000") &&
              !rawImage.includes("550")
                ? getResolvedImageUrl(rawImage)
                : card.image;

            return (
              <ScrollReveal key={card.step} variant="card" delay={(idx % 3) * 120} duration={800}>
                <div className="group relative flex flex-col justify-between bg-white rounded-[32px] p-6 sm:p-7 border border-slate-200 shadow-sm hover:shadow-2xl hover:shadow-emerald-950/10 hover:border-emerald-400 hover:-translate-y-1.5 transition-all duration-300 h-full overflow-hidden">
                  
                  {/* Subtle Card Header Gradient Glow on Hover */}
                  <div className="absolute top-0 right-0 w-36 h-36 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/15 transition-all duration-500 pointer-events-none" />

                  {/* Top Step Number Badge */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider group-hover:bg-emerald-50 group-hover:text-emerald-700 transition-colors">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {card.step}
                    </span>
                  </div>

                  {/* Visual Showcase Box with Grid */}
                  <div className="relative w-full h-[200px] sm:h-[220px] rounded-2xl overflow-hidden bg-gradient-to-br from-[#059669] via-[#047857] to-[#022c22] border border-emerald-500/30 p-2.5 flex items-center justify-center transition-all duration-300 group-hover:border-emerald-400/60 group-hover:shadow-xl group-hover:shadow-emerald-950/20 mb-5 shadow-md shadow-emerald-950/10">
                    {/* Background Coordinate Grid Pattern */}
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff18_1px,transparent_1px),linear-gradient(to_bottom,#ffffff18_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />
                    
                    {/* Ambient Radial Glow */}
                    <div className="absolute top-0 right-0 w-28 h-28 bg-emerald-300/20 rounded-full blur-xl pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-teal-300/15 rounded-full blur-lg pointer-events-none" />

                    <img
                      src={cardImage}
                      alt={card.imageAlt}
                      className="relative z-10 w-full h-full object-contain object-center rounded-xl transition-transform duration-500 group-hover:scale-[1.03]"
                      onError={(e) => {
                        e.currentTarget.src = card.image;
                      }}
                    />

                    {/* Floating Feature Badge */}
                    <div className="absolute top-3 right-3 z-20">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-bold shadow-md border border-white/20">
                        <Zap size={10} className="fill-amber-400 text-amber-400" />
                        {card.badge}
                      </span>
                    </div>
                  </div>

                  {/* Text Content Area */}
                  <div className="flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      {/* Card Title */}
                      <h3 className="text-lg sm:text-[19px] font-black text-slate-950 tracking-tight leading-snug mb-2 group-hover:text-emerald-950 transition-colors">
                        {title}
                      </h3>
                      
                      {/* Card Description */}
                      <p className="text-slate-500 text-xs sm:text-[13.5px] leading-relaxed font-normal">
                        {description}
                      </p>
                    </div>

                    {/* Bottom Highlight Pill & Action */}
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                      <div className="inline-flex items-center gap-1.5 text-slate-700 font-bold">
                        <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                        <span className="truncate text-[12px]">{card.highlight}</span>
                      </div>

                      <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center shrink-0 text-slate-400 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                        <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  </div>

                </div>
              </ScrollReveal>
            );
          })}
        </div>

      </div>
    </section>
  );
};

export default HowItWorks;


