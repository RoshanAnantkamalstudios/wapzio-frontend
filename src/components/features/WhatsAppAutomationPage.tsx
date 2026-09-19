"use client";

import React, { useState } from "react";
import ProductLayout from "@/src/components/product/ProductLayout";
import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import {
  GitBranch,
  Zap,
  Bot,
  Layers,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Sliders,
  Send,
  Workflow,
  MessageSquareCode,
  Clock,
  ChevronDown,
  ChevronUp,
  ShoppingBag,
  Building2,
  Stethoscope,
  Headphones,
  Database,
  ArrowUpRight,
  PhoneCall,
  MessageCircle,
  FileText,
  SlidersHorizontal,
  Check,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ScrollReveal } from "@/src/components/landing/ScrollReveal";
import RelatedPages from "@/src/components/seo/RelatedPages";

export default function WhatsAppAutomationPage() {
  const router = useRouter();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<number>(0);

  const stats = [
    { value: "10x", label: "Faster Response Time", desc: "Instant automated conversational replies" },
    { value: "65%", label: "Support Ticket Reduction", desc: "Automate routine FAQs and status checks" },
    { value: "24/7", label: "Always-On Lead Capture", desc: "Collect customer data around the clock" },
    { value: "0 Code", label: "Visual Flow Builder", desc: "Drag, drop & connect nodes visually" },
  ];

  const features = [
    {
      icon: <Workflow className="w-6 h-6 text-emerald-500" />,
      title: "Visual Drag & Drop Workflow Canvas",
      description: "Build branching chatbot paths, multi-choice interactive buttons, list messages, and carousel menus with a fluid canvas editor.",
      highlights: ["No technical coding required", "Interactive buttons, lists & quick replies", "Real-time flow simulation test runner"],
    },
    {
      icon: <Clock className="w-6 h-6 text-teal-500" />,
      title: "Automated Drip Broadcast Sequences",
      description: "Nurture prospects with timed educational content, onboarding steps, and promotional nudges over hours, days, or weeks automatically.",
      highlights: ["Timezone-aware delivery scheduling", "Branch sequence based on user interaction", "Stop sequence immediately on target conversion"],
    },
    {
      icon: <Zap className="w-6 h-6 text-cyan-500" />,
      title: "Dynamic Webhook & API Connectors",
      description: "Fetch live order status, generate dynamic PDF invoices, check inventory, and push leads straight into your CRM without writing backend code.",
      highlights: ["REST API HTTP Request nodes", "Custom variable extraction & storage", "Integrates with Shopify, HubSpot, Google Sheets & Webhooks"],
    },
    {
      icon: <Bot className="w-6 h-6 text-emerald-600" />,
      title: "Hybrid AI + Human Fallback",
      description: "Combine rule-based deterministic flows with generative AI nodes for open-ended questions, with instant seamless human agent escalation.",
      highlights: ["AI Knowledge Base fallback node", "Sentiment-triggered live agent assignment", "Context retention across conversation transitions"],
    },
  ];

  const workflowSteps = [
    {
      step: "01",
      title: "Choose Your Trigger",
      desc: "Trigger flows on incoming keywords, ad clicks (CTWA), QR scans, website actions, or real-time Shopify/CRM webhooks.",
      badge: "Inbound & Outbound",
    },
    {
      step: "02",
      title: "Design Branching Logic",
      desc: "Connect interactive buttons, 10-item list menus, media carousels, conditions, delay timers, and dynamic forms with drag-and-drop ease.",
      badge: "No-Code Canvas",
    },
    {
      step: "03",
      title: "Simulate & Validate",
      desc: "Test every conversational path in the built-in live WhatsApp interactive simulator before pushing changes to live customers.",
      badge: "Zero-Risk Sandbox",
    },
    {
      step: "04",
      title: "Deploy & Scale Autonomously",
      desc: "Publish flows directly via the official Meta Cloud API with high throughput, zero number bans, and comprehensive analytics.",
      badge: "Meta Cloud API",
    },
  ];

  const templates = [
    {
      category: "E-Commerce & D2C",
      icon: <ShoppingBag className="w-5 h-5 text-emerald-500" />,
      title: "Abandoned Cart Recovery & Order Tracking",
      description: "Trigger an automated WhatsApp reminder with product photos, custom checkout links, and 1-click discount buttons 30 minutes after cart abandonment.",
      stats: "Recovers 28% of lost checkouts",
      steps: [
        "Webhook Trigger: Shopify 'cart_abandoned'",
        "Delay Node: Wait 30 minutes",
        "Send Interactive Message: Product preview + 10% OFF button",
        "Condition: If clicked ➔ Route to Checkout; If no reply ➔ Send gentle follow-up next morning",
      ],
    },
    {
      category: "Real Estate & High-Ticket",
      icon: <Building2 className="w-5 h-5 text-teal-500" />,
      title: "Instant Lead Qualification & Brochure Dispatch",
      description: "Qualify home seekers by budget and location preferences using interactive list menus, instantly deliver PDF brochures, and book site visits.",
      stats: "3.4x faster lead-to-meeting rate",
      steps: [
        "Trigger: Click-to-WhatsApp Ad or Website Widget",
        "Interactive Menu: Select Property Type (Villa / Apartment / Plot)",
        "Budget Selector: <$250k / $250k–$500k / $500k+",
        "Action Node: Auto-dispatch PDF brochure & notify assigned sales agent with lead score",
      ],
    },
    {
      category: "Clinics & Healthcare",
      icon: <Stethoscope className="w-5 h-5 text-cyan-500" />,
      title: "24/7 Appointment Booking & Reminders",
      description: "Let patients select doctors, pick available slots, get instant confirmation PDFs, and receive automated reminders 2 hours before the visit.",
      stats: "70% reduction in appointment no-shows",
      steps: [
        "Trigger: Keyword 'APPOINTMENT' or QR Code",
        "Interactive List: Choose Specialization / Doctor",
        "Date/Time Selection: Connected via Google Calendar API",
        "Automated Drip: Reminder sent 24h & 2h before consultation with clinic directions",
      ],
    },
    {
      category: "Support & SaaS",
      icon: <Headphones className="w-5 h-5 text-emerald-600" />,
      title: "Tier-1 Support Routing & AI Escalation",
      description: "Instantly resolve routine customer queries like order status, refund policies, and login issues, while smartly routing complex cases to live human reps.",
      stats: "65% instant first-contact resolution",
      steps: [
        "Trigger: Incoming Support Message",
        "AI Knowledge Node: Match against company docs & FAQs",
        "Resolution Check: 'Did this solve your issue?'",
        "Escalation Node: If 'No', assign to Live Team Inbox with conversation summary",
      ],
    },
  ];

  const nodeCapabilities = [
    {
      title: "Interactive Quick Replies",
      desc: "Add up to 3 clickable buttons for fast 1-tap user responses and lightning-quick decisions.",
      badge: "Buttons",
    },
    {
      title: "10-Item List Menus",
      desc: "Organize catalogs, product categories, or branch options in structured scrollable menus.",
      badge: "List Pickers",
    },
    {
      title: "WhatsApp Native Forms (Flows)",
      desc: "Collect multi-field lead forms, surveys, and bookings directly inside the WhatsApp chat UI.",
      badge: "Native Forms",
    },
    {
      title: "Media & Document Dispatch",
      desc: "Dynamically send PDF invoices, product images, videos, audio notes, and location pins.",
      badge: "Rich Media",
    },
    {
      title: "Custom HTTP / Webhook Nodes",
      desc: "Query your external databases, CRMs, or ERPs in real-time and inject dynamic variables.",
      badge: "REST APIs",
    },
    {
      title: "Conditional Smart Branching",
      desc: "Create IF/ELSE logic paths based on contact tags, VIP tier, previous spend, or message text.",
      badge: "Logic Nodes",
    },
  ];

  const relatedSolutions = [
    {
      title: "WhatsApp CRM & Team Inbox",
      desc: "Centralize multi-agent chats, Kanban deal pipelines, and team performance analytics.",
      href: "/whatsapp-crm",
      icon: <MessageCircle className="w-5 h-5 text-emerald-500" />,
    },
    {
      title: "AI Voice & Call Agent",
      desc: "Deploy autonomous conversational AI voice callers for inbound and outbound calling.",
      href: "/ai-call-agent",
      icon: <PhoneCall className="w-5 h-5 text-teal-500" />,
    },
    {
      title: "WhatsApp Forms & Flows",
      desc: "Embed native multi-step forms and surveys directly inside WhatsApp messages.",
      href: "/product/whatsapp_forms",
      icon: <FileText className="w-5 h-5 text-cyan-500" />,
    },
    {
      title: "Instagram DM Automation",
      desc: "Automate Instagram comments to DMs, story replies, and customer lead capture.",
      href: "/channel/instagram",
      icon: <Sparkles className="w-5 h-5 text-emerald-600" />,
    },
  ];

  const faqs = [
    {
      q: "Do I need coding experience to build WhatsApp automations?",
      a: "Not at all! Wapzio's visual workflow builder is 100% no-code. You can drag and drop trigger nodes, interactive message buttons, logic conditions, and webhooks in minutes.",
    },
    {
      q: "Can I automate WhatsApp notifications from my existing website or app?",
      a: "Yes. Wapzio provides instant REST APIs and inbound webhooks so your store or SaaS application can trigger automated WhatsApp messages on user actions (like signup, order placed, payment failed, etc.).",
    },
    {
      q: "What types of interactive messages can I send?",
      a: "You can send WhatsApp Quick Reply buttons (up to 3), Call-To-Action buttons, 10-item List menus, Product Catalog messages, Media files (PDF, images, videos), and WhatsApp interactive forms.",
    },
    {
      q: "How does the system handle messages outside business hours?",
      a: "You can configure time-based branching: automatically deploy custom out-of-office flows, collect contact details, or let your AI Agent handle inquiries until your team returns.",
    },
    {
      q: "Can I set up automated multi-day drip campaigns on WhatsApp?",
      a: "Yes! You can configure sequence delay timers (e.g. wait 2 hours, wait 3 days) to deliver automated onboarding, educational tips, review requests, and follow-ups with automatic condition checks.",
    },
    {
      q: "How does Wapzio ensure high message delivery rates without number bans?",
      a: "Wapzio connects directly to the official Meta Cloud API with intelligent rate-limiting, opt-out compliance filters, and automatic phone number quality monitoring.",
    },
  ];

  return (
    <ProductLayout>
      <div className="relative overflow-x-hidden bg-white text-slate-800 font-sans selection:bg-emerald-500 selection:text-white">
        {/* HERO */}
        <section className="relative pt-6 sm:pt-10 lg:pt-14 pb-16 sm:pb-24 overflow-hidden bg-gradient-to-b from-emerald-50/50 via-white to-slate-50/40 border-b border-slate-100">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              
              <div className="lg:col-span-6 text-center lg:text-left">
                <ScrollReveal variant="fade-up" delay={50}>
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/70 border border-emerald-200/80 text-emerald-800 text-xs sm:text-sm font-semibold mb-6">
                    <Workflow className="w-4 h-4 text-emerald-600" />
                    No-Code Conversational Workflow Engine
                  </div>
                </ScrollReveal>
                
                <ScrollReveal variant="fade-up" delay={120}>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.15] mb-6 max-w-xl mx-auto lg:mx-0">
                    <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">WhatsApp Automation</span> Without Code
                  </h1>
                </ScrollReveal>
                
                <ScrollReveal variant="fade-up" delay={180}>
                  <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
                    Create high-converting chatbots with our visual{" "}
                    <Link href="/product/automation_builder" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
                      WhatsApp chatbot builder
                    </Link>
                    , launch automated{" "}
                    <Link href="/product/broadcast_bulk_messages" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
                      WhatsApp broadcast software
                    </Link>{" "}
                    campaigns, and sync live webhooks without writing code.
                  </p>
                </ScrollReveal>

                <ScrollReveal variant="fade-up" delay={240}>
                  <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-8">
                    <Button
                      onClick={() => router.push(ROUTES.SignUp)}
                      className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 py-6 rounded-xl shadow-lg shadow-emerald-600/20 transition-all hover:scale-[1.02]"
                    >
                      Build First Flow Free <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => router.push("/#pricing")}
                      className="w-full sm:w-auto border-slate-300 hover:bg-slate-50 text-slate-700 font-bold px-7 py-6 rounded-xl"
                    >
                      View Pricing
                    </Button>
                  </div>
                </ScrollReveal>

                <ScrollReveal variant="fade-up" delay={300}>
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs sm:text-sm text-slate-500 font-medium">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Visual Flow Canvas
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Interactive Buttons & Lists
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Unlimited Webhook Triggers
                    </span>
                  </div>
                </ScrollReveal>
              </div>

              {/* Visual Workflow Hero Image */}
              <div className="lg:col-span-6 flex items-center justify-center lg:justify-end">
                <ScrollReveal variant="fade-up" delay={200} className="w-full">
                  <div className="relative w-full max-w-[780px] xl:max-w-[880px] mx-auto lg:ml-auto">
                    <Image
                      src="/assets/images/whatsapp-automation-hero.png"
                      alt="Wapzio WhatsApp Automation Visual Flow Builder"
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

        {/* METRICS */}
        <section className="py-12 bg-slate-900 text-white border-y border-slate-800">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              {stats.map((stat, i) => (
                <ScrollReveal key={i} variant="card" delay={i * 90}>
                  <div className="text-center sm:text-left">
                    <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-emerald-400 tracking-tight mb-1">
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
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  Simple 4-Step Process
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  How Visual WhatsApp Automation Works
                </h2>
                <p className="text-slate-600 mt-3 text-base sm:text-lg">
                  Go from idea to a fully functioning automated chatbot in under 10 minutes without writing a single line of backend code.
                </p>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {workflowSteps.map((ws, i) => (
                <ScrollReveal key={i} variant="card" delay={i * 100}>
                  <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative group hover:border-emerald-500/50 hover:shadow-md transition-all duration-300 h-full">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-2xl font-black text-emerald-600">{ws.step}</span>
                      <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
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
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-100 mb-3 inline-block">
                  Automation Suite
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  Powerful Workflow Blocks for Every Customer Touchpoint
                </h2>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {features.map((f, i) => (
                <ScrollReveal key={i} variant="fade-up" delay={i * 100}>
                  <div className="bg-slate-50/70 hover:bg-slate-50 rounded-2xl p-8 border border-slate-200/80 hover:border-emerald-500/40 hover:shadow-xl transition-all duration-300 h-full">
                    <div className="w-12 h-12 rounded-xl bg-white shadow-sm border border-slate-200 flex items-center justify-center mb-5">
                      {f.icon}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">{f.title}</h3>
                    <p className="text-slate-600 text-sm leading-relaxed mb-6">{f.description}</p>
                    <ul className="space-y-2.5">
                      {f.highlights.map((h, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 font-medium">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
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

        {/* INDUSTRY TEMPLATES & USE CASES (INTERACTIVE TABS) */}
        <section className="py-20 bg-slate-900 text-white border-y border-slate-800">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-3xl mx-auto mb-14">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/80 border border-emerald-800/60 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  Pre-Built Templates
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  Ready-to-Deploy Automations by Industry
                </h2>
                <p className="text-slate-300 mt-3 text-base sm:text-lg">
                  Start in seconds with battle-tested automation templates optimized for revenue and customer satisfaction.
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
                        ? "bg-emerald-600 border-emerald-400 text-white shadow-lg shadow-emerald-600/30"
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
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400 mb-1">
                      {templates[selectedTemplate].category}
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-white">
                      {templates[selectedTemplate].title}
                    </h3>
                  </div>
                  <div className="bg-emerald-950 border border-emerald-500/40 text-emerald-300 text-xs font-bold px-3 py-1.5 rounded-lg shrink-0 self-start sm:self-auto">
                    ✨ {templates[selectedTemplate].stats}
                  </div>
                </div>

                <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
                  {templates[selectedTemplate].description}
                </p>

                <div className="space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Flow Execution Logic:</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {templates[selectedTemplate].steps.map((step, idx) => (
                      <div key={idx} className="bg-slate-900/80 border border-slate-800/90 p-3 rounded-xl flex items-start gap-2.5 text-xs text-slate-200">
                        <span className="bg-emerald-500/20 text-emerald-400 font-bold px-1.5 py-0.5 rounded text-[10px] shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <span className="text-xs text-slate-400">1-click template import included in all plans</span>
                  <Button
                    onClick={() => router.push(ROUTES.SignUp)}
                    className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-2.5 rounded-lg text-xs sm:text-sm"
                  >
                    Use This Template Free <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Button>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* NODE CAPABILITIES GRID */}
        <section className="py-20 bg-white border-b border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-100 mb-3 inline-block">
                  Canvas Building Blocks
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  Rich Interactive Message Types & Logic Nodes
                </h2>
                <p className="text-slate-600 mt-3 text-base sm:text-lg">
                  Craft immersive chat experiences that feel like native mini-apps directly inside WhatsApp.
                </p>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {nodeCapabilities.map((node, i) => (
                <ScrollReveal key={i} variant="card" delay={i * 80}>
                  <div className="bg-slate-50/70 hover:bg-white rounded-2xl p-6 border border-slate-200 hover:border-emerald-500/40 hover:shadow-lg transition-all duration-300 h-full">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold uppercase tracking-wide text-emerald-700 bg-emerald-100/70 px-2.5 py-1 rounded-md">
                        {node.badge}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mb-2">{node.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{node.desc}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* COMPARISON TABLE: VISUAL AUTOMATION VS BASIC AUTO-RESPONDERS */}
        <section className="py-20 bg-white border-t border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-100 mb-3 inline-block">
                  Performance Comparison
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  Why Wapzio Automation Outperforms Standard Auto-Replies
                </h2>
              </div>
            </ScrollReveal>

            <ScrollReveal variant="fade-up" delay={120}>
              <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="grid grid-cols-3 bg-slate-900 text-white text-xs sm:text-sm font-bold p-4">
                  <div>Capability</div>
                  <div className="text-emerald-400">Wapzio Visual Automation</div>
                  <div className="text-slate-400">Basic WA Auto-Responders</div>
                </div>

                <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                  <div className="grid grid-cols-3 p-4 items-center">
                    <div className="font-semibold text-slate-900">Conversational Branching</div>
                    <div className="text-emerald-700 font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Multi-step interactive paths
                    </div>
                    <div className="text-slate-500">Single static greeting only</div>
                  </div>

                  <div className="grid grid-cols-3 p-4 items-center bg-slate-50/50">
                    <div className="font-semibold text-slate-900">Interactive UI Elements</div>
                    <div className="text-emerald-700 font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Buttons, Lists, Menus & Native Forms
                    </div>
                    <div className="text-slate-500">Clunky "Reply 1 for..." text walls</div>
                  </div>

                  <div className="grid grid-cols-3 p-4 items-center">
                    <div className="font-semibold text-slate-900">Database & Webhook Sync</div>
                    <div className="text-emerald-700 font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Live REST APIs, CRMs & Shopify
                    </div>
                    <div className="text-slate-500">No external integrations</div>
                  </div>

                  <div className="grid grid-cols-3 p-4 items-center bg-slate-50/50">
                    <div className="font-semibold text-slate-900">Multi-Day Drip Sequences</div>
                    <div className="text-emerald-700 font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Scheduled delay timers & conditions
                    </div>
                    <div className="text-slate-500">No automated follow-ups</div>
                  </div>

                  <div className="grid grid-cols-3 p-4 items-center">
                    <div className="font-semibold text-slate-900">AI Knowledge Base & Fallback</div>
                    <div className="text-emerald-700 font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Generative AI + Live Rep Escalation
                    </div>
                    <div className="text-slate-500">Dead ends on unrecognized text</div>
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
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  Explore More Solutions
                </span>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                  Complementary Tools for High-Growth Teams
                </h2>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedSolutions.map((sol, i) => (
                <ScrollReveal key={i} variant="card" delay={i * 90}>
                  <Link
                    href={sol.href}
                    className="bg-white rounded-2xl p-6 border border-slate-200 hover:border-emerald-500/50 hover:shadow-lg transition-all group flex flex-col justify-between h-full"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-4 group-hover:bg-emerald-50 transition-colors">
                        {sol.icon}
                      </div>
                      <h4 className="text-base font-bold text-slate-900 group-hover:text-emerald-600 transition-colors mb-2 flex items-center justify-between">
                        <span>{sol.title}</span>
                        <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-emerald-600" />
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">{sol.desc}</p>
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-100 text-xs font-bold text-emerald-600 flex items-center gap-1">
                      Explore Solution <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </Link>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* RELATED INTERNAL PAGES */}
        <RelatedPages slug="whatsapp_automation" />

        {/* FAQ ACCORDION */}
        <section className="py-20 bg-white border-t border-slate-200">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <ScrollReveal variant="fade-up">
              <div className="text-center mb-14">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  Frequently Asked
                </span>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                  WhatsApp Automation Questions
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
                        className="w-full flex items-center justify-between p-5 text-left font-bold text-slate-900 hover:text-emerald-600 cursor-pointer"
                      >
                        <span className="text-sm sm:text-base">{faq.q}</span>
                        {isOpen ? <ChevronUp className="w-5 h-5 text-emerald-600 shrink-0" /> : <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />}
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
        <section className="py-16 bg-gradient-to-br from-[#061e16] via-slate-900 to-[#041710] text-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
            <ScrollReveal variant="fade-up">
              <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-5">
                Put Your WhatsApp Engagement on Autopilot
              </h2>
              <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto mb-8">
                Build your first automated flow in minutes with zero coding required.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button
                  onClick={() => router.push(ROUTES.SignUp)}
                  className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-8 py-6 rounded-xl shadow-xl shadow-emerald-500/20 text-base"
                >
                  Start Free Trial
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
