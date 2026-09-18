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
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function WhatsAppAutomationPage() {
  const router = useRouter();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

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
              
              <div className="lg:col-span-7 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/70 border border-emerald-200/80 text-emerald-800 text-xs sm:text-sm font-semibold mb-6">
                  <Workflow className="w-4 h-4 text-emerald-600" />
                  No-Code Conversational Workflow Engine
                </div>
                
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12] mb-6">
                  Automate Every <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">WhatsApp Conversation</span> Visually
                </h1>
                
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mb-8">
                  Create high-converting chatbots, automated drip campaigns, and instant webhook integrations with an intuitive drag-and-drop builder.
                </p>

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
              </div>

              {/* Visual Workflow Canvas Mockup */}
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
                      <Workflow className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Visual Automation Canvas</span>
                    </div>
                    <span className="text-[10px] bg-emerald-500/25 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30 font-bold">
                      ACTIVE WORKFLOW
                    </span>
                  </div>

                  {/* Inner Flow Builder Card */}
                  <div className="relative z-10 bg-slate-950/90 backdrop-blur-xl rounded-2xl p-4 sm:p-5 border border-white/10 text-white shadow-xl">
                    <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-800">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                        <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                        <span className="text-[11px] text-slate-400 ml-1.5 font-mono">Lead Qualification Flow</span>
                      </div>
                    </div>

                    {/* Flow Nodes Simulation */}
                    <div className="space-y-2.5 text-xs font-sans">
                      {/* Trigger Node */}
                      <div className="bg-slate-900/90 rounded-xl p-2.5 border border-emerald-500/40">
                        <div className="flex items-center justify-between text-[11px] text-emerald-400 font-bold mb-0.5">
                          <span className="flex items-center gap-1.5"><Zap className="w-3 h-3" /> Trigger: Keyword Match</span>
                          <span className="text-slate-400 font-mono text-[10px]">"PRICE" / "DEMO"</span>
                        </div>
                        <p className="text-slate-300 text-[11px]">User sends message matching trigger keyword</p>
                      </div>

                      {/* Connector Arrow */}
                      <div className="w-0.5 h-3 bg-emerald-500 mx-auto" />

                      {/* Interactive Button Message Node */}
                      <div className="bg-slate-900/90 rounded-xl p-2.5 border border-slate-800">
                        <div className="flex items-center justify-between text-[11px] text-teal-300 font-bold mb-1.5">
                          <span className="flex items-center gap-1.5"><MessageSquareCode className="w-3 h-3" /> Interactive Buttons</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          <div className="bg-slate-950 p-1.5 rounded text-center text-slate-200 border border-slate-800 text-[10.5px]">
                            🔘 View Plans
                          </div>
                          <div className="bg-slate-950 p-1.5 rounded text-center text-slate-200 border border-slate-800 text-[10.5px]">
                            📅 Book Demo
                          </div>
                        </div>
                      </div>

                      {/* Connector Arrow */}
                      <div className="w-0.5 h-3 bg-emerald-500 mx-auto" />

                      {/* API Webhook Node */}
                      <div className="bg-emerald-950/70 rounded-xl p-2.5 border border-emerald-500/30">
                        <div className="flex items-center justify-between text-[11px] text-emerald-300 font-bold">
                          <span className="flex items-center gap-1.5"><GitBranch className="w-3 h-3" /> Action: Sync Lead to CRM</span>
                          <span className="text-emerald-400 text-[10px]">Success (200)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* METRICS */}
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
                Automation Suite
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Powerful Workflow Blocks for Every Customer Touchpoint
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

        {/* FAQ ACCORDION */}
        <section className="py-20 bg-slate-50 border-t border-slate-200">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-14">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                Frequently Asked
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                WhatsApp Automation Questions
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
          </div>
        </section>
      </div>
    </ProductLayout>
  );
}
