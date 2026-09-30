"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { FeaturesProps } from "../../types/landingPage";
import {
  CreditCard,
  Wifi,
  Bot,
  Send,
  PhoneCall,
  Inbox,
  ShoppingBag,
  Target,
  Sparkles,
  CheckCircle2,
  Check,
  Mic,
  MicOff,
  MessageSquare,
  Users,
  Megaphone,
  ArrowLeft,
  ArrowRight,
  Headphones,
  Volume2,
  Phone,
  PhoneIncoming,
  Clock,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Zap,
  TrendingUp,
  Package,
  Truck,
  RotateCcw,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Sliders,
  DollarSign,
  ShoppingCart,
  Layers,
  ArrowUpRight,
  Smartphone,
  MousePointerClick,
  UserCheck,
  Calendar,
  Menu,
  SlidersHorizontal,
  Tag,
  Settings,
  ArrowLeftRight,
  Database,
  Globe,
  Video,
  Smile,
  Paperclip,
  Camera
} from "lucide-react";

function WhatsAppBrandIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.888 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

import ScrollReveal from "./ScrollReveal";

const Features: React.FC<FeaturesProps> = ({ data }) => {
  return (
    <section id="features" className="py-8 sm:py-10 lg:py-12 bg-[#f8f9fb]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <ScrollReveal variant="fade-up" duration={800}>
          <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10">
            <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/60 mb-3">
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                {data?.badge || "EVERYTHING FEATURES"}
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight uppercase leading-tight mb-4">
              {data?.title || "Everything Your Business Needs to Win on WhatsApp"}
            </h2>
            <p className="text-slate-500 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
              {data?.description ||
                "From AI automation to deep ecommerce integrations — Wapzio gives your team the tools to convert, retain, and delight customers at scale."}
            </p>
          </div>
        </ScrollReveal>

        {/* 2-Column Cards Grid (All 6 Features) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-stretch">
          
          {/* ──── FEATURE 1: AI-POWERED CHATBOT BUILDER ──── */}
          <ScrollReveal variant="card" delay={0} duration={850} className="h-full">
            <div className="h-full bg-white rounded-[32px] sm:rounded-[40px] border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-500 p-4 sm:p-8 lg:p-10 flex flex-col justify-between overflow-hidden relative group">
              <div className="mb-4 sm:mb-6">
                <h3 className="text-2xl sm:text-3xl lg:text-[32px] font-black text-slate-950 uppercase tracking-[-0.03em] leading-[1.1] mb-2.5 min-h-0 sm:min-h-[64px] flex items-center">
                  AI-POWERED CHATBOT BUILDER
                </h3>
                <p className="text-slate-500 text-sm sm:text-base leading-relaxed max-w-xl font-normal min-h-0 sm:min-h-[66px]">
                  Build intelligent bots without code using our visual{" "}
                  <Link href="/product/automation_builder" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
                    WhatsApp chatbot builder
                  </Link>{" "}
                  and full-funnel{" "}
                  <Link href="/whatsapp-automation" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
                    WhatsApp automation
                  </Link>
                  . Qualify leads, answer FAQs, and guide users 24/7.
                </p>
              </div>

              {/* Visual Mockup */}
              <div className="w-full mt-auto">
                <AnimatedChatbotMockup />
              </div>
            </div>
          </ScrollReveal>

          {/* ──── FEATURE 2: BROADCAST CAMPAIGNS & RETARGETING ──── */}
          <ScrollReveal variant="card" delay={150} duration={850} className="h-full">
            <div className="h-full bg-white rounded-[32px] sm:rounded-[40px] border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-500 p-4 sm:p-8 lg:p-10 flex flex-col justify-between overflow-hidden relative group">
              <div className="mb-4 sm:mb-6">
                <h3 className="text-2xl sm:text-3xl lg:text-[32px] font-black text-slate-950 uppercase tracking-[-0.03em] leading-[1.1] mb-2.5 min-h-0 sm:min-h-[64px] flex items-center">
                  BROADCAST CAMPAIGNS &amp; RETARGETING
                </h3>
                <p className="text-slate-500 text-sm sm:text-base leading-relaxed max-w-xl font-normal min-h-0 sm:min-h-[66px]">
                  Send high-converting campaigns with official{" "}
                  <Link href="/product/broadcast_bulk_messages" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
                    WhatsApp broadcast software
                  </Link>{" "}
                  to segmented lists. Schedule messages, automate follow-ups, and track conversions in real-time.
                </p>
              </div>

              {/* Visual Mockup */}
              <div className="w-full mt-auto">
                <AnimatedBroadcastMockup />
              </div>
            </div>
          </ScrollReveal>

          {/* ──── FEATURE 3: AI VOICE CALL AGENT (24/7 CALLING) ──── */}
          <ScrollReveal variant="card" delay={0} duration={850} className="h-full">
            <div className="h-full bg-white rounded-[32px] sm:rounded-[40px] border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-500 p-4 sm:p-8 lg:p-10 flex flex-col justify-between overflow-hidden relative group">
              <div className="mb-4 sm:mb-6">
                <h3 className="text-2xl sm:text-3xl lg:text-[32px] font-black text-slate-950 uppercase tracking-[-0.03em] leading-[1.1] mb-2.5 min-h-0 sm:min-h-[64px] flex items-center">
                  AI VOICE CALL AGENT (24/7 CALLING)
                </h3>
                <p className="text-slate-500 text-sm sm:text-base leading-relaxed max-w-xl font-normal min-h-0 sm:min-h-[66px]">
                  Automate inbound and outbound phone calls with human-like voice callers paired with an{" "}
                  <Link href="/ai-whatsapp-agent" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
                    AI WhatsApp agent
                  </Link>
                  . Qualify leads and book appointments automatically over phone and chat.
                </p>
              </div>

              {/* Visual Mockup */}
              <div className="w-full mt-auto">
                <AnimatedVoiceCallMockup />
              </div>
            </div>
          </ScrollReveal>

          {/* ──── FEATURE 4: OMNICHANNEL SHARED TEAM INBOX ──── */}
          <ScrollReveal variant="card" delay={150} duration={850} className="h-full">
            <div className="h-full bg-white rounded-[32px] sm:rounded-[40px] border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-500 p-4 sm:p-8 lg:p-10 flex flex-col justify-between overflow-hidden relative group">
              <div className="mb-4 sm:mb-6">
                <h3 className="text-2xl sm:text-3xl lg:text-[32px] font-black text-slate-950 uppercase tracking-[-0.03em] leading-[1.1] mb-2.5 min-h-0 sm:min-h-[64px] flex items-center">
                  OMNICHANNEL SHARED TEAM INBOX
                </h3>
                <p className="text-slate-500 text-sm sm:text-base leading-relaxed max-w-xl font-normal min-h-0 sm:min-h-[66px]">
                  Unify WhatsApp, Instagram, and Facebook into a collaborative{" "}
                  <Link href="/product/shared_team_inbox" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
                    WhatsApp shared team inbox
                  </Link>{" "}
                  powered by an integrated{" "}
                  <Link href="/whatsapp-crm" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
                    WhatsApp CRM
                  </Link>
                  . Assign chats to agents and resolve queries 3x faster.
                </p>
              </div>

              {/* Visual Mockup */}
              <div className="w-full mt-auto">
                <AnimatedTeamInboxMockup />
              </div>
            </div>
          </ScrollReveal>

          {/* ──── FEATURE 5: SHOPIFY & ECOMMERCE AUTOMATION ──── */}
          <ScrollReveal variant="card" delay={0} duration={850} className="h-full">
            <div className="h-full bg-white rounded-[32px] sm:rounded-[40px] border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-500 p-4 sm:p-8 lg:p-10 flex flex-col justify-between overflow-hidden relative group">
              <div className="mb-4 sm:mb-6">
                <h3 className="text-2xl sm:text-3xl lg:text-[32px] font-black text-slate-950 uppercase tracking-[-0.03em] leading-[1.1] mb-2.5 min-h-0 sm:min-h-[64px] flex items-center">
                  SHOPIFY &amp; ECOMMERCE AUTOMATION
                </h3>
                <p className="text-slate-500 text-sm sm:text-base leading-relaxed max-w-xl font-normal min-h-0 sm:min-h-[66px]">
                  Sync your store to recover abandoned carts, send automated order updates, deliver tracking links, and drive repeat purchases directly inside WhatsApp.
                </p>
              </div>

              {/* Visual Mockup */}
              <div className="w-full mt-auto">
                <AnimatedShopifyEcommerceMockup />
              </div>
            </div>
          </ScrollReveal>

          {/* ──── FEATURE 6: CLICK-TO-WHATSAPP (CTWA) ADS &amp; LEAD CAPTURE ──── */}
          <ScrollReveal variant="card" delay={150} duration={850} className="h-full">
            <div className="h-full bg-white rounded-[32px] sm:rounded-[40px] border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-500 p-4 sm:p-8 lg:p-10 flex flex-col justify-between overflow-hidden relative group">
              <div className="mb-4 sm:mb-6">
                <h3 className="text-2xl sm:text-3xl lg:text-[32px] font-black text-slate-950 uppercase tracking-[-0.03em] leading-[1.1] mb-2.5 min-h-0 sm:min-h-[64px] flex items-center">
                  CLICK-TO-WHATSAPP (CTWA) ADS &amp; LEAD CAPTURE
                </h3>
                <p className="text-slate-500 text-sm sm:text-base leading-relaxed max-w-xl font-normal min-h-0 sm:min-h-[66px]">
                  Convert Instagram &amp; Facebook ad traffic straight into 1-on-1 WhatsApp conversations. Capture phone numbers instantly and auto-engage prospects with tailored offer sequences.
                </p>
              </div>

              {/* Visual Mockup */}
              <div className="w-full mt-auto">
                <AnimatedCTWAMockup />
              </div>
            </div>
          </ScrollReveal>

        </div>
      </div>
    </section>
  );
};


function AnimatedChatbotMockup() {
  const [phase, setPhase] = React.useState<number>(0); // 0: reset, 1: user sends, 2: bot typing, 3: bot options, 4: user clicks demo, 5: link sent, 6: hold
  const [selectedBranch, setSelectedBranch] = React.useState<"yes" | "no">("yes");
  const [isPaused, setIsPaused] = React.useState(false);
  const [userCheckmarks, setUserCheckmarks] = React.useState<"single" | "double">("single");

  // Realistic sequenced WhatsApp conversation loop
  React.useEffect(() => {
    if (isPaused) return;

    let timer: NodeJS.Timeout;
    if (phase === 0) {
      // Start empty/reset, transition to user sending message
      timer = setTimeout(() => {
        setPhase(1);
        setUserCheckmarks("single");
      }, 500);
    } else if (phase === 1) {
      // User message arrives, checkmark turns blue after 600ms, then typing begins
      const checkTimer = setTimeout(() => setUserCheckmarks("double"), 600);
      timer = setTimeout(() => {
        setPhase(2);
      }, 1400);
      return () => {
        clearTimeout(checkTimer);
        clearTimeout(timer);
      };
    } else if (phase === 2) {
      // Bot is typing... for 1.4s then delivers Greeting + Buttons
      timer = setTimeout(() => {
        setPhase(3);
      }, 1400);
    } else if (phase === 3) {
      // Buttons displayed, simulated pause before user taps "Book Live Demo"
      timer = setTimeout(() => {
        setPhase(4);
      }, 1600);
    } else if (phase === 4) {
      // User taps "Book Live Demo", branch activates, then link message drops
      timer = setTimeout(() => {
        setPhase(5);
      }, 1200);
    } else if (phase === 5) {
      // Final booking link shown, hold on full complete state
      timer = setTimeout(() => {
        setPhase(6);
      }, 800);
    } else if (phase === 6) {
      // Hold complete screen for 3.5s then restart loop
      timer = setTimeout(() => {
        setPhase(0);
      }, 3800);
    }

    return () => clearTimeout(timer);
  }, [phase, isPaused]);

  return (
    <div className="relative w-full rounded-[28px] bg-gradient-to-b from-[#f8fafc] via-[#f0fdf4]/25 to-[#f8fafc] border border-slate-100 p-4 sm:p-5 h-[450px] sm:h-[470px] flex flex-col justify-between overflow-hidden shadow-xs select-none">
      
      {/* Top Bar: Official Wapzio Wordmark Logo & Builder Badge */}
      <div className="flex items-center justify-between border-b border-slate-200/70 pb-2 mb-2 z-20">
        <div className="flex items-center gap-2.5">
          <img
            src="/assets/logos/wapzio_wordmark.png"
            alt="Wapzio"
            className="h-5 sm:h-6 w-auto object-contain"
          />
          <div className="hidden sm:flex items-center gap-1 pl-2.5 border-l border-slate-200 text-[10px] font-bold text-slate-700">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Visual Flow Builder</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPaused(!isPaused)}
            className="text-[9.5px] font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 px-2.5 py-0.5 rounded-full shadow-2xs transition-colors cursor-pointer flex items-center gap-1"
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isPaused ? 'bg-amber-400' : 'bg-emerald-500 animate-ping'}`} />
            <span>{isPaused ? "▶ Resume" : "❚❚ Live Preview"}</span>
          </button>
        </div>
      </div>

      {/* Main Builder Canvas: 2 Columns */}
      <div className="relative w-full flex-1 grid grid-cols-1 md:grid-cols-12 gap-3 items-center py-1">
        
        {/* Background Grid Pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:14px_14px] opacity-35 pointer-events-none" />

        {/* ── LEFT COLUMN: Animated Visual Flow Builder (Canvas Nodes) ── */}
        <div className="hidden sm:flex md:col-span-7 flex-col gap-2 z-10 pr-0 md:pr-1">
          
          {/* Node 1: Trigger / Start */}
          <div
            onClick={() => { setPhase(1); }}
            className={`p-2.5 rounded-xl border transition-all duration-300 cursor-pointer ${
              phase >= 1
                ? "bg-emerald-50/90 border-emerald-500 shadow-xs ring-1 ring-emerald-500/20 scale-[1.01]"
                : "bg-white border-slate-200/80 hover:border-slate-300 shadow-2xs"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`w-5 h-5 rounded-md text-white flex items-center justify-center text-[10px] font-bold shadow-xs transition-colors ${
                  phase >= 1 ? "bg-emerald-500" : "bg-slate-400"
                }`}>
                  ⚡
                </span>
                <span className="text-[11px] font-bold text-slate-900">Trigger: User sends &quot;Hi&quot;</span>
              </div>
              {phase === 1 ? (
                <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-full animate-pulse">
                  Triggered
                </span>
              ) : phase > 1 ? (
                <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">
                  ✓ Done
                </span>
              ) : (
                <span className="text-[9px] font-medium text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded-full">
                  Waiting
                </span>
              )}
            </div>
          </div>

          {/* Connecting Connector Line */}
          <div className="flex justify-center -my-1">
            <div className={`w-0.5 h-2.5 transition-colors duration-500 ${phase >= 2 ? "bg-emerald-500" : "bg-slate-300"}`} />
          </div>

          {/* Node 2: Send Interactive Question */}
          <div
            onClick={() => { setPhase(3); }}
            className={`p-2.5 rounded-xl border transition-all duration-300 cursor-pointer ${
              phase >= 2 && phase < 4
                ? "bg-blue-50/90 border-blue-500 shadow-xs ring-1 ring-blue-500/20 scale-[1.01]"
                : phase >= 4
                ? "bg-emerald-50/70 border-emerald-400 shadow-xs"
                : "bg-white border-slate-200/80 hover:border-slate-300 shadow-2xs opacity-75"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`w-5 h-5 rounded-md text-white flex items-center justify-center shadow-xs transition-colors ${
                  phase >= 2 ? "bg-blue-500" : "bg-slate-400"
                }`}>
                  <MessageSquare className="w-3 h-3 stroke-[2.2]" />
                </span>
                <div>
                  <span className="text-[11px] font-bold text-slate-900 block">Ask: &quot;Need a Free Demo?&quot;</span>
                  <span className="text-[9px] text-slate-500">Interactive quick-reply buttons</span>
                </div>
              </div>
              {phase === 2 ? (
                <span className="text-[9px] font-bold text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded-full animate-pulse">
                  Typing...
                </span>
              ) : phase >= 3 ? (
                <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-full">
                  ✓ Sent
                </span>
              ) : (
                <span className="text-[9px] font-medium text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded-full">
                  Step 2
                </span>
              )}
            </div>
          </div>

          {/* Branching Logic Connectors */}
          <div className="flex items-center justify-around px-8 -my-1">
            <div className={`w-0.5 h-2.5 transition-colors duration-500 ${phase >= 4 ? "bg-emerald-500" : "bg-slate-300"}`} />
            <div className="w-0.5 h-2.5 bg-slate-300" />
          </div>

          {/* Node 3: If Condition / Branching */}
          <div className="grid grid-cols-2 gap-2">
            {/* Branch YES */}
            <div
              onClick={() => {
                setSelectedBranch("yes");
                setPhase(4);
              }}
              className={`p-2 rounded-xl border text-left transition-all duration-300 cursor-pointer ${
                phase >= 4 && selectedBranch === "yes"
                  ? "bg-emerald-50 border-emerald-500 ring-1 ring-emerald-500/30 shadow-xs scale-[1.01]"
                  : "bg-white border-slate-200/80 opacity-80"
              }`}
            >
              <div className="flex items-center justify-between gap-1 mb-1">
                <div className="flex items-center gap-1 min-w-0">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${phase >= 4 ? "bg-emerald-500 animate-ping" : "bg-slate-300"}`} />
                  <span className="text-[10px] font-black text-emerald-950 uppercase tracking-tight truncate">
                    If: &quot;Yes&quot;
                  </span>
                </div>
                {phase >= 5 && (
                  <span className="text-[7.5px] font-bold text-emerald-700 bg-emerald-100/90 px-1.5 py-0.2 rounded-full shrink-0">
                    ✓ Action
                  </span>
                )}
              </div>
              <div className="text-[8.5px] text-slate-600 leading-tight flex items-center gap-1">
                <span>📅</span>
                <span className="truncate font-medium">Auto-send Demo Link</span>
              </div>
            </div>

            {/* Branch NO */}
            <div
              onClick={() => {
                setSelectedBranch("no");
              }}
              className={`p-2 rounded-xl border text-left transition-all duration-300 cursor-pointer ${
                phase >= 4 && selectedBranch === "no"
                  ? "bg-amber-50 border-amber-500 ring-1 ring-amber-500/30 shadow-xs scale-[1.01]"
                  : "bg-white border-slate-200/80 opacity-60"
              }`}
            >
              <div className="flex items-center gap-1 mb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                <span className="text-[10px] font-black text-slate-700 uppercase tracking-tight truncate">
                  If: &quot;No&quot;
                </span>
              </div>
              <div className="text-[8.5px] text-slate-600 leading-tight flex items-center gap-1">
                <span>📄</span>
                <span className="truncate font-medium">Send Catalog PDF</span>
              </div>
            </div>
          </div>

        </div>

        {/* ── RIGHT COLUMN: Live WhatsApp Chat Mobile Preview (Realistic Smartphone Frame) ── */}
        <div className="md:col-span-5 flex justify-center z-10">
          <div className="w-full max-w-[260px] sm:max-w-[275px] bg-[#0c1317] text-white rounded-[36px] border-[4px] border-slate-700/80 shadow-[0_20px_50px_rgba(0,0,0,0.35)] ring-1 ring-white/15 p-1 flex flex-col justify-between items-center overflow-hidden transition-all duration-300 hover:scale-[1.02]">
            
            {/* Phone Top Speaker & Dynamic Island Status Bar */}
            <div className="w-full bg-[#1f2c34] px-3 pt-1.5 pb-1 flex items-center justify-between text-[7.5px] text-slate-300 font-mono rounded-t-[30px] border-b border-white/5 select-none">
              <span className="font-bold text-white tracking-tight">9:41</span>
              {/* Dynamic Island / Camera Notch */}
              <div className="w-14 h-2.5 bg-black rounded-full flex items-center justify-end pr-1 shadow-inner">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0a192f] border border-white/20" />
              </div>
              <div className="flex items-center gap-1">
                <span className="text-[7px] font-bold text-slate-300">5G</span>
                <span className="w-2.5 h-1.5 rounded-[2px] border border-slate-300 p-[0.5px] flex items-center">
                  <span className="w-full h-full bg-[#25d366] rounded-[0.5px]" />
                </span>
              </div>
            </div>

            {/* WhatsApp App Bar with Actions */}
            <div className="w-full bg-[#202c33] px-2 py-2 flex items-center justify-between border-b border-white/5 select-none">
              <div className="flex items-center gap-1.5 min-w-0">
                <ArrowLeft className="w-3.5 h-3.5 text-[#aebac1] cursor-pointer hover:text-white shrink-0" />
                <div className="relative shrink-0">
                  <div className="w-6 h-6 rounded-full bg-[#00a884] text-white flex items-center justify-center font-bold text-[10px] shadow-xs">
                    W
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-[#25d366] ring-1 ring-[#202c33]" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10.5px] font-bold text-[#e9edef] flex items-center gap-0.5 leading-tight whitespace-nowrap">
                    <span>Wapzio AI</span>
                    <span className="text-[8.5px] text-[#00a884] font-bold">✓</span>
                  </div>
                  <div className="text-[8px] text-[#25d366] font-medium leading-tight whitespace-nowrap">
                    {phase === 2 ? "typing..." : "online"}
                  </div>
                </div>
              </div>

              {/* Action Icons */}
              <div className="flex items-center gap-2 text-[#aebac1] shrink-0 ml-auto pl-1">
                <Video className="w-3.5 h-3.5 hover:text-white cursor-pointer transition-colors" />
                <Phone className="w-3 h-3 hover:text-white cursor-pointer transition-colors" />
                <MoreVertical className="w-3.5 h-3.5 hover:text-white cursor-pointer transition-colors" />
              </div>
            </div>

            {/* Chat Messages Body with WhatsApp Wallpaper Texture (No Scrollbars) */}
            <div className="w-full h-[215px] sm:h-[225px] p-2 space-y-1 bg-[#0b141a] [background-image:radial-gradient(#1f2c34_1px,transparent_1px)] [background-size:10px_10px] flex flex-col justify-start text-[10px] overflow-hidden shrink-0">
              
              {/* Message 1: User Outgoing Message */}
              <div className={`self-end bg-[#005c4b] text-white px-2 py-1 rounded-xl rounded-tr-xs max-w-[90%] shadow-sm transition-all duration-300 ease-out transform ${
                phase >= 1 
                  ? "opacity-100 translate-y-0 scale-100" 
                  : "opacity-0 translate-y-2 scale-95 pointer-events-none"
              }`}>
                <p className="text-[8.5px] leading-tight font-normal text-[#e9edef]">
                  Hi! I want to automate my WhatsApp sales
                </p>
                <div className="flex items-center justify-end gap-1 mt-0.5">
                  <span className="text-[6.5px] text-emerald-200/80 font-medium">10:42 AM</span>
                  <span className={`text-[7px] font-bold transition-colors duration-300 ${
                    userCheckmarks === "double" ? "text-[#53bdeb]" : "text-emerald-300/70"
                  }`}>
                    {userCheckmarks === "double" ? "✓✓" : "✓"}
                  </span>
                </div>
              </div>

              {/* Typing indicator between Msg 1 and Msg 2 */}
              {phase === 2 && (
                <div className="self-start bg-[#202c33] text-slate-400 px-2 py-0.5 rounded-full text-[7.5px] flex items-center gap-1 animate-fadeIn shadow-xs">
                  <span className="flex items-center gap-0.5">
                    <span className="w-1 h-1 rounded-full bg-[#00a884] animate-bounce" />
                    <span className="w-1 h-1 rounded-full bg-[#00a884] animate-bounce [animation-delay:0.15s]" />
                    <span className="w-1 h-1 rounded-full bg-[#00a884] animate-bounce [animation-delay:0.3s]" />
                  </span>
                  <span className="text-[7px] text-[#25d366] font-medium">typing...</span>
                </div>
              )}

              {/* Message 2: Bot Interactive Greeting & Action Chips */}
              <div className={`self-start bg-[#202c33] text-[#e9edef] p-1.5 rounded-xl rounded-tl-xs max-w-[95%] shadow-sm space-y-1 transition-all duration-300 ease-out transform ${
                phase >= 3 
                  ? "opacity-100 translate-y-0 scale-100" 
                  : "opacity-0 translate-y-2 scale-95 pointer-events-none"
              }`}>
                <p className="text-[8.5px] font-normal leading-tight text-[#e9edef]">
                  Welcome to Wapzio! 🚀 Would you like a live 1-on-1 demo or our brochure?
                </p>
                
                {/* Interactive Action Buttons */}
                <div className="flex flex-col gap-0.5 pt-0.5 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBranch("yes");
                      setPhase(4);
                    }}
                    className={`w-full py-0.5 px-1.5 rounded text-[7.5px] font-bold flex items-center justify-center gap-1 transition-all duration-200 cursor-pointer ${
                      phase >= 4
                        ? "bg-[#00a884] text-white shadow-xs scale-[1.01]"
                        : "bg-[#111b21] hover:bg-[#111b21]/80 text-[#00a884] border border-[#00a884]/40"
                    }`}
                  >
                    <span>🎯</span>
                    <span>Book Live Demo</span>
                    {phase >= 4 && <span className="text-[7.5px] font-bold text-white ml-0.5">✓</span>}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBranch("no");
                      setPhase(4);
                    }}
                    className="w-full py-0.5 px-1.5 rounded text-[7.5px] font-medium bg-[#111b21] text-[#aebac1] border border-white/10 flex items-center justify-center gap-1 hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <span>📄</span>
                    <span>Download PDF Brochure</span>
                  </button>
                </div>
                <span className="text-[6.5px] text-[#8696a0] block text-right mt-0.2">10:42 AM</span>
              </div>

              {/* Message 3: Automated Link Dispatch with Rich Card Preview */}
              <div className={`self-start bg-[#202c33] text-[#e9edef] p-1.5 rounded-xl rounded-tl-xs max-w-[95%] shadow-sm space-y-0.5 transition-all duration-300 ease-out transform ${
                phase >= 5 
                  ? "opacity-100 translate-y-0 scale-100" 
                  : "opacity-0 translate-y-2 scale-95 pointer-events-none"
              }`}>
                <p className="text-[8px] leading-tight text-[#e9edef] font-normal">
                  ⚡ Instant booking link sent! Pick your slot:
                </p>
                <div className="mt-0.5 p-1 bg-[#111b21] rounded-md border border-white/10 flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded bg-[#00a884]/20 text-[#00a884] flex items-center justify-center text-[9px] shrink-0">
                    📅
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[7.5px] font-bold text-white block truncate">Live 1-on-1 Strategy Session</span>
                    <a
                      href="#book"
                      onClick={(e) => e.preventDefault()}
                      className="text-[6.5px] text-[#53bdeb] underline font-mono truncate block hover:text-[#0284c7]"
                    >
                      wapzio.com/book/demo
                    </a>
                  </div>
                </div>
                <span className="text-[6.5px] text-[#8696a0] block text-right mt-0.2">10:42 AM</span>
              </div>
            </div>

            {/* WhatsApp Bottom Input Bar with Attachments */}
            <div className="w-full bg-[#202c33] px-2 py-1 flex items-center gap-1 border-t border-white/5 text-slate-400 shrink-0 select-none">
              <Smile className="w-3 h-3 hover:text-slate-200 cursor-pointer shrink-0" />
              <div className="flex-1 bg-[#111b21] rounded-full px-2 py-0.5 text-[7px] text-[#8696a0] flex items-center justify-between">
                <span>{phase === 0 ? "Typing..." : "Type a message..."}</span>
                {phase === 0 && <span className="w-1 h-2 bg-emerald-400 animate-pulse" />}
              </div>
              <Paperclip className="w-2.5 h-2.5 hover:text-slate-200 cursor-pointer shrink-0 rotate-45" />
              <button
                type="button"
                onClick={() => setPhase(1)}
                className={`w-4.5 h-4.5 rounded-full text-white flex items-center justify-center text-[7.5px] shadow-sm shrink-0 cursor-pointer transition-all ${
                  phase === 0 ? "bg-[#00a884] scale-110 shadow-emerald-500/50" : "bg-[#00a884] hover:bg-[#00a884]/90"
                }`}
              >
                ➤
              </button>
            </div>

            {/* Bottom iOS Home Indicator Bar */}
            <div className="w-full flex justify-center py-1 bg-[#1f2c34] rounded-b-[30px]">
              <div className="w-16 h-0.5 bg-white/35 rounded-full" />
            </div>

          </div>
        </div>

      </div>

      {/* Bottom Live Analytics Strip */}
      <div className="flex items-center justify-between pt-2.5 mt-2 border-t border-slate-200/70 text-[10px] sm:text-[11px] text-slate-500 font-medium z-20">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <strong className="text-slate-900">100%</strong> No-Code Visual Builder
        </span>
        <span className="hidden sm:inline">
          <strong className="text-slate-900">&lt; 0.2s</strong> Instant AI Response
        </span>
        <span className="flex items-center gap-1 text-emerald-700 font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Status: {phase >= 5 ? "Lead Converted 🎯" : phase >= 1 ? "Flow Executing ⚡" : "Ready"}
        </span>
      </div>

    </div>
  );
}

function AnimatedBroadcastMockup() {
  const [broadcastStep, setBroadcastStep] = React.useState(1);
  const [sentCount, setSentCount] = React.useState(1523);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setBroadcastStep((prev) => {
        if (prev === 1) {
          setSentCount((c) => c + 14);
          return 2;
        }
        if (prev === 2) return 3;
        return 1;
      });
    }, 2400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-full rounded-[28px] bg-gradient-to-b from-[#f8fafc] via-[#f0fdf4]/25 to-[#f8fafc] border border-slate-100 p-4 sm:p-5 h-[450px] sm:h-[470px] flex flex-col justify-between overflow-hidden shadow-xs select-none">
      
      {/* Top Bar: Wapzio Wordmark Logo & Status */}
      <div className="flex items-center justify-between border-b border-slate-200/70 pb-3 mb-2 z-20">
        <div className="flex items-center gap-3">
          <img
            src="/assets/logos/wapzio_wordmark.png"
            alt="Wapzio"
            className="h-6 sm:h-7 w-auto object-contain"
          />
          <div className="hidden sm:flex items-center gap-1.5 pl-3 border-l border-slate-200 text-[11px] font-bold text-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>High-Speed Broadcast Engine</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] sm:text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-3 py-1 rounded-full flex items-center gap-1.5 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            Broadcasting to Opt-in Lists
          </span>
        </div>
      </div>

      {/* Main Broadcast Network Graphic */}
      <div className="relative w-full flex-1 flex items-center justify-center py-4 min-h-[300px]">
        
        {/* SVG Curved Connecting Lines from Avatars to Center Box */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" viewBox="0 0 400 300" fill="none" preserveAspectRatio="none">
          <defs>
            <linearGradient id="broadcastLineLeft" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id="broadcastLineRight" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.45" />
            </linearGradient>
          </defs>

          {/* Line 1: Top-Left Avatar -> Center Box */}
          <path d="M 65 35 Q 95 55 125 75" stroke="url(#broadcastLineLeft)" strokeWidth="2" strokeDasharray="4 4" className="animate-pulse" />
          <circle cx="65" cy="35" r="3" fill="#10b981" />

          {/* Line 2: Mid-Left Avatar -> Center Box */}
          <path d="M 40 145 Q 85 145 125 145" stroke="url(#broadcastLineLeft)" strokeWidth="2" strokeDasharray="4 4" className="animate-pulse" />
          <circle cx="40" cy="145" r="3" fill="#10b981" />

          {/* Line 3: Bottom-Left Avatar -> Center Box */}
          <path d="M 65 255 Q 95 235 125 215" stroke="url(#broadcastLineLeft)" strokeWidth="2" strokeDasharray="4 4" className="animate-pulse" />
          <circle cx="65" cy="255" r="3" fill="#10b981" />

          {/* Line 4: Top-Right Avatar -> Center Box */}
          <path d="M 335 35 Q 305 55 275 75" stroke="url(#broadcastLineRight)" strokeWidth="2" strokeDasharray="4 4" className="animate-pulse" />
          <circle cx="335" cy="35" r="3" fill="#10b981" />

          {/* Line 5: Mid-Right Avatar -> Center Box */}
          <path d="M 360 145 Q 315 145 275 145" stroke="url(#broadcastLineRight)" strokeWidth="2" strokeDasharray="4 4" className="animate-pulse" />
          <circle cx="360" cy="145" r="3" fill="#10b981" />

          {/* Line 6: Bottom-Right Avatar -> Center Box */}
          <path d="M 335 255 Q 305 235 275 215" stroke="url(#broadcastLineRight)" strokeWidth="2" strokeDasharray="4 4" className="animate-pulse" />
          <circle cx="335" cy="255" r="3" fill="#10b981" />
        </svg>

        {/* Soft Radial Background Wave */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[320px] h-[320px] rounded-full border border-emerald-500/15 animate-ping opacity-25" />
          <div className="w-[240px] h-[240px] rounded-full border border-emerald-500/20" />
          <div className="w-[160px] h-[160px] rounded-full bg-emerald-500/5 blur-xl" />
        </div>

        {/* ── Surround Recipient Avatar 1 (Top Left) ── */}
        <div className="absolute top-2 left-6 sm:left-10 flex items-center gap-1.5 z-10 transition-transform duration-500 hover:scale-110">
          <div className="relative">
            <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full border-2 overflow-hidden bg-slate-100 shadow-md transition-all ${broadcastStep >= 2 ? "border-emerald-500 ring-2 ring-emerald-500/20" : "border-white"}`}>
              <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face" alt="Contact" className="w-full h-full object-cover" />
            </div>
            {broadcastStep >= 3 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-600 rounded-full text-white text-[8px] flex items-center justify-center shadow-xs">✓</span>
            )}
          </div>
        </div>

        {/* ── Surround Recipient Avatar 2 (Mid Left) ── */}
        <div className="absolute top-1/2 -translate-y-1/2 left-2 sm:left-5 flex items-center gap-1.5 z-10 transition-transform duration-500 hover:scale-110">
          <div className="relative">
            <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full border-2 overflow-hidden bg-slate-100 shadow-md transition-all ${broadcastStep >= 2 ? "border-emerald-500 ring-2 ring-emerald-500/20" : "border-white"}`}>
              <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face" alt="Contact" className="w-full h-full object-cover" />
            </div>
            {broadcastStep >= 3 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-600 rounded-full text-white text-[8px] flex items-center justify-center shadow-xs">✓</span>
            )}
          </div>
        </div>

        {/* ── Surround Recipient Avatar 3 (Bottom Left) ── */}
        <div className="absolute bottom-2 left-6 sm:left-10 flex items-center gap-1.5 z-10 transition-transform duration-500 hover:scale-110">
          <div className="relative">
            <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full border-2 overflow-hidden bg-slate-100 shadow-md transition-all ${broadcastStep >= 2 ? "border-emerald-500 ring-2 ring-emerald-500/20" : "border-white"}`}>
              <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face" alt="Contact" className="w-full h-full object-cover" />
            </div>
            {broadcastStep >= 3 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-600 rounded-full text-white text-[8px] flex items-center justify-center shadow-xs">✓</span>
            )}
          </div>
        </div>

        {/* ── Surround Recipient Avatar 4 (Top Right) ── */}
        <div className="absolute top-2 right-6 sm:right-10 flex items-center gap-1.5 z-10 transition-transform duration-500 hover:scale-110">
          <div className="relative">
            <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full border-2 overflow-hidden bg-slate-100 shadow-md transition-all ${broadcastStep >= 2 ? "border-emerald-500 ring-2 ring-emerald-500/20" : "border-white"}`}>
              <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face" alt="Contact" className="w-full h-full object-cover" />
            </div>
            {broadcastStep >= 3 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-600 rounded-full text-white text-[8px] flex items-center justify-center shadow-xs">✓</span>
            )}
          </div>
        </div>

        {/* ── Surround Recipient Avatar 5 (Mid Right) ── */}
        <div className="absolute top-1/2 -translate-y-1/2 right-2 sm:right-5 flex items-center gap-1.5 z-10 transition-transform duration-500 hover:scale-110">
          <div className="relative">
            <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full border-2 overflow-hidden bg-slate-100 shadow-md transition-all ${broadcastStep >= 2 ? "border-emerald-500 ring-2 ring-emerald-500/20" : "border-white"}`}>
              <img src="https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&h=100&fit=crop&crop=face" alt="Contact" className="w-full h-full object-cover" />
            </div>
            {broadcastStep >= 3 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-600 rounded-full text-white text-[8px] flex items-center justify-center shadow-xs">✓</span>
            )}
          </div>
        </div>

        {/* ── Surround Recipient Avatar 6 (Bottom Right) ── */}
        <div className="absolute bottom-2 right-6 sm:right-10 flex items-center gap-1.5 z-10 transition-transform duration-500 hover:scale-110">
          <div className="relative">
            <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full border-2 overflow-hidden bg-slate-100 shadow-md transition-all ${broadcastStep >= 2 ? "border-emerald-500 ring-2 ring-emerald-500/20" : "border-white"}`}>
              <img src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&h=100&fit=crop&crop=face" alt="Contact" className="w-full h-full object-cover" />
            </div>
            {broadcastStep >= 3 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-600 rounded-full text-white text-[8px] flex items-center justify-center shadow-xs">✓</span>
            )}
          </div>
        </div>

        {/* ── CENTER BROADCAST CARD ── */}
        <div className="w-full max-w-[210px] sm:max-w-[230px] bg-white rounded-2xl border border-slate-200/90 shadow-xl overflow-hidden z-20 transition-all duration-500">
          
          {/* Card Green Top Header */}
          <div className="bg-emerald-600 text-white px-3.5 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <WhatsAppBrandIcon className="w-4 h-4 text-white shrink-0" />
              <span className="text-[11.5px] font-bold">New Broadcast</span>
            </div>
            <MoreVertical className="w-3.5 h-3.5 opacity-80" />
          </div>

          {/* Card Body */}
          <div className="p-3 space-y-2.5 text-slate-800">
            
            {/* Item 1: Broadcast Message */}
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <Megaphone className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-slate-900 truncate">Broadcast Message</div>
                  <div className="w-16 h-1.5 bg-slate-200 rounded-full mt-1" />
                </div>
              </div>
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            </div>

            {/* Item 2: Recipients */}
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <Users className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-slate-900 truncate">Recipients</div>
                  <div className="w-12 h-1.5 bg-slate-200 rounded-full mt-1" />
                </div>
              </div>
              <span className="text-[10px] font-black text-white bg-emerald-600 px-2 py-0.5 rounded-full shadow-2xs">
                {sentCount.toLocaleString()}
              </span>
            </div>

            {/* Item 3: SEND Button */}
            <button
              type="button"
              onClick={() => {
                setBroadcastStep(2);
                setTimeout(() => setBroadcastStep(3), 800);
              }}
              className={`w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5 active:scale-95 ${
                broadcastStep === 2
                  ? "bg-emerald-700 shadow-emerald-500/40"
                  : broadcastStep >= 3
                  ? "bg-emerald-600"
                  : "bg-emerald-600 hover:bg-emerald-500"
              }`}
            >
              {broadcastStep === 2 ? (
                <div className="flex items-center justify-center gap-1.5">
                  <span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin shrink-0" />
                  <span>SENDING...</span>
                </div>
              ) : broadcastStep >= 3 ? (
                <div className="flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>SENT ({sentCount.toLocaleString()})</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-1.5">
                  <Send className="w-3 h-3" />
                  <span>SEND NOW</span>
                </div>
              )}
            </button>
          </div>
        </div>

      </div>

      {/* Bottom Live Analytics Strip */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-200/70 text-[10px] sm:text-[11px] text-slate-500 font-medium z-20">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <strong className="text-slate-900">99.8%</strong> Delivery
        </span>
        <span>
          <strong className="text-slate-900">0%</strong> Bounces
        </span>
        <span>
          <strong className="text-slate-900">94.8%</strong> Open Rate
        </span>
      </div>
    </div>
  );
}

function AnimatedVoiceCallMockup() {
  const [callTime, setCallTime] = React.useState(134); // 02:14 in seconds
  const [isCalling, setIsCalling] = React.useState(true);
  const [isMuted, setIsMuted] = React.useState(false);
  const [isSpeaker, setIsSpeaker] = React.useState(true);

  React.useEffect(() => {
    if (!isCalling) return;
    const interval = setInterval(() => {
      setCallTime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isCalling]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  return (
    <div className="relative w-full rounded-[28px] bg-gradient-to-b from-[#f8fafc] via-[#f0fdf4]/25 to-[#f8fafc] border border-slate-100 p-4 sm:p-5 h-[450px] sm:h-[470px] flex flex-col justify-between overflow-hidden shadow-xs select-none">
      
      {/* Background Ambience & Dotted Grid */}
      <div className="absolute top-2 right-2 grid grid-cols-6 gap-1 opacity-20 pointer-events-none">
        {Array.from({ length: 18 }).map((_, i) => (
          <span key={i} className="w-1 h-1 rounded-full bg-emerald-600" />
        ))}
      </div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] h-[280px] rounded-full border border-emerald-500/10 pointer-events-none" />

      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-slate-200/70 pb-2.5 mb-1 z-20">
        <div className="flex items-center gap-3">
          <img
            src="/assets/logos/wapzio_wordmark.png"
            alt="Wapzio"
            className="h-5 sm:h-6 w-auto object-contain"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full flex items-center gap-1.5 shadow-2xs">
            <PhoneCall className="w-3 h-3 text-emerald-600 animate-pulse" />
            Live Voice AI Active
          </span>
        </div>
      </div>

      {/* Main Voice Calling Canvas: Clean Balanced 3-Column Layout */}
      <div className="relative w-full flex-1 grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 items-center py-2">
        
        {/* ── Left Column: 4 Sleek Feature Badges (col-span-4) ── */}
        <div className="hidden sm:flex md:col-span-4 flex-col gap-2 z-10">
          
          {/* Badge 1: Handles Calls 24/7 */}
          <div className="bg-white rounded-xl p-2.5 shadow-xs border border-slate-200/80 flex items-center gap-2.5 group hover:border-emerald-300 hover:shadow-sm transition-all duration-300">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <Headphones className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-slate-900 leading-tight">Handles Calls</div>
              <div className="text-[9.5px] font-bold text-emerald-600 leading-tight">24/7 Always Active</div>
            </div>
          </div>

          {/* Badge 2: Natural Human-Like AI */}
          <div className="bg-white rounded-xl p-2.5 shadow-xs border border-slate-200/80 flex items-center gap-2.5 group hover:border-emerald-300 hover:shadow-sm transition-all duration-300">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <MessageSquare className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-slate-900 leading-tight">Natural Voice</div>
              <div className="text-[9.5px] text-slate-500 font-medium leading-tight">Human-Like AI</div>
            </div>
          </div>

          {/* Badge 3: Auto Qualifies */}
          <div className="bg-white rounded-xl p-2.5 shadow-xs border border-slate-200/80 flex items-center gap-2.5 group hover:border-emerald-300 hover:shadow-sm transition-all duration-300">
            <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <UserCheck className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-slate-900 leading-tight">Auto Qualifies</div>
              <div className="text-[9.5px] text-slate-500 font-medium leading-tight">Captures Leads</div>
            </div>
          </div>

          {/* Badge 4: Boosts Sales */}
          <div className="bg-white rounded-xl p-2.5 shadow-xs border border-slate-200/80 flex items-center gap-2.5 group hover:border-emerald-300 hover:shadow-sm transition-all duration-300">
            <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <TrendingUp className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-slate-900 leading-tight">Boosts Sales</div>
              <div className="text-[9.5px] text-slate-500 font-medium leading-tight">&amp; Live Support</div>
            </div>
          </div>

        </div>

        {/* ── Center Column: 3D Smartphone on Podium (col-span-4) ── */}
        <div className="md:col-span-4 flex flex-col items-center justify-center relative z-20">
          
          {/* Smartphone Frame */}
          <div className="w-full max-w-[170px] sm:max-w-[178px] bg-gradient-to-b from-[#16202c] via-[#0d141e] to-[#080d14] text-white rounded-[28px] border-[3.5px] border-slate-700 shadow-[0_16px_35px_rgba(0,0,0,0.3)] p-2.5 flex flex-col justify-between items-center relative overflow-hidden transition-all duration-300 hover:scale-[1.02]">
            
            {/* Phone Top Notch & Status */}
            <div className="w-full flex items-center justify-between px-1 text-[7px] text-slate-400 font-mono mb-1">
              <span className="font-bold text-white">9:41</span>
              <div className="w-8 h-1.5 bg-black rounded-full" />
              <div className="flex items-center gap-1">
                <span className="text-[6.5px] font-bold text-slate-300">5G</span>
                <span className="w-2 h-1 rounded-[1px] border border-slate-400 p-[0.5px] flex items-center">
                  <span className="w-full h-full bg-emerald-400" />
                </span>
              </div>
            </div>

            {/* High-Tech Glowing AI Voice Orb & Live Waveform Visualizer */}
            <div className="relative my-2 flex flex-col items-center justify-center">
              
              {/* Ambient Sonic Glow Rings */}
              <div className="absolute w-20 h-20 rounded-full bg-emerald-500/25 blur-lg animate-pulse pointer-events-none" />
              
              <div className="relative w-16 h-16 rounded-full bg-gradient-to-tr from-[#064e3b] via-[#047857] to-[#10b981] p-0.5 shadow-lg shadow-emerald-500/30 flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-[#0b141a] flex items-center justify-center gap-1 p-2">
                  {/* Live Animated Audio Waveform Bars */}
                  <span className="w-1 h-3.5 bg-emerald-400 rounded-full animate-[bounce_0.8s_ease-in-out_infinite]" />
                  <span className="w-1 h-6.5 bg-emerald-300 rounded-full animate-[bounce_0.6s_ease-in-out_infinite_0.15s]" />
                  <span className="w-1 h-8.5 bg-[#25d366] rounded-full animate-[bounce_0.7s_ease-in-out_infinite_0.3s]" />
                  <span className="w-1 h-5.5 bg-emerald-300 rounded-full animate-[bounce_0.5s_ease-in-out_infinite_0.2s]" />
                  <span className="w-1 h-3.5 bg-emerald-400 rounded-full animate-[bounce_0.9s_ease-in-out_infinite_0.1s]" />
                </div>
              </div>

              {/* Agent Title & Verified Status */}
              <div className="flex items-center gap-1 mt-2">
                <h4 className="text-[11.5px] font-bold text-white tracking-tight">Wapzio AI Voice</h4>
                <span className="text-[9px] text-[#00a884] font-bold">✓</span>
              </div>

              {/* Live WhatsApp Audio Call Indicator */}
              <div className="text-[8px] text-emerald-300 font-medium flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#25d366] animate-pulse" />
                <span>Speaking with lead...</span>
              </div>

              {/* Duration Timer */}
              <div className="text-[10px] font-mono font-bold text-white mt-1 tracking-wider bg-white/10 px-2.5 py-0.5 rounded-full border border-white/15">
                {formatTime(callTime)}
              </div>
            </div>

            {/* Bottom Call Controls */}
            <div className="w-full flex items-center justify-around pt-1.5 border-t border-slate-800/80 mt-1">
              <button
                type="button"
                onClick={() => setIsMuted(!isMuted)}
                className={`w-5.5 h-5.5 rounded-full flex items-center justify-center text-xs transition-colors cursor-pointer ${
                  isMuted ? "bg-amber-500 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {isMuted ? <MicOff className="w-2.5 h-2.5" /> : <Mic className="w-2.5 h-2.5" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsCalling(false);
                  setTimeout(() => setIsCalling(true), 1200);
                }}
                className="w-8 h-8 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-md shadow-red-600/50 cursor-pointer active:scale-90 transition-all"
              >
                <Phone className="w-3 h-3 rotate-[135deg]" />
              </button>

              <button
                type="button"
                onClick={() => setIsSpeaker(!isSpeaker)}
                className={`w-5.5 h-5.5 rounded-full flex items-center justify-center text-xs transition-colors cursor-pointer ${
                  isSpeaker ? "bg-emerald-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                <Volume2 className="w-2.5 h-2.5" />
              </button>
            </div>

          </div>

          {/* Pedestal Base */}
          <div className="relative -mt-1.5 flex flex-col items-center pointer-events-none z-10">
            <div className="w-24 h-2 rounded-full bg-white shadow-xs border border-slate-200" />
            <div className="w-28 h-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 -mt-0.5" />
          </div>

        </div>

        {/* ── Right Column: Clean Call Cards (col-span-4) ── */}
        <div className="md:col-span-4 flex flex-col gap-2.5 z-10">
          
          {/* Card 1: Incoming Call Notification */}
          <div className="bg-white rounded-xl p-3 shadow-xs border border-slate-200/80 flex flex-col gap-1.5 transition-all duration-300 hover:shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[8.5px] font-bold text-slate-400 uppercase tracking-wider">
                Live Inbound Call
              </span>
              <span className="text-[8px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Connected
              </span>
            </div>
            
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <Phone className="w-3.5 h-3.5 stroke-[2.2]" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-black text-slate-900 tracking-tight leading-none truncate">
                    +91 98765 43210
                  </div>
                  <div className="text-[8px] text-slate-400 mt-0.5">
                    Customer Inquiry
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: AI Agent Dialogue Transcript with Live Waveform */}
          <div className="bg-white rounded-xl p-3 shadow-xs border border-slate-200/80 flex flex-col gap-1.5 transition-all duration-300 hover:shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-[9px]">
                  🤖
                </div>
                <span className="text-[10px] font-bold text-slate-900">AI Voice Assistant</span>
              </div>
              <span className="text-[8px] font-mono text-emerald-600 font-semibold">Live Audio</span>
            </div>
            
            <p className="text-[10px] text-slate-700 font-medium leading-relaxed bg-slate-50 p-2 rounded-lg border border-slate-100">
              &quot;Hello! How may I assist your business today?&quot;
            </p>
            
            {/* Animated Audio Equalizer Waveform Bars */}
            <div className="flex items-center justify-center gap-1 pt-0.5 h-3">
              <span className="w-1 bg-emerald-500 rounded-full animate-[pulse_0.8s_infinite] h-2" />
              <span className="w-1 bg-emerald-500 rounded-full animate-[pulse_0.5s_infinite] h-3.5" />
              <span className="w-1 bg-emerald-500 rounded-full animate-[pulse_0.9s_infinite] h-1.5" />
              <span className="w-1 bg-emerald-500 rounded-full animate-[pulse_0.6s_infinite] h-3" />
              <span className="w-1 bg-emerald-500 rounded-full animate-[pulse_0.7s_infinite] h-2" />
              <span className="w-1 bg-emerald-500 rounded-full animate-[pulse_0.4s_infinite] h-3.5" />
            </div>
          </div>

        </div>

      </div>

      {/* Bottom Live Analytics Strip */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-[9.5px] sm:text-[10px] text-slate-500 font-medium z-20">
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <strong className="text-slate-900">400ms</strong> Latency
        </span>
        <span>
          <strong className="text-slate-900">50+</strong> Languages
        </span>
        <span>
          <strong className="text-slate-900">100%</strong> Automated
        </span>
      </div>

    </div>
  );
}

function AnimatedTeamInboxMockup() {
  const [activeTab, setActiveTab] = React.useState<"all" | "open" | "assigned" | "snoozed" | "closed">("all");
  const [selectedChat, setSelectedChat] = React.useState<number>(0);
  const [isPaused, setIsPaused] = React.useState(false);

  const chats = [
    {
      id: 0,
      name: "Rahul Sharma",
      message: "Hi, I need help with my order #12345",
      time: "10:30 AM",
      unread: 2,
      channel: "whatsapp",
    },
    {
      id: 1,
      name: "Amit Verma",
      message: "Can you share the invoice?",
      time: "10:28 AM",
      unread: 1,
      channel: "instagram",
    },
    {
      id: 2,
      name: "+91 98765 43210",
      // Was "telegram" — the channel is hidden from the public site while its
      // legal exposure is reviewed (constants/featureFlags.ts). The render
      // branch for it is left in place below.
      message: "I want to know about pricing.",
      time: "10:20 AM",
      unread: 0,
      channel: "whatsapp",
    },
    {
      id: 3,
      name: "Vikram Singh",
      message: "Great support from the team!",
      time: "Yesterday",
      unread: 0,
      channel: "whatsapp",
    },
    {
      id: 4,
      name: "Neha Patel",
      message: "When will my order be delivered?",
      time: "Yesterday",
      unread: 0,
      channel: "email",
    },
  ];

  React.useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setSelectedChat((prev) => (prev >= chats.length - 1 ? 0 : prev + 1));
    }, 2500);
    return () => clearInterval(interval);
  }, [isPaused, chats.length]);

  return (
    <div
      className="relative w-full rounded-[28px] bg-gradient-to-b from-[#f8fafc] via-[#f0fdf4]/25 to-[#f8fafc] border border-slate-100 p-4 sm:p-5 h-[450px] sm:h-[470px] flex flex-col justify-between overflow-hidden shadow-xs select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background Ambience Lines */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px] rounded-full border border-emerald-500/10 pointer-events-none" />

      {/* Mockup Top Bar */}
      <div className="flex items-center justify-between border-b border-slate-200/70 pb-2.5 mb-1 z-20">
        <div className="flex items-center gap-3">
          <img
            src="/assets/logos/wapzio_wordmark.png"
            alt="Wapzio"
            className="h-5 sm:h-6 w-auto object-contain"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full flex items-center gap-1.5 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live Team Inbox Active
          </span>
        </div>
      </div>

      {/* Main Canvas: Left Team Inbox Window + Right 4 Floating Feature Cards */}
      <div className="relative w-full flex-1 grid grid-cols-1 md:grid-cols-12 gap-3 items-center py-1">
        
        {/* SVG Curved Dotted Signal Connecting Lines (Hidden on mobile) */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0 hidden md:block" xmlns="http://www.w3.org/2000/svg">
          <path d="M 230 65 Q 260 45 295 45" fill="none" stroke="#10b981" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.4" />
          <path d="M 230 115 Q 260 100 295 100" fill="none" stroke="#10b981" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.4" />
          <path d="M 230 165 Q 260 160 295 160" fill="none" stroke="#10b981" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.4" />
          <path d="M 230 215 Q 260 220 295 220" fill="none" stroke="#10b981" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.4" />
        </svg>

        {/* ── Left Column: 3D Team Inbox Window ── */}
        <div className="md:col-span-7 flex flex-col relative z-10">
          
          {/* App Window Frame */}
          <div className="w-full bg-white rounded-2xl border border-slate-200/90 shadow-xl overflow-hidden transition-all duration-300">
            
            {/* Green Header Bar */}
            <div className="bg-[#00b37e] text-white px-3 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Menu className="w-3.5 h-3.5 opacity-90 cursor-pointer" />
                <span className="text-[11px] font-bold tracking-tight">Team Inbox</span>
              </div>
              <div className="flex items-center gap-2 opacity-90">
                <Search className="w-3.5 h-3.5 cursor-pointer" />
                <SlidersHorizontal className="w-3.5 h-3.5 cursor-pointer" />
              </div>
            </div>

            {/* App Body: Sidebar + Chat List */}
            <div className="flex min-h-[205px]">
              
              {/* Left Mini Sidebar */}
              <div className="w-7 bg-slate-50 border-r border-slate-100 flex flex-col items-center py-2 gap-2 text-slate-400 shrink-0">
                <div className="p-1 rounded-md bg-emerald-50 text-emerald-600 shadow-2xs">
                  <MessageSquare className="w-3 h-3 stroke-[2.5]" />
                </div>
                <Users className="w-3 h-3 hover:text-slate-600 cursor-pointer" />
                <Tag className="w-3 h-3 hover:text-slate-600 cursor-pointer" />
                <TrendingUp className="w-3 h-3 hover:text-slate-600 cursor-pointer" />
                <Clock className="w-3 h-3 hover:text-slate-600 cursor-pointer" />
                <Settings className="w-3 h-3 hover:text-slate-600 cursor-pointer mt-auto" />
              </div>

              {/* Right Chat List Area */}
              <div className="flex-1 p-2 flex flex-col justify-between overflow-hidden">
                
                {/* Filter Tabs */}
                <div className="flex items-center gap-1 pb-1.5 border-b border-slate-100 overflow-x-auto no-scrollbar">
                  {(["all", "open", "assigned", "snoozed", "closed"] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={`px-2 py-0.5 rounded-full text-[8.5px] font-bold capitalize transition-all cursor-pointer ${
                        activeTab === tab
                          ? "bg-emerald-600 text-white shadow-2xs"
                          : "text-slate-400 hover:text-slate-700 bg-slate-50"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                {/* Conversation Rows */}
                <div className="space-y-1 mt-1">
                  {chats.map((c) => {
                    const isSelected = selectedChat === c.id;
                    return (
                      <div
                        key={c.id}
                        onClick={() => setSelectedChat(c.id)}
                        className={`flex items-center justify-between p-1.5 rounded-xl transition-all cursor-pointer ${
                          isSelected
                            ? "bg-emerald-50/80 border border-emerald-200/80 shadow-2xs scale-[1.01]"
                            : "hover:bg-slate-50 border border-transparent"
                        }`}
                      >
                        {/* Avatar & Message */}
                        <div className="flex items-center gap-2 min-w-0">
                          {/* Channel Avatar */}
                          <div className="relative shrink-0">
                            {c.channel === "whatsapp" && (
                              <div className="w-6 h-6 rounded-full bg-[#25D366] text-white flex items-center justify-center p-1 shadow-2xs">
                                <WhatsAppBrandIcon className="w-3.5 h-3.5 fill-white text-white" />
                              </div>
                            )}
                            {c.channel === "instagram" && (
                              <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white flex items-center justify-center text-[10px] shadow-2xs">
                                📸
                              </div>
                            )}
                            {c.channel === "telegram" && (
                              <div className="w-6 h-6 rounded-full bg-sky-500 text-white flex items-center justify-center text-[10px] shadow-2xs">
                                ✈
                              </div>
                            )}
                            {c.channel === "email" && (
                              <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] shadow-2xs">
                                ✉
                              </div>
                            )}
                          </div>

                          {/* Text Info */}
                          <div className="min-w-0">
                            <div className="text-[10px] font-bold text-slate-900 truncate leading-tight">
                              {c.name}
                            </div>
                            <div className="text-[8px] text-slate-500 truncate leading-tight mt-0.5">
                              {c.message}
                            </div>
                          </div>
                        </div>

                        {/* Time & Unread Badge */}
                        <div className="flex flex-col items-end shrink-0 pl-1">
                          <span className="text-[7.5px] text-slate-400 font-medium">{c.time}</span>
                          {c.unread > 0 ? (
                            <span className="w-3.5 h-3.5 rounded-full bg-[#00b37e] text-white text-[7.5px] font-bold flex items-center justify-center mt-0.5 shadow-2xs">
                              {c.unread}
                            </span>
                          ) : (
                            <span className="text-[8px] text-slate-300 mt-0.5">✓</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>

            </div>

          </div>

        </div>

        {/* ── Right Column: 4 Floating Value Cards ── */}
        <div className="hidden sm:flex md:col-span-5 flex-col gap-2 z-10">
          
          {/* Card 1: Collaborate as a Team */}
          <div className="bg-white rounded-xl p-2.5 shadow-[0_4px_14px_rgba(0,0,0,0.04)] border border-slate-100 flex items-center gap-2.5 group hover:scale-[1.03] transition-all duration-300">
            <div className="w-8 h-8 rounded-xl bg-[#00b37e] text-white flex items-center justify-center shrink-0 shadow-2xs group-hover:bg-emerald-600 transition-colors">
              <Users className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-black text-slate-900 leading-tight">Collaborate</div>
              <div className="text-[9px] text-slate-500 font-medium leading-tight mt-0.5">as a Team</div>
            </div>
          </div>

          {/* Card 2: All Channels in One Inbox */}
          <div className="bg-white rounded-xl p-2.5 shadow-[0_4px_14px_rgba(0,0,0,0.04)] border border-slate-100 flex items-center gap-2.5 group hover:scale-[1.03] transition-all duration-300">
            <div className="w-8 h-8 rounded-xl bg-[#00b37e] text-white flex items-center justify-center shrink-0 shadow-2xs group-hover:bg-emerald-600 transition-colors">
              <MessageSquare className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-black text-slate-900 leading-tight">All Channels</div>
              <div className="text-[9px] text-slate-500 font-medium leading-tight mt-0.5">in One Inbox</div>
            </div>
          </div>

          {/* Card 3: Assign & Track Conversations */}
          <div className="bg-white rounded-xl p-2.5 shadow-[0_4px_14px_rgba(0,0,0,0.04)] border border-slate-100 flex items-center gap-2.5 group hover:scale-[1.03] transition-all duration-300">
            <div className="w-8 h-8 rounded-xl bg-[#00b37e] text-white flex items-center justify-center shrink-0 shadow-2xs group-hover:bg-emerald-600 transition-colors">
              <Tag className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-black text-slate-900 leading-tight">Assign &amp; Track</div>
              <div className="text-[9px] text-slate-500 font-medium leading-tight mt-0.5">Conversations</div>
            </div>
          </div>

          {/* Card 4: Faster Responses */}
          <div className="bg-white rounded-xl p-2.5 shadow-[0_4px_14px_rgba(0,0,0,0.04)] border border-slate-100 flex items-center gap-2.5 group hover:scale-[1.03] transition-all duration-300">
            <div className="w-8 h-8 rounded-xl bg-[#00b37e] text-white flex items-center justify-center shrink-0 shadow-2xs group-hover:bg-emerald-600 transition-colors">
              <Clock className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-black text-slate-900 leading-tight">Faster Responses</div>
              <div className="text-[9px] text-slate-500 font-medium leading-tight mt-0.5">&lt; 38s SLA Speed</div>
            </div>
          </div>

        </div>

      </div>

      {/* Bottom Live Analytics Strip */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-[9.5px] sm:text-[10px] text-slate-500 font-medium z-20">
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <strong className="text-slate-900">&lt; 38s</strong> First Reply SLA
        </span>
        <span>
          <strong className="text-slate-900">8</strong> Agents Online
        </span>
        <span>
          <strong className="text-slate-900">100%</strong> Synced
        </span>
      </div>
    </div>
  );
}

function AnimatedShopifyEcommerceMockup() {
  const [activeOrder, setActiveOrder] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);

  const orders = [
    { id: "#1001", customer: "John Doe", amount: "$150.00", status: "Paid" },
    { id: "#1002", customer: "Jane Smith", amount: "$85.00", status: "Paid" },
    { id: "#1003", customer: "Robert Brown", amount: "$120.00", status: "Pending" },
    { id: "#1004", customer: "Emily Davis", amount: "$75.00", status: "Paid" },
  ];

  React.useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setActiveOrder((prev) => (prev >= orders.length - 1 ? 0 : prev + 1));
    }, 2000);
    return () => clearInterval(interval);
  }, [isPaused, orders.length]);

  return (
    <div
      className="relative w-full rounded-[28px] bg-gradient-to-b from-[#f8fafc] via-[#f0fdf4]/25 to-[#f8fafc] border border-slate-100 p-4 sm:p-5 h-[450px] sm:h-[470px] flex flex-col justify-between overflow-hidden shadow-xs select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Top Bar: Brand Logo & Sync Status */}
      <div className="flex items-center justify-between border-b border-slate-200/70 pb-2 mb-1 z-20">
        <div className="flex items-center gap-3">
          <img
            src="/assets/logos/wapzio_wordmark.png"
            alt="Wapzio"
            className="h-5 sm:h-6 w-auto object-contain"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full flex items-center gap-1.5 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Shopify &amp; Store Sync Live
          </span>
        </div>
      </div>

      {/* Top Sync Nodes Flow (Shopify Bag <--> Sync <--> Your System) */}
      <div className="flex items-center justify-center gap-2 sm:gap-3 py-1 z-20">
        {/* Node 1: Shopify Bag */}
        <div className="bg-white rounded-xl px-2.5 py-1 border border-slate-200/90 shadow-sm flex items-center gap-1.5 hover:scale-105 transition-transform">
          <div className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center p-0.5 shadow-2xs">
            <img
              src="/assets/images2/unnamed.webp"
              alt="Shopify"
              className="w-full h-full object-contain"
            />
          </div>
          <span className="text-[10px] font-bold text-slate-800">Shopify</span>
        </div>

        {/* Sync Icon Connecting Pill */}
        <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs animate-pulse">
          <ArrowLeftRight className="w-3 h-3" />
        </div>

        {/* Node 2: Your System Database / Wapzio */}
        <div className="bg-white rounded-xl px-2.5 py-1 border border-slate-200/90 shadow-sm flex items-center gap-1.5 relative hover:scale-105 transition-transform">
          <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-2xs">
            <Database className="w-3.5 h-3.5 stroke-[2.2]" />
          </div>
          <div className="text-left">
            <div className="text-[10px] font-bold text-slate-800 leading-none">Your Store</div>
            <div className="text-[7.5px] text-emerald-600 font-medium leading-none mt-0.5">Wapzio Synced</div>
          </div>
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-600 rounded-full text-white text-[8px] flex items-center justify-center shadow-2xs">
            ✓
          </span>
        </div>
      </div>

      {/* Main Interactive 3D Laptop with Storefront Awning Canvas */}
      <div className="relative w-full flex-1 flex items-center justify-center my-0.5 z-10">
        
        {/* SVG Curved Dotted Connectors */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none stroke-emerald-400/50 hidden sm:block" viewBox="0 0 400 200" fill="none">
          <path d="M 60 70 Q 110 30 160 20" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.4" />
          <path d="M 340 70 Q 290 30 240 20" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.4" />
        </svg>

        {/* ── Left Floating 3D Green Cart Squircle ── */}
        <div className="absolute left-1 sm:left-4 top-10 z-20 pointer-events-none transition-transform duration-500 hover:scale-110">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-tr from-[#059669] via-[#10b981] to-[#34d399] p-0.5 shadow-lg shadow-emerald-600/25 flex items-center justify-center">
            <div className="w-full h-full rounded-2xl bg-[#00b37e] flex items-center justify-center text-white shadow-inner">
              <ShoppingCart className="w-5 h-5 fill-white text-white drop-shadow-xs" />
            </div>
          </div>
        </div>

        {/* ── Bottom-Left Floating Growth Stat Badge ── */}
        <div className="absolute left-2 sm:left-6 -bottom-1 z-20 bg-white rounded-xl p-1.5 px-2.5 shadow-md border border-slate-100 flex items-center gap-1.5 hover:scale-105 transition-transform">
          <div className="w-5 h-5 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <TrendingUp className="w-3 h-3 stroke-[2.5]" />
          </div>
          <span className="text-[9px] font-black text-emerald-700">+15.6% Sales</span>
        </div>

        {/* ── Center 3D Laptop Display with Store Awning ── */}
        <div className="relative w-full max-w-[280px] sm:max-w-[310px] flex flex-col items-center">
          
          {/* 3D Green-White Scalloped Store Awning Overhang */}
          <div className="w-[92%] h-4 sm:h-5 bg-gradient-to-r from-emerald-600 via-white to-emerald-600 rounded-t-lg relative shadow-md z-30 flex overflow-hidden border-t-2 border-emerald-700">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className={`flex-1 h-full ${
                  i % 2 === 0 ? "bg-[#00b37e]" : "bg-white"
                } relative`}
              >
                <div
                  className={`absolute -bottom-1.5 left-0 w-full h-2.5 rounded-b-full ${
                    i % 2 === 0 ? "bg-[#00b37e]" : "bg-white"
                  } shadow-xs`}
                />
              </div>
            ))}
          </div>

          {/* Laptop Screen Body */}
          <div className="w-full bg-slate-900 rounded-t-xl border-[3px] border-slate-700/90 shadow-2xl p-1.5 overflow-hidden text-white -mt-0.5 z-20">
            
            {/* Screen Inner Dashboard Display */}
            <div className="w-full bg-[#f8fafc] rounded-lg text-slate-800 flex overflow-hidden min-h-[145px] text-[8.5px]">
              
              {/* Left Shopify Mini Sidebar */}
              <div className="w-18 bg-[#1a1f2c] text-slate-300 p-1.5 flex flex-col justify-between shrink-0 font-medium select-none">
                <div className="space-y-1">
                  {/* Shopify Logo Wordmark */}
                  <div className="flex items-center gap-1.5 text-[8.5px] font-bold text-white pb-1 border-b border-slate-700">
                    <img
                      src="/assets/images2/unnamed.webp"
                      alt="Shopify"
                      className="w-3.5 h-3.5 object-contain shrink-0"
                    />
                    <span className="text-[7.5px] text-white tracking-tight font-bold">shopify</span>
                  </div>

                  <div className="space-y-0.5 pt-0.5">
                    <div className="flex items-center gap-1 text-[7.5px] text-slate-400 py-0.5">
                      <span>🏠</span> Home
                    </div>
                    <div className="flex items-center justify-between text-[7.5px] font-bold text-white bg-emerald-600/40 px-1 py-0.5 rounded">
                      <span className="flex items-center gap-1">
                        <span>📦</span> Orders
                      </span>
                      <span className="text-[6.5px] bg-emerald-500 text-white px-1 rounded-full">23</span>
                    </div>
                    <div className="flex items-center gap-1 text-[7.5px] text-slate-400 py-0.5">
                      <span>🏷</span> Products
                    </div>
                    <div className="flex items-center gap-1 text-[7.5px] text-slate-400 py-0.5">
                      <span>👥</span> Customers
                    </div>
                  </div>
                </div>

                {/* Mini Sales Sparkline */}
                <div className="bg-[#0f141d] p-1 rounded border border-slate-700/80">
                  <div className="text-[6.5px] text-slate-400">Total Revenue</div>
                  <div className="text-[8px] font-bold text-emerald-400">$32,680</div>
                </div>
              </div>

              {/* Right Main Dashboard Workspace */}
              <div className="flex-1 p-1.5 flex flex-col justify-between overflow-hidden">
                
                {/* 3 Top Stat Metric Cards */}
                <div className="grid grid-cols-3 gap-1">
                  <div className="bg-white p-1 rounded-md border border-slate-100 shadow-2xs">
                    <div className="text-[6.5px] text-slate-400 leading-tight">Total Orders</div>
                    <div className="text-[9px] font-black text-slate-900 leading-none mt-0.5">523</div>
                    <div className="text-[6.5px] text-emerald-600 font-bold">+12.3%</div>
                  </div>

                  <div className="bg-white p-1 rounded-md border border-slate-100 shadow-2xs">
                    <div className="text-[6.5px] text-slate-400 leading-tight">Total Sales</div>
                    <div className="text-[9px] font-black text-slate-900 leading-none mt-0.5">$32,680</div>
                    <div className="text-[6.5px] text-emerald-600 font-bold">+15.6%</div>
                  </div>

                  <div className="bg-white p-1 rounded-md border border-slate-100 shadow-2xs">
                    <div className="text-[6.5px] text-slate-400 leading-tight">Customers</div>
                    <div className="text-[9px] font-black text-slate-900 leading-none mt-0.5">1,245</div>
                    <div className="text-[6.5px] text-emerald-600 font-bold">+8.2%</div>
                  </div>
                </div>

                {/* Bottom Split: Recent Orders Table + Top Products Chart */}
                <div className="grid grid-cols-12 gap-1 mt-1 items-stretch">
                  
                  {/* Recent Orders List */}
                  <div className="col-span-8 bg-white p-1 rounded-md border border-slate-100 shadow-2xs">
                    <div className="text-[7.5px] font-bold text-slate-900 mb-0.5 flex items-center justify-between">
                      <span>Recent Orders</span>
                      <span className="text-[6.5px] text-slate-400">Live Sync ✓</span>
                    </div>
                    <div className="space-y-0.5">
                      {orders.map((o, idx) => (
                        <div
                          key={o.id}
                          className={`flex items-center justify-between px-1 py-0.5 rounded text-[7px] transition-colors ${
                            activeOrder === idx ? "bg-emerald-50 font-bold text-slate-900" : "text-slate-600"
                          }`}
                        >
                          <span className="text-slate-400 font-mono text-[6.5px]">{o.id}</span>
                          <span className="truncate max-w-[45px]">{o.customer}</span>
                          <span className="font-semibold">{o.amount}</span>
                          <span
                            className={`text-[6px] px-1 py-0.2 rounded-full font-bold ${
                              o.status === "Paid"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {o.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Top Products Donut Graphic */}
                  <div className="col-span-4 bg-white p-1 rounded-md border border-slate-100 shadow-2xs flex flex-col justify-between items-center">
                    <div className="text-[7px] font-bold text-slate-900 self-start">Top Products</div>
                    {/* CSS Donut Pie */}
                    <div className="relative w-8 h-8 rounded-full border-[3.5px] border-emerald-500 border-t-amber-400 border-r-sky-400 flex items-center justify-center my-0.5">
                      <div className="w-3.5 h-3.5 rounded-full bg-white" />
                    </div>
                    <div className="text-[6px] text-slate-400 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>Best Seller</span>
                    </div>
                  </div>

                </div>

              </div>

            </div>

          </div>

          {/* Laptop Base Stand / Keyboard Plate */}
          <div className="w-[108%] h-2.5 bg-gradient-to-b from-slate-400 via-slate-300 to-slate-400 rounded-b-xl shadow-md -mt-0.5 relative flex items-center justify-center border-t border-slate-300">
            <div className="w-10 h-1 bg-slate-500/40 rounded-full" />
          </div>
        </div>

        {/* ── Right Floating 3D Shopify Bag & Delivery Box ── */}
        <div className="absolute right-1 sm:right-4 bottom-1 z-20 flex items-end gap-1.5 pointer-events-none transition-transform duration-500 hover:scale-110">
          {/* Cardboard Box */}
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-br from-amber-600 via-amber-700 to-amber-800 shadow-md p-1 flex flex-col items-center justify-center relative border border-amber-900/30">
            <div className="w-full h-1 bg-amber-400/80 rounded-xs" />
            <Package className="w-3.5 h-3.5 text-white/90 mt-0.5" />
          </div>

          {/* Official Shopify Brand Bag Badge */}
          <div className="w-9 h-11 sm:w-10 sm:h-12 rounded-xl bg-white shadow-lg p-1 flex flex-col items-center justify-between relative border border-slate-200/90">
            <img
              src="/assets/images2/unnamed.webp"
              alt="Shopify"
              className="w-5 h-5 sm:w-6 sm:h-6 object-contain my-auto"
            />
            <div className="w-full text-center text-[6px] font-black text-slate-800 tracking-tighter">
              SHOPIFY
            </div>
          </div>
        </div>

      </div>

      {/* Bottom Live Analytics Strip */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-[9.5px] sm:text-[10px] text-slate-500 font-medium z-20">
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <strong className="text-slate-900">Instant</strong> Order Notifications
        </span>
        <span>
          <strong className="text-slate-900">+35%</strong> Cart Recovery
        </span>
        <span>
          <strong className="text-slate-900">100%</strong> Automated COD
        </span>
      </div>
    </div>
  );
}

function AnimatedCTWAMockup() {
  const [chatStep, setChatStep] = React.useState(2);
  const [selectedAction, setSelectedAction] = React.useState<string | null>(null);
  const [isPaused, setIsPaused] = React.useState(false);

  React.useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setChatStep((prev) => (prev >= 3 ? 1 : prev + 1));
    }, 2800);
    return () => clearInterval(interval);
  }, [isPaused]);

  return (
    <div
      className="relative w-full rounded-[28px] bg-gradient-to-b from-[#f8fafc] via-[#f0fdf4]/25 to-[#f8fafc] border border-slate-100 p-4 sm:p-5 h-[450px] sm:h-[470px] flex flex-col justify-between overflow-hidden shadow-xs select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Top Bar: Brand Logo & Status */}
      <div className="flex items-center justify-between border-b border-slate-200/70 pb-2 mb-1 z-20">
        <div className="flex items-center gap-3">
          <img
            src="/assets/logos/wapzio_wordmark.png"
            alt="Wapzio"
            className="h-5 sm:h-6 w-auto object-contain"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full flex items-center gap-1.5 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Click-to-WhatsApp Flow Live
          </span>
        </div>
      </div>

      {/* Main Interactive Canvas: Meta/Instagram Ad Card on Left + Animated Connector + Ultra-Realistic WhatsApp Phone on Right */}
      <div className="relative w-full flex-1 grid grid-cols-1 md:grid-cols-12 gap-2.5 sm:gap-3.5 items-center py-0.5 my-auto">
        
        {/* SVG Curved Signal Connecting Arrows */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0 hidden md:block" xmlns="http://www.w3.org/2000/svg">
          <path d="M 130 80 Q 185 35 225 90" fill="none" stroke="#10b981" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.45" />
          <path d="M 225 135 Q 245 180 280 145" fill="none" stroke="#10b981" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.45" />
        </svg>

        {/* ── Left Column: Meta / Instagram Sponsored Feed Ad ── */}
        <div className="hidden sm:flex md:col-span-5 flex-col items-center justify-center z-10">
          <div className="w-full max-w-[190px] sm:max-w-[205px] bg-white rounded-2xl border border-slate-200/90 shadow-md p-2 flex flex-col justify-between transition-all duration-300 hover:shadow-lg hover:scale-[1.02]">
            
            {/* Meta / Instagram Sponsored Header */}
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5">
                {/* Brand Story Gradient Ring */}
                <div className="w-5 h-5 rounded-full p-[1.2px] bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center">
                  <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-[8px] font-black text-slate-800">
                    W
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-[9px] font-bold text-slate-900 leading-none flex items-center gap-0.5">
                    <span>Wapzio Store</span>
                    <CheckCircle2 className="w-2.5 h-2.5 text-blue-500 shrink-0" />
                  </div>
                  <div className="text-[7px] text-slate-400 font-medium leading-none mt-0.5 flex items-center gap-0.5">
                    <span>Sponsored</span>
                    <span>·</span>
                    <Globe className="w-2 h-2 text-slate-400" />
                  </div>
                </div>
              </div>
              <MoreVertical className="w-3 h-3 text-slate-400 cursor-pointer" />
            </div>

            {/* Product Media Card */}
            <div className="relative w-full h-20 sm:h-22 rounded-xl overflow-hidden bg-slate-100 mb-1.5 shadow-inner group">
              <img
                src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop"
                alt="Nordic Velvet Lounger"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute top-1 left-1 bg-emerald-600/90 text-white text-[6.5px] font-bold px-1.5 py-0.5 rounded-full backdrop-blur-xs shadow-xs flex items-center gap-0.5">
                <Sparkles className="w-2 h-2" />
                <span>25% OFF AD</span>
              </div>
              <div className="absolute bottom-1 right-1 bg-black/70 text-white text-[6.5px] font-semibold px-1.5 py-0.5 rounded-md backdrop-blur-xs">
                $89.00 <span className="line-through text-slate-300 text-[5.5px]">$120</span>
              </div>
            </div>

            {/* Ad Headline & Description */}
            <div className="mb-2 px-0.5">
              <div className="text-[9px] font-black text-slate-900 leading-tight">
                Nordic Velvet Lounger
              </div>
              <div className="text-[7.5px] text-slate-500 font-medium leading-tight mt-0.5 line-clamp-1">
                Handcrafted comfort. Claim your discount on WhatsApp!
              </div>
            </div>

            {/* Chat on WhatsApp CTA Button */}
            <button
              type="button"
              onClick={() => {
                setChatStep((prev) => (prev >= 3 ? 1 : prev + 1));
              }}
              className="w-full bg-[#00a884] hover:bg-[#008f6f] text-white py-1.5 px-2 rounded-xl text-[8.5px] font-bold flex items-center justify-center gap-1 shadow-md shadow-emerald-600/25 transition-all cursor-pointer active:scale-95 group"
            >
              <WhatsAppBrandIcon className="w-3 h-3 fill-white text-white shrink-0 group-hover:scale-110 transition-transform" />
              <span>Send WhatsApp Message</span>
            </button>

          </div>
        </div>

        {/* ── Center Column: 3D WhatsApp Connector Hub ── */}
        <div className="hidden sm:flex md:col-span-2 flex-col items-center justify-center z-20 my-0.5 md:my-0">
          <div className="relative pointer-events-none flex flex-col items-center">
            {/* Outer Pulsing Halo */}
            <div className="absolute -inset-1.5 rounded-full bg-[#25D366]/20 animate-ping opacity-60" />
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-tr from-[#128C7E] via-[#25D366] to-[#25D366] p-0.5 shadow-xl shadow-[#25D366]/35 flex items-center justify-center transition-transform hover:scale-110">
              <div className="w-full h-full rounded-full bg-[#25D366] flex items-center justify-center text-white p-2 drop-shadow-md">
                <WhatsAppBrandIcon className="w-4.5 h-4.5 fill-white text-white" />
              </div>
            </div>
            <span className="mt-1 text-[7.5px] font-black text-emerald-800 bg-white border border-emerald-200/80 px-2 py-0.5 rounded-full shadow-2xs tracking-tight whitespace-nowrap">
              1-Click Lead
            </span>
          </div>
        </div>

        {/* ── Right Column: Ultra-Realistic WhatsApp Smartphone ── */}
        <div className="md:col-span-5 flex flex-col items-center justify-center z-10">
          <div className="w-full max-w-[200px] sm:max-w-[215px] bg-[#0c1317] rounded-[28px] border-[3px] border-slate-800 shadow-xl overflow-hidden flex flex-col justify-between transition-all duration-300 hover:scale-[1.01]">
            
            {/* Phone Top Notch Bar */}
            <div className="bg-[#1f2c34] text-white px-2.5 pt-1 pb-0.5 flex items-center justify-between text-[6.5px] font-mono border-b border-white/5">
              <span className="font-bold">11:30</span>
              <div className="w-8 h-1.5 bg-black rounded-full flex items-center justify-end pr-0.5">
                <span className="w-1 h-1 rounded-full bg-[#0a192f]" />
              </div>
              <div className="flex items-center gap-1 text-[6px]">
                <span>5G</span>
                <span>📶</span>
              </div>
            </div>

            {/* WhatsApp Green Chat Header */}
            <div className="bg-[#202c33] text-white px-2 py-1 flex items-center justify-between border-b border-white/5 shadow-xs">
              <div className="flex items-center gap-1.5 min-w-0">
                <ArrowLeft className="w-2.5 h-2.5 cursor-pointer text-slate-400 hover:text-white shrink-0" />
                <div className="relative shrink-0">
                  <div className="w-5 h-5 rounded-full bg-[#00a884] text-white font-bold flex items-center justify-center text-[8px] shadow-xs">
                    W
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-[#25d366] ring-1 ring-[#202c33]" />
                </div>
                <div className="min-w-0">
                  <div className="text-[8.5px] font-bold text-white flex items-center gap-0.5 leading-tight truncate">
                    <span>Wapzio Store</span>
                    <span className="text-emerald-400 text-[7px]">✓</span>
                  </div>
                  <div className="text-[6.5px] text-[#25d366] font-medium leading-none">Online</div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-slate-400">
                <Video className="w-2.5 h-2.5 hover:text-white cursor-pointer" />
                <Phone className="w-2.5 h-2.5 hover:text-white cursor-pointer" />
                <MoreVertical className="w-2.5 h-2.5 hover:text-white cursor-pointer" />
              </div>
            </div>

            {/* WhatsApp Chat Message Thread */}
            <div className="p-1.5 space-y-1.5 text-[7.5px] h-[190px] sm:h-[198px] flex flex-col justify-start bg-[#0b141a] [background-image:radial-gradient(#1f2c34_1px,transparent_1px)] [background-size:10px_10px] overflow-hidden">
              
              {/* Message 1: Customer Incoming Message with CTWA Meta Ad Card Attachment */}
              <div className="self-end bg-[#005c4b] text-white p-1 rounded-xl rounded-tr-xs max-w-[92%] shadow-sm space-y-0.5">
                {/* Meta Ad Context Box */}
                <div className="bg-[#025141] p-1 rounded-md border border-emerald-600/40 flex items-center gap-1">
                  <img
                    src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=100&h=100&fit=crop"
                    alt="Ad Thumbnail"
                    className="w-5 h-5 rounded object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-[6px] text-emerald-300 font-bold uppercase tracking-wider">Ad • Wapzio Store</div>
                    <div className="text-[7px] font-bold text-white truncate leading-tight">Nordic Velvet Lounger</div>
                  </div>
                </div>

                <p className="text-[7.5px] leading-tight text-[#e9edef] px-0.5">
                  Hi! I saw your ad on Instagram. Can I get the 25% discount code?
                </p>
                <div className="flex items-center justify-end gap-0.5 text-[6px] text-emerald-200/80">
                  <span>11:30 AM</span>
                  <span className="text-[#53bdeb] font-bold">✓✓</span>
                </div>
              </div>

              {/* Message 2: Automated Business Reply with Instant Coupon */}
              <div className={`self-start bg-[#202c33] text-[#e9edef] p-1.5 rounded-xl rounded-tl-xs max-w-[95%] shadow-sm space-y-1 transition-all duration-300 ${
                chatStep >= 2 ? "opacity-100 translate-y-0" : "opacity-90 translate-y-0"
              }`}>
                <p className="text-[7.5px] leading-tight text-[#e9edef]">
                  Hello! 👋 We&apos;ve unlocked your <strong>25% OFF</strong> discount:
                </p>
                
                {/* Promo Code Highlight Box */}
                <div className="bg-[#111b21] border border-emerald-500/40 p-1 rounded-md flex items-center justify-between">
                  <div>
                    <span className="text-[6px] text-slate-400 block">Promo Code</span>
                    <span className="text-[8px] font-mono font-bold text-[#25d366]">SUMMER25</span>
                  </div>
                  <span className="text-[6.5px] bg-[#00a884] text-white px-1 py-0.2 rounded font-bold">
                    Applied!
                  </span>
                </div>

                {/* Interactive Action Buttons */}
                <div className="space-y-0.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => setSelectedAction("buy")}
                    className={`w-full py-0.5 px-1.5 rounded-md text-[7px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                      selectedAction === "buy" || chatStep >= 3
                        ? "bg-[#00a884] text-white shadow-xs"
                        : "bg-[#111b21] hover:bg-[#111b21]/80 text-[#00a884] border border-[#00a884]/40"
                    }`}
                  >
                    <ShoppingCart className="w-2.5 h-2.5 shrink-0" />
                    <span>Buy Now for $89 ($120)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedAction("catalog")}
                    className="w-full py-0.5 px-1.5 rounded-md text-[7px] font-medium bg-[#111b21] text-slate-300 border border-white/10 flex items-center justify-center gap-1 hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <Package className="w-2.5 h-2.5 shrink-0 text-slate-400" />
                    <span>View Fabric &amp; Specs</span>
                  </button>
                </div>

                <div className="text-[6px] text-[#8696a0] text-right">11:30 AM</div>
              </div>

              {/* Message 3: 1-Click Order Link Confirmation */}
              {chatStep >= 3 && (
                <div className="self-start bg-[#202c33] text-[#e9edef] p-1 rounded-xl rounded-tl-xs max-w-[92%] shadow-sm space-y-0.5 animate-fadeIn">
                  <p className="text-[7px] text-emerald-400 font-bold flex items-center gap-0.5">
                    <CheckCircle2 className="w-2 h-2" />
                    Instant Checkout Ready!
                  </p>
                  <div className="p-0.5 bg-[#111b21] rounded border border-white/10 flex items-center justify-between text-[6.5px]">
                    <span className="text-slate-300 truncate">wapzio.shop/pay/25</span>
                    <span className="font-bold text-[#00a884] bg-[#00a884]/20 px-1 rounded">Pay $89</span>
                  </div>
                </div>
              )}

            </div>

            {/* Bottom WhatsApp Message Input Bar */}
            <div className="bg-[#1f2c34] p-1 flex items-center gap-1 border-t border-white/5">
              <Smile className="w-2.5 h-2.5 text-slate-400 cursor-pointer" />
              <div className="flex-1 bg-[#2a3942] rounded-full px-2 py-0.5 text-[7px] text-slate-400 border border-white/5">
                Type a message
              </div>
              <Paperclip className="w-2.5 h-2.5 text-slate-400 cursor-pointer" />
              <Camera className="w-2.5 h-2.5 text-slate-400 cursor-pointer" />
              <div className="w-4 h-4 rounded-full bg-[#00a884] text-white flex items-center justify-center text-[7px] shadow-xs">
                <Mic className="w-2.5 h-2.5" />
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Bottom Live Analytics Strip */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-[9.5px] sm:text-[10px] text-slate-500 font-medium z-20">
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <strong className="text-slate-900">Instant</strong> Lead Capture
        </span>
        <span>
          <strong className="text-slate-900">+45%</strong> Higher ROAS
        </span>
        <span>
          <strong className="text-slate-900">1-Tap</strong> WhatsApp Ads
        </span>
      </div>
    </div>
  );
}

export default Features;
