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
  Cpu,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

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
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/70 border border-emerald-200/80 text-emerald-800 text-xs sm:text-sm font-semibold mb-6">
                  <Brain className="w-4 h-4 text-emerald-600" />
                  Next-Generation Conversational AI Agent
                </div>
                
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12] mb-6">
                  Intelligent <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">AI WhatsApp Agents</span> That Sell & Support 24/7
                </h1>
                
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mb-8">
                  Train an AI agent on your website, PDFs, and catalog in seconds. Qualify leads, resolve support inquiries, and book meetings on WhatsApp autonomously.
                </p>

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
              </div>

              {/* Interactive AI Chat Mockup */}
              <div className="lg:col-span-5 flex items-center justify-center">
                <div className="relative w-full max-w-[560px] rounded-3xl p-4 sm:p-6 bg-gradient-to-br from-[#059669] via-[#047857] to-[#022c22] border border-emerald-500/30 shadow-2xl shadow-emerald-950/25 overflow-hidden group">
                  {/* Grid pattern */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0f_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0f_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
                  
                  {/* Ambient Glow */}
                  <div className="absolute -top-12 -right-12 w-64 h-64 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none" />
                  <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-teal-400/20 rounded-full blur-3xl pointer-events-none" />

                  {/* Top Status Pill */}
                  <div className="relative z-10 w-full flex items-center justify-between mb-4 px-1">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/35 border border-white/20 shadow-sm backdrop-blur-md text-[11px] font-bold text-white">
                      <Brain className="w-3.5 h-3.5 text-emerald-400" />
                      <span>RAG Knowledge Base Connected</span>
                    </div>
                    <span className="text-[10px] bg-emerald-500/25 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30 font-bold">
                      14 DOCS SYNCED
                    </span>
                  </div>

                  {/* Inner WhatsApp Chat Card */}
                  <div className="relative z-10 bg-slate-950/90 backdrop-blur-xl rounded-2xl p-4 sm:p-5 border border-white/10 text-white shadow-xl">
                    <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                          <Bot className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                            Enterprise AI Assistant <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                          </div>
                          <div className="text-xs text-emerald-400 font-medium">Trained on Docs & Live Catalog</div>
                        </div>
                      </div>
                      <span className="text-[10px] bg-emerald-950 border border-emerald-500/30 text-emerald-300 font-mono px-2 py-0.5 rounded">
                        &lt;2s SLA
                      </span>
                    </div>

                    {/* Chat Bubbles */}
                    <div className="space-y-3 font-sans">
                      <div className="bg-[#1f2c34] rounded-2xl p-3 max-w-[300px] text-xs text-slate-200">
                        <p>Do you offer custom API integrations with HubSpot and voice note support?</p>
                        <div className="text-[9px] text-slate-400 text-right mt-1">11:02 AM</div>
                      </div>

                      <div className="bg-[#005c4b] rounded-2xl p-3.5 max-w-[340px] text-xs text-white ml-auto">
                        <p className="leading-relaxed">
                          Yes! Our Enterprise tier includes native 2-way HubSpot sync, voice note transcription, and custom SLA support.
                        </p>
                        <div className="bg-emerald-950/60 p-2 rounded-lg border border-emerald-500/30 mt-2 text-[11px]">
                          🎯 Would you like me to schedule a 15-minute technical demo with our solutions architect?
                        </div>
                        <div className="text-[9px] text-emerald-200 text-right mt-2 font-medium">11:02 AM • Instant ✓✓</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* STATS */}
        <section className="py-12 bg-slate-900 text-white border-y border-slate-800">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              {stats.map((stat, i) => (
                <div key={i} className="text-center sm:text-left">
                  <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-emerald-400 tracking-tight mb-1">
                    {stat.value}
                  </div>
                  <div className="text-sm font-bold text-slate-200 mb-1">{stat.label}</div>
                  <div className="text-xs text-slate-400">{stat.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURES GRID */}
        <section className="py-20 bg-white">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-100 mb-3 inline-block">
                AI Engine
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Grounded in Your Data. Optimized for Conversions.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {features.map((f, i) => (
                <div
                  key={i}
                  className="bg-slate-50/70 hover:bg-slate-50 rounded-2xl p-8 border border-slate-200/80 hover:border-emerald-500/40 hover:shadow-xl transition-all duration-300"
                >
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
              ))}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS (STEP-BY-STEP SEO SECTION) */}
        <section className="py-20 bg-slate-50 border-b border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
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

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm relative">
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

              <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm relative">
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

              <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm relative">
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
            </div>
          </div>
        </section>

        {/* INDUSTRY USE CASES (SEO CONTENT) */}
        <section className="py-20 bg-white border-b border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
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

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200 hover:border-emerald-500/30 transition-all">
                <span className="text-xs font-bold text-emerald-700 bg-emerald-100/80 px-2.5 py-1 rounded-md uppercase">E-Commerce</span>
                <h4 className="text-lg font-bold text-slate-900 mt-4 mb-2">Instant Product Recommendations</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Showcase dynamic product cards from your Shopify or WooCommerce catalog, verify discount codes, and provide order tracking updates.
                </p>
              </div>

              <div className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200 hover:border-teal-500/30 transition-all">
                <span className="text-xs font-bold text-teal-700 bg-teal-100/80 px-2.5 py-1 rounded-md uppercase">Real Estate</span>
                <h4 className="text-lg font-bold text-slate-900 mt-4 mb-2">Automated Buyer Discovery</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Qualify budget, preferred location, and timeline. Send property brochures (PDFs) and schedule site visits directly with agents.
                </p>
              </div>

              <div className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200 hover:border-cyan-500/30 transition-all">
                <span className="text-xs font-bold text-cyan-700 bg-cyan-100/80 px-2.5 py-1 rounded-md uppercase">Healthcare</span>
                <h4 className="text-lg font-bold text-slate-900 mt-4 mb-2">Appointment Scheduling</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Help patients book doctor consultations, check clinic operating hours, and receive automated diagnostic prep instructions safely.
                </p>
              </div>

              <div className="bg-slate-50/80 rounded-2xl p-6 border border-slate-200 hover:border-emerald-500/30 transition-all">
                <span className="text-xs font-bold text-emerald-700 bg-emerald-100/80 px-2.5 py-1 rounded-md uppercase">SaaS & B2B</span>
                <h4 className="text-lg font-bold text-slate-900 mt-4 mb-2">Lead Scoring & Calendly Booking</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Engage website visitors, qualify company size, answer technical queries from docs, and book qualified demos into rep calendars.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* COMPARISON TABLE: RAG AI AGENT vs TRADITIONAL BOT */}
        <section className="py-20 bg-slate-50">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                Technology Comparison
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Why RAG AI WhatsApp Agents Outperform Legacy Chatbots
              </h2>
            </div>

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
          </div>
        </section>

        {/* FAQ ACCORDION */}
        <section className="py-20 bg-slate-50 border-t border-slate-200">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-14">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                FAQ
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                AI WhatsApp Agent Questions
              </h2>
            </div>

            <div className="space-y-4">
              {faqs.map((faq, i) => {
                const isOpen = activeFaq === i;
                return (
                  <div
                    key={i}
                    className="border border-slate-200 rounded-xl overflow-hidden transition-all bg-white"
                  >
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
                );
              })}
            </div>
          </div>
        </section>

        {/* BOTTOM CTA */}
        <section className="py-16 bg-gradient-to-br from-[#061e16] via-slate-900 to-[#041710] text-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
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
          </div>
        </section>
      </div>
    </ProductLayout>
  );
}
