"use client";

import React, { useState } from "react";
import ProductLayout from "@/src/components/product/ProductLayout";
import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import {
  Brain,
  Sparkles,
  Bot,
  FileText,
  Globe2,
  Database,
  CheckCircle2,
  ArrowRight,
  Headphones,
  ShieldCheck,
  MessageSquare,
  MessageCircle,
  Cpu,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ScrollReveal } from "@/src/components/landing/ScrollReveal";
import RelatedPages from "@/src/components/seo/RelatedPages";

export default function AiWhatsAppAgentPage() {
  const router = useRouter();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const stats = [
    { value: "85%+", label: "Inquiries Handled Autonomously", desc: "No human agent needed for standard chats" },
    { value: "100+", label: "Languages Supported", desc: "Instant fluid multi-lingual translation" },
    { value: "<2 Sec", label: "Average Response Time", desc: "Real-time contextual conversational replies" },
    { value: "0 Hallucination", label: "Strict Knowledge Guardrails", desc: "Grounded directly in your uploaded data" },
  ];

  const features = [
    {
      icon: <Brain className="w-6 h-6 text-emerald-500" />,
      title: "RAG Knowledge Base & Document Sync",
      description: "Upload PDFs, product manuals, spreadsheets, or link your website URL. The AI embeds your entire product universe to give hyper-accurate answers.",
      highlights: ["Automatic document vector indexing", "Syncs live with website sitemaps & URLs", "Cites exact catalog prices and specs"],
    },
    {
      icon: <Globe2 className="w-6 h-6 text-teal-500" />,
      title: "Native Multi-Lingual Conversations",
      description: "Speak to your customers in their preferred language naturally — from English, Spanish, and Arabic to Hindi, Marathi, and Tamil.",
      highlights: ["Understands colloquial slang & voice notes", "Auto-detects customer input language", "Transcribes and answers WhatsApp audio messages"],
    },
    {
      icon: <Database className="w-6 h-6 text-cyan-500" />,
      title: "Autonomous Lead Qualification & Booking",
      description: "Guides prospects through intelligent discovery questions, collects verified contact details, and directly books demos into your calendar.",
      highlights: ["Custom qualifying question frameworks", "Calendly & Google Calendar direct booking", "Real-time CRM contact lead scoring"],
    },
    {
      icon: <Headphones className="w-6 h-6 text-emerald-600" />,
      title: "Smart Contextual Human Handover",
      description: "When a deal is ready to close or a complex situation arises, seamlessly transfer the chat to your sales reps with a complete executive summary.",
      highlights: ["Sentiment-based live agent alerts", "One-click agent takeover in Shared Inbox", "Full conversation history preserved"],
    },
  ];

  const relatedSolutions = [
    {
      title: "WhatsApp Automation",
      desc: "Visual drag-and-drop chatbot builder for branching flows, buttons, and webhooks.",
      href: "/whatsapp-automation",
      icon: <MessageSquare className="w-5 h-5 text-emerald-500" />,
    },
    {
      title: "Instagram DM Automation",
      desc: "Turn Reel comments and Story mentions into direct customer conversations.",
      href: "/instagram-automation",
      icon: <Sparkles className="w-5 h-5 text-pink-500" />,
    },
    {
      title: "WhatsApp CRM & Team Inbox",
      desc: "Centralize customer conversations, Kanban pipelines, and team assignments.",
      href: "/whatsapp-crm",
      icon: <MessageCircle className="w-5 h-5 text-teal-500" />,
    },
    {
      title: "Abandoned Cart Recovery",
      desc: "Recover 45%+ of lost checkouts with automated high-converting WhatsApp reminders.",
      href: "/abandoned-cart-recovery",
      icon: <ShoppingBag className="w-5 h-5 text-cyan-500" />,
    },
  ];

  const faqs = [
    {
      q: "How do I train the AI WhatsApp Agent on my company's knowledge?",
      a: "Simply upload your business documents (PDFs, Word docs, CSVs) or paste your website URL. Our RAG engine indexes your knowledge base in seconds so the bot can answer specific questions accurately.",
    },
    {
      q: "Can the AI understand and reply to WhatsApp voice notes?",
      a: "Yes! The AI WhatsApp Agent transcribes incoming voice notes automatically, understands the context, and responds in text or voice matching user preference.",
    },
    {
      q: "How do you prevent the AI from making up false information (hallucinations)?",
      a: "We enforce strict retrieval guardrails: the AI is strictly instructed to answer based only on your approved knowledge base and catalog, and will politely escalate to a human agent when uncertain.",
    },
    {
      q: "Can the AI send product images and catalog links in chat?",
      a: "Yes! If integrated with your WhatsApp Catalog or Shopify store, the AI can show product cards, prices, and direct checkout buttons.",
    },
    {
      q: "Can the AI WhatsApp Agent book meetings and appointments automatically?",
      a: "Yes! It connects with Google Calendar, Outlook, and Calendly to check real-time availability and confirm booking slots directly inside the WhatsApp conversation.",
    },
    {
      q: "How many languages can the AI WhatsApp Agent converse in?",
      a: "The agent natively supports over 95 languages (including English, Spanish, Arabic, Portuguese, French, Hindi, and regional dialects) with automatic language detection on the user's very first message.",
    },
  ];

  return (
    <ProductLayout>
      <div className="relative overflow-x-hidden bg-white text-slate-800 font-sans selection:bg-emerald-500 selection:text-white">
        {/* HERO */}
        <section className="relative pt-6 sm:pt-10 lg:pt-14 pb-16 sm:pb-24 overflow-hidden bg-gradient-to-b from-emerald-50/50 via-white to-slate-50/40 border-b border-slate-100">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              
              <div className="lg:col-span-7 text-center lg:text-left">
                <ScrollReveal variant="fade-up" delay={50}>
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/70 border border-emerald-200/80 text-emerald-800 text-xs sm:text-sm font-semibold mb-6">
                    <Brain className="w-4 h-4 text-emerald-600" />
                    Next-Generation Conversational AI Agent
                  </div>
                </ScrollReveal>
                
                <ScrollReveal variant="fade-up" delay={120}>
                  <h1 className="text-3xl sm:text-5xl lg:text-[54px] xl:text-[60px] font-extrabold text-slate-900 tracking-tight leading-[1.12] mb-6 max-w-3xl mx-auto lg:mx-0">
                    <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">AI WhatsApp Agent</span> for Sales & Customer Support
                  </h1>
                </ScrollReveal>
                
                <ScrollReveal variant="fade-up" delay={180}>
                  <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mb-8">
                    Train an AI agent on your website, PDFs, and catalog in seconds. Connect with the official{" "}
                    <Link href="/channel/whatsapp" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
                      WhatsApp Business API
                    </Link>{" "}
                    to qualify leads, automate routine{" "}
                    <Link href="/whatsapp-automation" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
                      WhatsApp automation
                    </Link>{" "}
                    workflows, and book meetings autonomously.
                  </p>
                </ScrollReveal>

                <ScrollReveal variant="fade-up" delay={240}>
                  <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-8">
                    <Button
                      onClick={() => router.push(ROUTES.SignUp)}
                      className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 py-6 rounded-xl shadow-lg shadow-emerald-600/20 transition-all hover:scale-[1.02]"
                    >
                      Deploy Your AI Agent Free <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => router.push("/#pricing")}
                      className="w-full sm:w-auto border-slate-300 hover:bg-slate-50 text-slate-700 font-bold px-7 py-6 rounded-xl"
                    >
                      Explore Pricing
                    </Button>
                  </div>
                </ScrollReveal>

                <ScrollReveal variant="fade-up" delay={300}>
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs sm:text-sm text-slate-500 font-medium">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> RAG Document Training
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Multi-Lingual & Voice Notes
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Zero Hallucination Guardrails
                    </span>
                  </div>
                </ScrollReveal>
              </div>

              {/* Right Column: Hero Visual Image */}
              <div className="lg:col-span-5 flex items-center justify-center lg:justify-start lg:-ml-2 xl:-ml-6">
                <ScrollReveal variant="fade-up" delay={200} className="w-full flex justify-center lg:justify-start">
                  <div className="relative w-full max-w-[420px] sm:max-w-[460px] lg:max-w-[480px]">
                    <Image
                      src="/assets/images/ai-whatsapp-agent-hero.png"
                      alt="Wapzio AI WhatsApp Agent"
                      width={900}
                      height={1300}
                      priority
                      className="w-full h-auto max-h-[580px] object-contain drop-shadow-2xl"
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

        {/* FEATURES GRID */}
        <section className="py-20 bg-white">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-100 mb-3 inline-block">
                  AI Engine
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  Grounded in Your Data. Optimized for Conversions.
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

        {/* HOW IT WORKS (STEP-BY-STEP SEO SECTION) */}
        <section className="py-20 bg-slate-50 border-b border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  3-Step Onboarding
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  How to Deploy an Enterprise AI WhatsApp Agent
                </h2>
                <p className="text-slate-600 mt-3 text-base sm:text-lg">
                  Go from business documents to an autonomous WhatsApp sales & support assistant in under 5 minutes.
                </p>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <ScrollReveal variant="card" delay={100}>
                <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm relative h-full">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold text-lg mb-5 border border-emerald-500/20">
                    1
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">Sync Your Knowledge Base</h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-4">
                    Upload your company PDFs, product catalogs, FAQs, or provide your website URL. Our RAG engine automatically parses and vector-indexes your content with zero manual labeling.
                  </p>
                  <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 p-2.5 rounded-lg">
                    ✓ PDF, DOCX, CSV, Sitemap & Notion Sync
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal variant="card" delay={180}>
                <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm relative h-full">
                  <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-600 flex items-center justify-center font-bold text-lg mb-5 border border-teal-500/20">
                    2
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">Set Guardrails & Personality</h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-4">
                    Define your bot tone, custom qualifying questions, fallback rules, and multi-lingual options. Test conversations inside our real-time interactive simulator before going live.
                  </p>
                  <div className="text-xs font-semibold text-teal-700 bg-teal-50 p-2.5 rounded-lg">
                    ✓ Zero Hallucination Retrieval Guardrails
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal variant="card" delay={260}>
                <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm relative h-full">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-600 flex items-center justify-center font-bold text-lg mb-5 border border-cyan-500/20">
                    3
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">Connect WhatsApp & Launch</h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-4">
                    Link your official WhatsApp Business Cloud API number with 1-click QR or Meta Embedded Signup. Your AI Agent immediately starts handling chats, booking meetings, and qualifying leads.
                  </p>
                  <div className="text-xs font-semibold text-cyan-700 bg-cyan-50 p-2.5 rounded-lg">
                    ✓ Official Meta Cloud API Verified
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* INDUSTRY USE CASES (SEO CONTENT) */}
        <section className="py-20 bg-white border-b border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-100 mb-3 inline-block">
                  Tailored Solutions
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  Designed for High-Growth Industries on WhatsApp
                </h2>
                <p className="text-slate-600 mt-3 text-base sm:text-lg">
                  See how top organizations deploy AI WhatsApp agents to scale customer conversations without headcount inflation.
                </p>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <ScrollReveal variant="card" delay={80}>
                <div className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200 hover:border-emerald-500/30 transition-all h-full">
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-100/80 px-2.5 py-1 rounded-md uppercase">E-Commerce</span>
                  <h4 className="text-lg font-bold text-slate-900 mt-4 mb-2">Instant Product Recommendations</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Showcase dynamic product cards from your Shopify or WooCommerce catalog, verify discount codes, and provide order tracking updates.
                  </p>
                </div>
              </ScrollReveal>

              <ScrollReveal variant="card" delay={160}>
                <div className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200 hover:border-teal-500/30 transition-all h-full">
                  <span className="text-xs font-bold text-teal-700 bg-teal-100/80 px-2.5 py-1 rounded-md uppercase">Real Estate</span>
                  <h4 className="text-lg font-bold text-slate-900 mt-4 mb-2">Automated Buyer Discovery</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Qualify budget, preferred location, and timeline. Send property brochures (PDFs) and schedule site visits directly with agents.
                  </p>
                </div>
              </ScrollReveal>

              <ScrollReveal variant="card" delay={240}>
                <div className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200 hover:border-cyan-500/30 transition-all h-full">
                  <span className="text-xs font-bold text-cyan-700 bg-cyan-100/80 px-2.5 py-1 rounded-md uppercase">Healthcare</span>
                  <h4 className="text-lg font-bold text-slate-900 mt-4 mb-2">Appointment Scheduling</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Help patients book doctor consultations, check clinic operating hours, and receive automated diagnostic prep instructions safely.
                  </p>
                </div>
              </ScrollReveal>

              <ScrollReveal variant="card" delay={320}>
                <div className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200 hover:border-emerald-500/30 transition-all h-full">
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-100/80 px-2.5 py-1 rounded-md uppercase">SaaS & B2B</span>
                  <h4 className="text-lg font-bold text-slate-900 mt-4 mb-2">Lead Scoring & Calendly Booking</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Engage website visitors, qualify company size, answer technical queries from docs, and book qualified demos into rep calendars.
                  </p>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* COMPARISON TABLE: RAG AI AGENT vs TRADITIONAL BOT */}
        <section className="py-20 bg-slate-50">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  Technology Comparison
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  Why RAG AI WhatsApp Agents Outperform Legacy Chatbots
                </h2>
              </div>
            </ScrollReveal>

            <ScrollReveal variant="fade-up" delay={120}>
              <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="grid grid-cols-3 bg-slate-900 text-white text-xs sm:text-sm font-bold p-4">
                  <div>Feature</div>
                  <div className="text-emerald-400">Wapzio AI WhatsApp Agent</div>
                  <div className="text-slate-400">Legacy Keyword Chatbots</div>
                </div>

                <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                  <div className="grid grid-cols-3 p-4 items-center">
                    <div className="font-semibold text-slate-900">Understanding Natural Language</div>
                    <div className="text-emerald-700 font-medium flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Contextual Semantic LLM</div>
                    <div className="text-slate-500">Rigid exact keyword matches only</div>
                  </div>

                  <div className="grid grid-cols-3 p-4 items-center bg-slate-50/50">
                    <div className="font-semibold text-slate-900">Voice Note Support</div>
                    <div className="text-emerald-700 font-medium flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Instant Transcription & Voice Reply</div>
                    <div className="text-slate-500">Not supported (text only)</div>
                  </div>

                  <div className="grid grid-cols-3 p-4 items-center">
                    <div className="font-semibold text-slate-900">Knowledge Ingestion</div>
                    <div className="text-emerald-700 font-medium flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Live Vector Sync (PDFs, URLs)</div>
                    <div className="text-slate-500">Manual button branch tree mapping</div>
                  </div>

                  <div className="grid grid-cols-3 p-4 items-center bg-slate-50/50">
                    <div className="font-semibold text-slate-900">Human Escalation</div>
                    <div className="text-emerald-700 font-medium flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Context-preserved agent handoff</div>
                    <div className="text-slate-500">Dead ends & disconnected sessions</div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* ════════════════ AEO SECTION: AI WHATSAPP AGENT VS MCP AI AGENT ════════════════ */}
        <section className="py-16 sm:py-20 bg-white border-t border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <div className="max-w-4xl mx-auto">
              {/* Main Differentiation H2 & Direct Answer */}
              <ScrollReveal variant="fade-up">
                <div className="mb-10">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3.5 inline-block">
                    Architecture &amp; Intelligence
                  </span>
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-950 tracking-tight leading-tight mb-4">
                    AI WhatsApp Agent vs MCP AI Agent
                  </h2>
                  <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
                    An AI WhatsApp Agent is primarily designed to understand and respond to customer conversations using business knowledge. An{" "}
                    <Link
                      href="/mcp-ai-agent"
                      className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/40 hover:decoration-emerald-700 transition-colors"
                    >
                      MCP AI Agent
                    </Link>{" "}
                    is designed to connect AI to external tools, APIs, databases, and other systems so the AI can retrieve information or perform supported actions.
                  </p>
                </div>
              </ScrollReveal>

              {/* Accessible HTML Comparison Table */}
              <ScrollReveal variant="fade-up" delay={100}>
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-12">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-900 text-white text-xs sm:text-sm">
                          <th scope="col" className="p-4 font-bold text-emerald-400 w-1/2 border-r border-slate-800">
                            AI WhatsApp Agent
                          </th>
                          <th scope="col" className="p-4 font-bold text-slate-200 w-1/2">
                            MCP AI Agent
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs sm:text-sm text-slate-700">
                        <tr>
                          <td className="p-4 font-medium text-slate-900 border-r border-slate-100">
                            Customer conversations
                          </td>
                          <td className="p-4">
                            AI connected to external tools
                          </td>
                        </tr>
                        <tr className="bg-slate-50/50">
                          <td className="p-4 font-medium text-slate-900 border-r border-slate-100">
                            Knowledge-based answers
                          </td>
                          <td className="p-4">
                            Tool/API interaction
                          </td>
                        </tr>
                        <tr>
                          <td className="p-4 font-medium text-slate-900 border-r border-slate-100">
                            Website/document knowledge
                          </td>
                          <td className="p-4">
                            External system data
                          </td>
                        </tr>
                        <tr className="bg-slate-50/50">
                          <td className="p-4 font-medium text-slate-900 border-r border-slate-100">
                            FAQ and support automation
                          </td>
                          <td className="p-4">
                            Supported business actions
                          </td>
                        </tr>
                        <tr>
                          <td className="p-4 font-medium text-slate-900 border-r border-slate-100">
                            Lead qualification
                          </td>
                          <td className="p-4">
                            Tool-assisted workflows
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </ScrollReveal>

              {/* When Should You Use Sections */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                <ScrollReveal variant="card" delay={150}>
                  <div className="bg-slate-50 p-6 sm:p-7 rounded-2xl border border-slate-200 h-full">
                    <h2 className="text-xl font-bold text-slate-950 tracking-tight mb-3">
                      When Should You Use an AI WhatsApp Agent?
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      An AI WhatsApp Agent is appropriate for customer-facing Q&amp;A, customer support, FAQ automation, knowledge-based conversations, and lead qualification. It specializes in interpreting customer intent and delivering helpful answers derived from your synced documents and website knowledge.
                    </p>
                  </div>
                </ScrollReveal>

                <ScrollReveal variant="card" delay={200}>
                  <div className="bg-slate-50 p-6 sm:p-7 rounded-2xl border border-slate-200 h-full">
                    <h2 className="text-xl font-bold text-slate-950 tracking-tight mb-3">
                      When Should You Use an MCP AI Agent?
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      An{" "}
                      <Link
                        href="/mcp-ai-agent"
                        className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/40 hover:decoration-emerald-700 transition-colors"
                      >
                        MCP AI Agent
                      </Link>{" "}
                      is appropriate when an AI workflow needs to interact with connected external tools, APIs, databases, or business systems. It enables the AI to query databases, call internal microservices, and execute authorized business actions directly during an interaction.
                    </p>
                  </div>
                </ScrollReveal>
              </div>

              {/* RAG vs MCP Architecture Clarification */}
              <ScrollReveal variant="fade-up" delay={250}>
                <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-6 sm:p-8">
                  <h3 className="text-lg font-bold text-emerald-950 tracking-tight mb-2">
                    How RAG and MCP Work Together
                  </h3>
                  <p className="text-sm text-emerald-900/90 leading-relaxed">
                    RAG retrieves relevant information from a connected knowledge source to help generate an answer. MCP provides a standardized way for an AI system to interact with connected tools and services. Rather than competing, RAG and MCP solve different parts of an end-to-end intelligent workflow.
                  </p>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* RELATED SOLUTIONS CROSS-LINKS */}
        <section className="py-20 bg-white border-t border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-3xl mx-auto mb-14">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  Explore More Solutions
                </span>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                  Complementary Tools for Automated Growth
                </h2>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedSolutions.map((sol, i) => (
                <ScrollReveal key={i} variant="card" delay={i * 90}>
                  <Link
                    href={sol.href}
                    className="bg-slate-50/70 rounded-2xl p-6 border border-slate-200 hover:border-emerald-500/50 hover:shadow-lg transition-all group flex flex-col justify-between h-full"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center mb-4 group-hover:bg-emerald-50 transition-colors">
                        {sol.icon}
                      </div>
                      <h4 className="text-base font-bold text-slate-900 group-hover:text-emerald-600 transition-colors mb-2 flex items-center justify-between">
                        <span>{sol.title}</span>
                        <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-emerald-600" />
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">{sol.desc}</p>
                    </div>
                    <div className="mt-4 pt-4 border-t border-slate-200/60 text-xs font-bold text-emerald-600 flex items-center gap-1">
                      Explore Solution <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </Link>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* RELATED INTERNAL PAGES */}
        <RelatedPages slug="ai_whatsapp_agent" />

        {/* FAQ ACCORDION */}
        <section className="py-20 bg-slate-50 border-t border-slate-200">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <ScrollReveal variant="fade-up">
              <div className="text-center mb-14">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  FAQ
                </span>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                  AI WhatsApp Agent Questions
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
                Deploy Your Custom AI WhatsApp Agent in Minutes
              </h2>
              <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto mb-8">
                Upload your documents and experience conversational AI designed specifically for revenue growth.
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
