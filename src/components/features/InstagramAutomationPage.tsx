"use client";

import React, { useState } from "react";
import ProductLayout from "@/src/components/product/ProductLayout";
import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import {
  Instagram,
  MessageCircle,
  Sparkles,
  Zap,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  Camera,
  ChevronDown,
  ChevronUp,
  ShoppingBag,
  GraduationCap,
  Building,
  ArrowUpRight,
  ShieldCheck,
  Clock,
  MessageSquare,
  Bot,
  FileText,
  SlidersHorizontal,
  Lock,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ScrollReveal } from "@/src/components/landing/ScrollReveal";

export default function InstagramAutomationPage() {
  const router = useRouter();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<number>(0);

  const stats = [
    { value: "4.8x", label: "DM Lead Conversion", desc: "Instant automated lead magnet & link delivery" },
    { value: "<2 Sec", label: "Comment-to-DM Speed", desc: "Deliver links while buyer intent is surging" },
    { value: "100%", label: "Official Meta API Approved", desc: "Completely safe from shadowbans or account blocks" },
    { value: "300%", label: "Story Mention Engagement", desc: "Turn shoutouts into direct sales conversations" },
  ];

  const workflowSteps = [
    {
      step: "01",
      title: "Connect Instagram Pro",
      desc: "Connect your Instagram Business or Creator account in 1-click using official Meta OAuth login.",
      badge: "Official Meta API",
    },
    {
      step: "02",
      title: "Set Keyword Triggers",
      desc: "Choose any Reel, Post, or Story and set trigger keywords like 'LINK', 'PRICE', 'PROMO', or 'BOOK'.",
      badge: "Keywords & AI",
    },
    {
      step: "03",
      title: "Craft DM & Public Reply",
      desc: "Customize randomized public comment replies and build interactive DM buttons with direct links.",
      badge: "Conversational UI",
    },
    {
      step: "04",
      title: "Capture Leads & Sync CRM",
      desc: "Automatically collect verified phone numbers and emails, or trigger follow-ups on WhatsApp.",
      badge: "CRM & WhatsApp Sync",
    },
  ];

  const features = [
    {
      icon: <MessageCircle className="w-6 h-6 text-pink-500" />,
      title: "Comment-to-DM Auto-Responder",
      description: "When followers comment a keyword (like 'LINK', 'PRICE', 'INFO') on your Posts or Reels, send the direct link to their DMs instantly with a public reply.",
      highlights: ["Automatic public comment reply randomization", "Private DM link delivery in under 2 seconds", "Filters emojis, spam & specific keywords"],
    },
    {
      icon: <Camera className="w-6 h-6 text-purple-500" />,
      title: "Story Mention & Tag Auto-Engager",
      description: "Automatically thank users when they tag your account in their Instagram Stories, deliver exclusive discount codes, and spark warm conversations.",
      highlights: ["Instant auto-reply on brand story tags", "Dynamic reward coupon delivery", "Build authentic follower brand loyalty"],
    },
    {
      icon: <Zap className="w-6 h-6 text-rose-500" />,
      title: "Conversational DM Funnels & Lead Capture",
      description: "Qualify leads directly inside Instagram DMs with interactive quick-reply buttons, email/phone capture, and appointment booking links.",
      highlights: ["Capture phone numbers & sync to WhatsApp", "Interactive button menus in DMs", "Auto-export leads to CRM & Google Sheets"],
    },
    {
      icon: <TrendingUp className="w-6 h-6 text-pink-600" />,
      title: "Live Story & Reel CTA Analytics",
      description: "Track which reels and posts generate the most DM conversations, link clicks, email captures, and direct purchases.",
      highlights: ["Post-by-post conversion analytics", "DM response time & engagement tracking", "UTM revenue attribution"],
    },
  ];

  const templates = [
    {
      category: "Creators & Influencers",
      icon: <Sparkles className="w-5 h-5 text-pink-500" />,
      title: "Viral Reel Lead Magnet & Freebie Delivery",
      description: "Deliver your free cheat sheet, workout plan, recipe book, or affiliate links to thousands of commenters on autopilot while your reel trends.",
      stats: "3.8x more link clicks than 'Link in Bio'",
      steps: [
        "Reel Call to Action: 'Comment GUIDE to get the free Notion template!'",
        "Trigger Keyword: 'GUIDE' or 'FREE'",
        "Public Comment Auto-Reply: 'Sent to your inbox! Check your DMs 📩'",
        "Private DM: Delivers instant high-res PDF download + asks for email to join newsletter",
      ],
    },
    {
      category: "D2C & E-Commerce",
      icon: <ShoppingBag className="w-5 h-5 text-purple-500" />,
      title: "Product Inquiries & Instant Discount Codes",
      description: "When shoppers comment on new product drops asking for price or size, send a personalized 15% discount link that opens straight to the checkout cart.",
      stats: "32% higher same-day checkout rate",
      steps: [
        "Trigger: Comment 'SHOP' or 'PRICE' on product showcase Reel",
        "Public Reply: 'Just sent your exclusive 15% discount code to DMs 🎁'",
        "DM Flow: Interactive buttons with size options (S/M/L) + direct pre-filled checkout link",
        "WhatsApp Sync: Opts-in user for WhatsApp shipping notifications",
      ],
    },
    {
      category: "Coaches & EdTech",
      icon: <GraduationCap className="w-5 h-5 text-rose-500" />,
      title: "Webinar Registration & Masterclass Booking",
      description: "Turn comments into registered attendees. Collect verified attendee emails and phone numbers inside DMs and auto-send calendar invites.",
      stats: "75% completion rate in chat vs 25% on landing pages",
      steps: [
        "Trigger: Comment 'CLASS' on educational video",
        "DM Interaction: 'What is your primary goal?' (Career / Freelancing / Scaling)",
        "Lead Capture Node: Validates email & mobile number inside DM chat",
        "Confirmation: Calendar invite dispatched + reminder drip scheduled",
      ],
    },
    {
      category: "Local Businesses & Clinics",
      icon: <Building className="w-5 h-5 text-pink-600" />,
      title: "Menu Dispatch, Pricing & Table Reservations",
      description: "Instantly respond to Story mentions and DMs with your restaurant menu, service price list, or direct table booking link without keeping customers waiting.",
      stats: "< 2 seconds average response time",
      steps: [
        "Trigger: User sends DM asking 'What are your hours?' or mentions brand in Story",
        "Auto-Response: Delivers high-res menu/service catalog + Google Maps location",
        "Action Button: 'Reserve Table' / 'Book Consultation'",
        "Agent Escalation: If user has special request, transfers to live staff inbox",
      ],
    },
  ];

  const safeguards = [
    {
      icon: <ShieldCheck className="w-6 h-6 text-pink-500" />,
      title: "Official Meta Graph API Integration",
      desc: "Wapzio connects directly via Meta's verified Instagram Graph API. No passwords stored, zero scraping, and 100% compliant with Instagram Developer policies.",
    },
    {
      icon: <SlidersHorizontal className="w-6 h-6 text-purple-500" />,
      title: "Randomized Comment Variations",
      desc: "Set multiple public reply variations with varying phrasing and emojis so your replies look natural, prevent spam flags, and boost Instagram reach.",
    },
    {
      icon: <Clock className="w-6 h-6 text-rose-500" />,
      title: "Smart Rate Limiting & Delays",
      desc: "Built-in intelligent throttling ensures your account stays well within Meta's API thresholds during massive viral spikes with tens of thousands of comments.",
    },
    {
      icon: <Lock className="w-6 h-6 text-pink-600" />,
      title: "Zero Shadowban Guarantee",
      desc: "Because all interactions happen through official Meta endpoints, your account is completely protected against shadowbans, action blocks, or suspensions.",
    },
  ];

  const capabilities = [
    {
      title: "Public Comment Auto-Reply",
      desc: "Randomize public comment replies with emojis so your post gets boosted by the Instagram algorithm without looking automated.",
      badge: "Algorithm Booster",
    },
    {
      title: "Instant Direct Message Links",
      desc: "Send high-converting CTA buttons, external URLs, PDF links, and discount codes directly to the commenter's inbox.",
      badge: "Sub-2s Delivery",
    },
    {
      title: "Story Mention Auto-Responder",
      desc: "Never miss a brand tag. Automatically thank users in DMs with custom discount vouchers when they mention your profile in their stories.",
      badge: "Viral UGC",
    },
    {
      title: "Instagram to WhatsApp Bridge",
      desc: "Collect phone numbers in Instagram DMs and immediately trigger automated WhatsApp conversations to close high-ticket deals.",
      badge: "Omnichannel Sync",
    },
    {
      title: "Unified Multi-Agent Inbox",
      desc: "Handle Instagram DMs, WhatsApp messages, and Facebook chats in one shared team inbox with role-based agent assignments.",
      badge: "Shared Inbox",
    },
    {
      title: "100% Meta Graph API Compliant",
      desc: "Zero scraping or insecure browser automation. Connected directly through official Meta APIs to keep your account 100% safe.",
      badge: "Ban-Proof",
    },
  ];

  const relatedSolutions = [
    {
      title: "WhatsApp Automation",
      desc: "Visual drag-and-drop chatbot builder for WhatsApp drip campaigns, menus, and webhooks.",
      href: "/whatsapp-automation",
      icon: <MessageSquare className="w-5 h-5 text-emerald-500" />,
    },
    {
      title: "WhatsApp CRM & Team Inbox",
      desc: "Centralize customer conversations, Kanban pipelines, and team assignments in one place.",
      href: "/whatsapp-crm",
      icon: <MessageCircle className="w-5 h-5 text-teal-500" />,
    },
    {
      title: "AI Voice & Call Agent",
      desc: "Autonomous conversational AI voice agent for inbound and outbound qualification calls.",
      href: "/ai-call-agent",
      icon: <Bot className="w-5 h-5 text-cyan-500" />,
    },
    {
      title: "WhatsApp Forms & Flows",
      desc: "Embed native multi-step lead capture forms and surveys directly inside WhatsApp.",
      href: "/product/whatsapp_forms",
      icon: <FileText className="w-5 h-5 text-pink-500" />,
    },
  ];

  const faqs = [
    {
      q: "What is Instagram automation?",
      a: "Instagram automation is software that automatically responds to follower interactions on Instagram—such as post or Reel comments, direct messages, and Story mentions—using approved Meta Graph API workflows.",
    },
    {
      q: "How does Instagram Comment-to-DM automation work?",
      a: "When a follower comments a specified trigger keyword on your Reel or Post, Wapzio automatically publishes a randomized public comment reply and sends the requested link, coupon, or lead magnet directly to their DM inbox within 2 seconds.",
    },
    {
      q: "Can Instagram comments trigger a direct message (DM)?",
      a: "Yes! You can configure specific trigger keywords (e.g. 'LINK', 'PRICE', 'GUIDE') on any Instagram Post or Reel to trigger instant automated DM link delivery.",
    },
    {
      q: "Can Instagram DMs be automated?",
      a: "Yes! You can build automated DM conversation funnels with interactive buttons, capture contact details (email/phone), answer FAQs 24/7, and route complex chats to live agents.",
    },
    {
      q: "Can Story mentions trigger automation?",
      a: "Yes. Whenever a customer, client, or influencer tags your Instagram handle in their Story, Wapzio immediately sends a personalized thank-you message or discount coupon to their DMs.",
    },
    {
      q: "Is Instagram automation connected through Meta's official API?",
      a: "Yes! Wapzio operates 100% through the official Meta Instagram Graph API, ensuring your business profile stays completely compliant without risky browser scraping.",
    },
    {
      q: "Can human agents take over Instagram conversations in real-time?",
      a: "Yes. Inquiries can be handed off seamlessly to human agents inside the unified Wapzio Shared Team Inbox alongside WhatsApp and Facebook chats.",
    },
  ];

  return (
    <ProductLayout>
      <div className="relative overflow-x-hidden bg-white text-slate-800 font-sans selection:bg-pink-500 selection:text-white">
        {/* HERO */}
        <section className="relative pt-6 sm:pt-10 lg:pt-14 pb-16 sm:pb-24 overflow-hidden bg-gradient-to-b from-pink-50/50 via-white to-slate-50/40 border-b border-slate-100">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              
              <div className="lg:col-span-6 text-center lg:text-left">
                <ScrollReveal variant="fade-up" delay={50}>
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pink-100/70 border border-pink-200/80 text-pink-800 text-xs sm:text-sm font-semibold mb-6">
                    <Instagram className="w-4 h-4 text-pink-600" />
                    Official Meta Instagram Automation
                  </div>
                </ScrollReveal>
                
                <ScrollReveal variant="fade-up" delay={120}>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15] mb-6 max-w-xl mx-auto lg:mx-0">
                    <span className="bg-gradient-to-r from-pink-600 via-purple-600 to-rose-600 bg-clip-text text-transparent">Instagram Automation Platform</span> for Comments, Stories & DMs
                  </h1>
                </ScrollReveal>
                
                <ScrollReveal variant="fade-up" delay={180}>
                  <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
                    Automatically send links to anyone who comments on your Reels, reply to Story mentions instantly, and qualify leads inside Instagram DMs 24/7.
                  </p>
                </ScrollReveal>

                <ScrollReveal variant="fade-up" delay={240}>
                  <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-8">
                    <Button
                      onClick={() => router.push(ROUTES.SignUp)}
                      className="w-full sm:w-auto bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-bold px-8 py-6 rounded-xl shadow-lg shadow-pink-600/20 transition-all hover:scale-[1.02]"
                    >
                      Start Automating Instagram <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => router.push("/#pricing")}
                      className="w-full sm:w-auto border-slate-300 hover:bg-slate-50 text-slate-700 font-bold px-7 py-6 rounded-xl"
                    >
                      View Pricing Plans
                    </Button>
                  </div>
                </ScrollReveal>

                <ScrollReveal variant="fade-up" delay={300}>
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs sm:text-sm text-slate-500 font-medium">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-pink-600" /> Auto Comment-to-DM
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-pink-600" /> Story Mention Auto-Reply
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-pink-600" /> Official Meta Graph API
                    </span>
                  </div>
                </ScrollReveal>
              </div>

              {/* Instagram Visual Hero Image */}
              <div className="lg:col-span-6 flex items-center justify-center lg:justify-end">
                <ScrollReveal variant="fade-up" delay={200} className="w-full">
                  <div className="relative w-full max-w-[780px] xl:max-w-[880px] mx-auto lg:ml-auto">
                    <Image
                      src="/assets/images/instagram-automation-hero.png"
                      alt="Wapzio Instagram Automation Engine"
                      width={1400}
                      height={1000}
                      priority
                      className="w-full h-auto object-contain drop-shadow-2xl scale-105 sm:scale-110 lg:scale-115 origin-center lg:origin-right transition-transform"
                    />
                  </div>
                </ScrollReveal>
              </div>

            </div>
          </div>
        </section>

        {/* STATS */}
        <section className="py-12 bg-slate-900 text-white border-y border-slate-800">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              {stats.map((stat, i) => (
                <ScrollReveal key={i} variant="card" delay={i * 90}>
                  <div className="text-center sm:text-left">
                    <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-pink-400 tracking-tight mb-1">
                      {stat.value}
                    </div>
                    <div className="text-sm font-bold text-slate-200 mb-1">{stat.label}</div>
                    <div className="text-xs text-slate-400">{stat.desc}</div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS SECTION */}
        <section className="py-20 bg-slate-50 border-b border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <span className="text-xs font-bold uppercase tracking-wider text-pink-600 bg-pink-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  Easy Setup Flow
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  How Instagram Comment-to-DM Automation Works
                </h2>
                <p className="text-slate-600 mt-3 text-base sm:text-lg">
                  Automate Reel comment replies, direct message link delivery, and lead qualification in 4 simple steps.
                </p>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {workflowSteps.map((ws, i) => (
                <ScrollReveal key={i} variant="card" delay={i * 100}>
                  <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative group hover:border-pink-500/50 hover:shadow-md transition-all duration-300 h-full">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-2xl font-black text-pink-600">{ws.step}</span>
                      <span className="text-[11px] font-semibold text-pink-800 bg-pink-50 border border-pink-200 px-2.5 py-0.5 rounded-full">
                        {ws.badge}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">{ws.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{ws.desc}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURES GRID */}
        <section className="py-20 bg-white">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <span className="text-xs font-bold uppercase tracking-wider text-pink-600 bg-pink-50 px-3.5 py-1.5 rounded-full border border-pink-100 mb-3 inline-block">
                  Instagram Suite
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  Scale Your Social Funnel with Automated Direct Messaging
                </h2>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {features.map((f, i) => (
                <ScrollReveal key={i} variant="fade-up" delay={i * 100}>
                  <div className="bg-slate-50/70 hover:bg-slate-50 rounded-2xl p-8 border border-slate-200/80 hover:border-pink-500/40 hover:shadow-xl transition-all duration-300 h-full">
                    <div className="w-12 h-12 rounded-xl bg-white shadow-sm border border-slate-200 flex items-center justify-center mb-5">
                      {f.icon}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">{f.title}</h3>
                    <p className="text-slate-600 text-sm leading-relaxed mb-6">{f.description}</p>
                    <ul className="space-y-2.5">
                      {f.highlights.map((h, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 font-medium">
                          <CheckCircle2 className="w-4 h-4 text-pink-500 shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* USE CASES & TEMPLATES (INTERACTIVE TABS) */}
        <section className="py-20 bg-slate-900 text-white border-y border-slate-800">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-3xl mx-auto mb-14">
                <span className="text-xs font-bold uppercase tracking-wider text-pink-400 bg-pink-950/80 border border-pink-800/60 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  Industry Playbooks
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  High-Converting Instagram Automation Recipes
                </h2>
                <p className="text-slate-300 mt-3 text-base sm:text-lg">
                  Deploy pre-tested Instagram comment-to-DM strategies proven to multiply link clicks and sales.
                </p>
              </div>
            </ScrollReveal>

            {/* Template Selectors */}
            <ScrollReveal variant="fade-up" delay={100}>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 max-w-4xl mx-auto mb-10">
                {templates.map((tpl, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedTemplate(i)}
                    className={`flex items-center gap-2.5 p-3.5 rounded-xl border text-xs sm:text-sm font-bold transition-all text-left ${
                      selectedTemplate === i
                        ? "bg-gradient-to-r from-pink-600 to-rose-600 border-pink-400 text-white shadow-lg shadow-pink-600/30"
                        : "bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
                    }`}
                  >
                    <div className="shrink-0">{tpl.icon}</div>
                    <span className="truncate">{tpl.category}</span>
                  </button>
                ))}
              </div>
            </ScrollReveal>

            {/* Active Template Showcase Card */}
            <ScrollReveal variant="fade-up" delay={150}>
              <div className="max-w-4xl mx-auto bg-slate-950/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-800">
                  <div>
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-pink-400 mb-1">
                      {templates[selectedTemplate].category}
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-white">
                      {templates[selectedTemplate].title}
                    </h3>
                  </div>
                  <div className="bg-pink-950 border border-pink-500/40 text-pink-300 text-xs font-bold px-3 py-1.5 rounded-lg shrink-0 self-start sm:self-auto">
                    🔥 {templates[selectedTemplate].stats}
                  </div>
                </div>

                <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
                  {templates[selectedTemplate].description}
                </p>

                <div className="space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Execution Strategy:</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {templates[selectedTemplate].steps.map((step, idx) => (
                      <div key={idx} className="bg-slate-900/80 border border-slate-800/90 p-3 rounded-xl flex items-start gap-2.5 text-xs text-slate-200">
                        <span className="bg-pink-500/20 text-pink-400 font-bold px-1.5 py-0.5 rounded text-[10px] shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <span className="text-xs text-slate-400">Ready to launch in 1 click on your profile</span>
                  <Button
                    onClick={() => router.push(ROUTES.SignUp)}
                    className="w-full sm:w-auto bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white font-bold px-6 py-2.5 rounded-lg text-xs sm:text-sm"
                  >
                    Use This Strategy Free <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Button>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* SECURITY & COMPLIANCE SECTION */}
        <section className="py-20 bg-slate-50 border-b border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <span className="text-xs font-bold uppercase tracking-wider text-pink-600 bg-pink-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  Meta Compliance
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  100% Safe, Official & Ban-Proof Architecture
                </h2>
                <p className="text-slate-600 mt-3 text-base sm:text-lg">
                  Protect your brand reputation with official Meta-certified API connections that guarantee zero shadowbans.
                </p>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {safeguards.map((item, i) => (
                <ScrollReveal key={i} variant="card" delay={i * 90}>
                  <div className="bg-white rounded-2xl p-6 border border-slate-200 hover:border-pink-500/40 hover:shadow-lg transition-all duration-300 h-full">
                    <div className="w-12 h-12 rounded-xl bg-pink-50 border border-pink-100 flex items-center justify-center mb-4">
                      {item.icon}
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mb-2">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* CORE CAPABILITIES GRID */}
        <section className="py-20 bg-white border-b border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <span className="text-xs font-bold uppercase tracking-wider text-pink-600 bg-pink-50 px-3.5 py-1.5 rounded-full border border-pink-100 mb-3 inline-block">
                  Engine Highlights
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  Everything You Need to Dominate Instagram DM Sales
                </h2>
                <p className="text-slate-600 mt-3 text-base sm:text-lg">
                  Designed for creators, growth marketers, and modern brands that want maximum engagement without the manual grind.
                </p>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {capabilities.map((cap, i) => (
                <ScrollReveal key={i} variant="card" delay={i * 80}>
                  <div className="bg-slate-50/70 hover:bg-white rounded-2xl p-6 border border-slate-200 hover:border-pink-500/40 hover:shadow-lg transition-all duration-300 h-full">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold uppercase tracking-wide text-pink-700 bg-pink-100/70 px-2.5 py-1 rounded-md">
                        {cap.badge}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mb-2">{cap.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{cap.desc}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* COMPARISON TABLE: AUTOMATED VS MANUAL DMING */}
        <section className="py-20 bg-white border-t border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <span className="text-xs font-bold uppercase tracking-wider text-pink-600 bg-pink-50 px-3.5 py-1.5 rounded-full border border-pink-100 mb-3 inline-block">
                  ROI Comparison
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  Automated Instagram DM Funnels vs Manual Chatting
                </h2>
              </div>
            </ScrollReveal>

            <ScrollReveal variant="fade-up" delay={120}>
              <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="grid grid-cols-3 bg-slate-900 text-white text-xs sm:text-sm font-bold p-4">
                  <div>Metric / Capability</div>
                  <div className="text-pink-400">Wapzio Instagram Automation</div>
                  <div className="text-slate-400">Manual DM Responses</div>
                </div>

                <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                  <div className="grid grid-cols-3 p-4 items-center">
                    <div className="font-semibold text-slate-900">Lead Response Speed</div>
                    <div className="text-pink-700 font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-pink-600 shrink-0" /> Under 2 seconds (Instant)
                    </div>
                    <div className="text-slate-500">2 to 8 hours (Lost buyer intent)</div>
                  </div>

                  <div className="grid grid-cols-3 p-4 items-center bg-slate-50/50">
                    <div className="font-semibold text-slate-900">Viral Reel Scalability</div>
                    <div className="text-pink-700 font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-pink-600 shrink-0" /> Handles 10,000+ comments effortlessly
                    </div>
                    <div className="text-slate-500">Manual typing burnout & limits</div>
                  </div>

                  <div className="grid grid-cols-3 p-4 items-center">
                    <div className="font-semibold text-slate-900">Story Mentions & Shoutouts</div>
                    <div className="text-pink-700 font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-pink-600 shrink-0" /> 100% replied with instant reward coupon
                    </div>
                    <div className="text-slate-500">Easily buried in notification tray</div>
                  </div>

                  <div className="grid grid-cols-3 p-4 items-center bg-slate-50/50">
                    <div className="font-semibold text-slate-900">Cross-Platform Sync</div>
                    <div className="text-pink-700 font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-pink-600 shrink-0" /> Auto-sync to WhatsApp & CRM
                    </div>
                    <div className="text-slate-500">Copy-pasting into spreadsheets</div>
                  </div>

                  <div className="grid grid-cols-3 p-4 items-center">
                    <div className="font-semibold text-slate-900">Algorithm Reach Boost</div>
                    <div className="text-pink-700 font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-pink-600 shrink-0" /> High comment velocity triggers virality
                    </div>
                    <div className="text-slate-500">Slow engagement limits reach</div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* RELATED SOLUTIONS CROSS-LINKS */}
        <section className="py-20 bg-slate-50 border-t border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-3xl mx-auto mb-14">
                <span className="text-xs font-bold uppercase tracking-wider text-pink-600 bg-pink-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  Explore More Solutions
                </span>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                  Connect All Your Customer Channels
                </h2>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedSolutions.map((sol, i) => (
                <ScrollReveal key={i} variant="card" delay={i * 90}>
                  <Link
                    href={sol.href}
                    className="bg-white rounded-2xl p-6 border border-slate-200 hover:border-pink-500/50 hover:shadow-lg transition-all group flex flex-col justify-between h-full"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-4 group-hover:bg-pink-50 transition-colors">
                        {sol.icon}
                      </div>
                      <h4 className="text-base font-bold text-slate-900 group-hover:text-pink-600 transition-colors mb-2 flex items-center justify-between">
                        <span>{sol.title}</span>
                        <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-pink-600" />
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">{sol.desc}</p>
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-100 text-xs font-bold text-pink-600 flex items-center gap-1">
                      Explore Solution <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </Link>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ ACCORDION */}
        <section className="py-20 bg-white border-t border-slate-200">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <ScrollReveal variant="fade-up">
              <div className="text-center mb-14">
                <span className="text-xs font-bold uppercase tracking-wider text-pink-600 bg-pink-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  FAQ
                </span>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                  Instagram Automation Questions
                </h2>
              </div>
            </ScrollReveal>

            <div className="space-y-4">
              {faqs.map((faq, i) => {
                const isOpen = activeFaq === i;
                return (
                  <ScrollReveal key={i} variant="fade-up" delay={i * 60}>
                    <div className="border border-slate-200 rounded-xl overflow-hidden transition-all bg-white">
                      <button
                        onClick={() => setActiveFaq(isOpen ? null : i)}
                        className="w-full flex items-center justify-between p-5 text-left font-bold text-slate-900 hover:text-pink-600 cursor-pointer"
                      >
                        <span className="text-sm sm:text-base">{faq.q}</span>
                        {isOpen ? <ChevronUp className="w-5 h-5 text-pink-600 shrink-0" /> : <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />}
                      </button>
                      {isOpen && (
                        <div className="p-5 pt-0 text-slate-600 text-sm leading-relaxed border-t border-slate-100 bg-slate-50/50">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* BOTTOM CTA */}
        <section className="py-16 bg-gradient-to-br from-[#1c0816] via-slate-900 to-[#0d0410] text-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
            <ScrollReveal variant="fade-up">
              <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-5">
                Supercharge Your Instagram Conversions Today
              </h2>
              <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto mb-8">
                Connect your Instagram account in under 2 minutes and start automating Reel comment leads instantly.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button
                  onClick={() => router.push(ROUTES.SignUp)}
                  className="w-full sm:w-auto bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white font-bold px-8 py-6 rounded-xl shadow-xl shadow-pink-500/20 text-base"
                >
                  Connect Instagram Free
                </Button>
                <Button
                  variant="unstyled"
                  onClick={() => router.push("/#pricing")}
                  className="w-full sm:w-auto inline-flex items-center justify-center border border-white/20 hover:border-white/40 bg-white/5 hover:bg-white/10 text-white font-bold px-8 py-4 rounded-xl text-base transition-all"
                >
                  View Plans
                </Button>
              </div>
            </ScrollReveal>
          </div>
        </section>
      </div>
    </ProductLayout>
  );
}
