"use client";

import React, { useState } from "react";
import ProductLayout from "@/src/components/product/ProductLayout";
import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import {
  Users,
  Inbox,
  Kanban,
  Tags,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  BarChart3,
  Columns3,
  Clock,
  MessageSquare,
  UserCheck,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import RelatedPages from "@/src/components/seo/RelatedPages";

export default function WhatsAppCrmPage() {
  const router = useRouter();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const stats = [
    { value: "100%", label: "Team Visibility", desc: "All customer chats in a centralized multi-agent inbox" },
    { value: "3.2x", label: "Pipeline Velocity", desc: "Drag & drop visual Kanban deal tracking" },
    { value: "<3 Mins", label: "First Response Time", desc: "Automated chat assignment & routing rules" },
    { value: "Unlimited", label: "Contact Custom Fields", desc: "Enrich contacts with lifetime value, tags & notes" },
  ];

  const features = [
    {
      icon: <Inbox className="w-6 h-6 text-emerald-500" />,
      title: "Shared Team WhatsApp Inbox",
      description: "Allow 5 to 500+ agents to reply to customer messages from a single official WhatsApp Business number with role-based access.",
      highlights: ["Simultaneous multi-agent access", "Internal private notes & mentions (@agent)", "Automated round-robin chat assignment"],
    },
    {
      icon: <Kanban className="w-6 h-6 text-teal-500" />,
      title: "Visual Kanban Deal Pipelines",
      description: "Track leads from New Inquiry to Qualified, Proposal Sent, and Closed Won on an interactive Kanban board directly mapped to WhatsApp chats.",
      highlights: ["Customizable pipeline stages", "Drag-and-drop deal movement", "Automatic trigger actions on stage shift"],
    },
    {
      icon: <Tags className="w-6 h-6 text-cyan-500" />,
      title: "Contact Segmentation & Custom Attributes",
      description: "Tag contacts by purchase intent, location, VIP tier, or product preference for hyper-targeted broadcast outreach.",
      highlights: ["Dynamic smart filters & saved segments", "Unlimited custom metadata fields", "Import/Export CSV contact manager"],
    },
    {
      icon: <BarChart3 className="w-6 h-6 text-emerald-600" />,
      title: "Agent Performance & SLA Analytics",
      description: "Monitor agent response speed, resolution times, daily conversation volumes, and customer satisfaction scores in real-time.",
      highlights: ["First Response Time (FRT) tracking", "Agent resolution leaderboards", "Hourly peak conversation heatmap"],
    },
  ];

  const faqs = [
    {
      q: "Can multiple team members use one WhatsApp number at the same time?",
      a: "Yes! With Wapzio's official Cloud API Shared Inbox, your entire team (sales, support, billing) can log in from desktop or mobile and handle conversations simultaneously without disconnecting each other.",
    },
    {
      q: "Can agents see each other's chats?",
      a: "You have complete control over permissions. You can configure agents to only see chats assigned to them, or allow team leads and admins to view all organization chats.",
    },
    {
      q: "Can we write private internal notes on WhatsApp chats?",
      a: "Yes! You can leave internal comments visible only to your teammates right inside the chat window, and tag colleagues using @mentions for quick consultation.",
    },
    {
      q: "Does it integrate with other CRMs like Zoho, Salesforce, or HubSpot?",
      a: "Yes, Wapzio offers two-way contact syncing and activity logging with major external CRMs and databases.",
    },
    {
      q: "How does auto-assignment of incoming chats work?",
      a: "You can assign chats automatically using Round Robin distribution, load balancing based on active agent capacity, or direct routing based on customer tags and language.",
    },
    {
      q: "Can I manage sales pipelines and deal stages directly in WhatsApp?",
      a: "Yes! Wapzio includes visual Kanban pipeline boards where reps can drag and drop deals across stages (e.g. Lead, Demo Booked, Proposal Sent, Won) directly alongside their chat messages.",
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
                  <Users className="w-4 h-4 text-emerald-600" />
                  All-in-One WhatsApp CRM & Team Inbox
                </div>
                
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12] mb-6">
                  <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">WhatsApp CRM</span> for Sales & Customer Support
                </h1>
                
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mb-8">
                  Centralize conversations on the official{" "}
                  <Link href="/channel/whatsapp" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
                    WhatsApp Business API
                  </Link>
                  , collaborate seamlessly in a multi-agent{" "}
                  <Link href="/product/shared_team_inbox" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
                    shared team inbox
                  </Link>
                  , manage visual sales pipelines, and trigger automated follow-ups with{" "}
                  <Link href="/whatsapp-automation" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/30 hover:decoration-emerald-700 transition-colors">
                    WhatsApp automation
                  </Link>
                  .
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-8">
                  <Button
                    onClick={() => router.push(ROUTES.SignUp)}
                    className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 py-6 rounded-xl shadow-lg shadow-emerald-600/20 transition-all hover:scale-[1.02]"
                  >
                    Start Free CRM Trial <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => router.push("/#pricing")}
                    className="w-full sm:w-auto border-slate-300 hover:bg-slate-50 text-slate-700 font-bold px-7 py-6 rounded-xl"
                  >
                    View Pricing Plans
                  </Button>
                </div>

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs sm:text-sm text-slate-500 font-medium">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Multi-Agent Team Inbox
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Visual Kanban Pipelines
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Role-Based Permissions
                  </span>
                </div>
              </div>

              {/* CRM Kanban & Chat Mockup */}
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
                      <Kanban className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Live CRM Sales Pipeline</span>
                    </div>
                    <span className="text-[10px] bg-emerald-500/25 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30 font-bold">
                      $48,500 ACTIVE VALUE
                    </span>
                  </div>

                  {/* Inner CRM Board Card */}
                  <div className="relative z-10 bg-slate-950/90 backdrop-blur-xl rounded-2xl p-4 sm:p-5 border border-white/10 text-white shadow-xl font-sans">
                    <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                          <Kanban className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-200">Pipeline: Enterprise Inbound Deals</div>
                          <div className="text-[10px] text-emerald-400 font-medium">4 Deals in Flight • Multi-Agent Assigned</div>
                        </div>
                      </div>
                      <span className="text-[10px] bg-emerald-900/60 border border-emerald-500/30 text-emerald-300 px-2 py-0.5 rounded font-mono">
                        Auto-Routing ✓
                      </span>
                    </div>

                    {/* Kanban Mini Board */}
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      {/* Stage 1 */}
                      <div className="bg-slate-900/90 rounded-xl p-3 border border-slate-800">
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-300 mb-2">
                          <span>💬 New Inbound</span>
                          <span className="bg-slate-800 px-1.5 py-0.5 rounded text-[10px] text-slate-300">2</span>
                        </div>
                        <div className="bg-slate-950/90 p-2.5 rounded-lg border border-slate-800 mb-2">
                          <div className="font-bold text-white text-[11.5px]">Acme Corp ($12,000)</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">Rep: Sarah M. • WhatsApp Lead</div>
                        </div>
                      </div>

                      {/* Stage 2 */}
                      <div className="bg-emerald-950/40 rounded-xl p-3 border border-emerald-500/30">
                        <div className="flex items-center justify-between text-[11px] font-bold text-emerald-300 mb-2">
                          <span>🎯 Proposal Sent</span>
                          <span className="bg-emerald-900/80 px-1.5 py-0.5 rounded text-[10px] text-emerald-200">2</span>
                        </div>
                        <div className="bg-slate-950/90 p-2.5 rounded-lg border border-emerald-500/40">
                          <div className="font-bold text-white text-[11.5px]">Global Retail ($24,000)</div>
                          <div className="text-[10px] text-emerald-400 mt-0.5">Awaiting Digital Sign</div>
                        </div>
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
                CRM Suite
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Designed for High-Velocity Collaborative Sales Teams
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

        {/* CRM WORKFLOW & PIPELINE STAGES (SEO CONTENT) */}
        <section className="py-20 bg-slate-50 border-b border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                Pipeline Architecture
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Turn WhatsApp Chats into Predictable Deal Revenue
              </h2>
              <p className="text-slate-600 mt-3 text-base sm:text-lg">
                Track every customer conversation from first inbound inquiry to closed-won revenue on an interactive Kanban deal board.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative">
                <div className="text-xs font-bold text-slate-500 uppercase mb-2">Stage 01</div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Inbound Capture</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Leads from Click-to-WhatsApp ads, website QR codes, and forms auto-create a contact card with source attribution.
                </p>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative">
                <div className="text-xs font-bold text-emerald-600 uppercase mb-2">Stage 02</div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Auto-Assignment</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Round-robin or skills-based routing assigns the conversation to available sales reps with SLA notifications.
                </p>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative">
                <div className="text-xs font-bold text-teal-600 uppercase mb-2">Stage 03</div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Proposal & Negotiation</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Share PDF quotes, catalog products, and dynamic checkout links directly inside the verified WhatsApp chat.
                </p>
              </div>

              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative">
                <div className="text-xs font-bold text-cyan-600 uppercase mb-2">Stage 04</div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Closed Won & Retention</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Trigger automated post-purchase onboarding sequences, request Google reviews, and schedule VIP re-order reminders.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* COMPARISON TABLE: WHATSAPP CRM vs TRADITIONAL EMAIL CRM */}
        <section className="py-20 bg-white">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-100 mb-3 inline-block">
                CRM Comparison
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Why Conversational WhatsApp CRMs Drive 3x More Sales
              </h2>
            </div>

            <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="grid grid-cols-3 bg-slate-900 text-white text-xs sm:text-sm font-bold p-4">
                <div>Capability</div>
                <div className="text-emerald-400">Wapzio WhatsApp CRM</div>
                <div className="text-slate-400">Traditional Email CRMs</div>
              </div>

              <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                <div className="grid grid-cols-3 p-4 items-center">
                  <div className="font-semibold text-slate-900">Message Open Rate</div>
                  <div className="text-emerald-700 font-medium flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> 98% (Within 5 minutes)</div>
                  <div className="text-slate-500">15-20% (Often lands in Spam)</div>
                </div>

                <div className="grid grid-cols-3 p-4 items-center bg-slate-50/50">
                  <div className="font-semibold text-slate-900">Multi-Agent WhatsApp Access</div>
                  <div className="text-emerald-700 font-medium flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Unlimited Agents, 1 Official Number</div>
                  <div className="text-slate-500">Messy QR scanning / 4 device limit</div>
                </div>

                <div className="grid grid-cols-3 p-4 items-center">
                  <div className="font-semibold text-slate-900">Private Internal Comments</div>
                  <div className="text-emerald-700 font-medium flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> @Agent Mentions in Chat</div>
                  <div className="text-slate-500">Disconnected Slack/Email threads</div>
                </div>

                <div className="grid grid-cols-3 p-4 items-center bg-slate-50/50">
                  <div className="font-semibold text-slate-900">Lead Scoring & Pipelines</div>
                  <div className="text-emerald-700 font-medium flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Drag & Drop WhatsApp Kanban</div>
                  <div className="text-slate-500">Manual data entry fatigue</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ════════════════ AEO SECTION: WHATSAPP CRM VS SHARED TEAM INBOX ════════════════ */}
        <section className="py-16 sm:py-20 bg-slate-50 border-t border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <div className="max-w-4xl mx-auto">
              {/* Main Differentiation H2 & Direct Answer */}
              <div className="mb-10">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3.5 inline-block">
                  Feature Differentiation
                </span>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-950 tracking-tight leading-tight mb-4">
                  WhatsApp CRM vs Shared Team Inbox
                </h2>
                <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
                  A WhatsApp CRM is focused on managing contacts, leads, customer history, deals, and sales pipelines. A WhatsApp{" "}
                  <Link
                    href="/product/shared_team_inbox"
                    className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/40 hover:decoration-emerald-700 transition-colors"
                  >
                    shared team inbox
                  </Link>{" "}
                  is focused on helping multiple team members manage and respond to customer conversations from one place.
                </p>
              </div>

              {/* Accessible HTML Comparison Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-12">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-900 text-white text-xs sm:text-sm">
                        <th scope="col" className="p-4 font-bold text-emerald-400 w-1/2 border-r border-slate-800">
                          WhatsApp CRM
                        </th>
                        <th scope="col" className="p-4 font-bold text-slate-200 w-1/2">
                          Shared Team Inbox
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs sm:text-sm text-slate-700">
                      <tr>
                        <td className="p-4 font-medium text-slate-900 border-r border-slate-100">
                          Contacts &amp; customer records
                        </td>
                        <td className="p-4">
                          Shared conversations
                        </td>
                      </tr>
                      <tr className="bg-slate-50/50">
                        <td className="p-4 font-medium text-slate-900 border-r border-slate-100">
                          Leads &amp; sales pipeline
                        </td>
                        <td className="p-4">
                          Conversation assignment
                        </td>
                      </tr>
                      <tr>
                        <td className="p-4 font-medium text-slate-900 border-r border-slate-100">
                          Deals &amp; sales stages
                        </td>
                        <td className="p-4">
                          Customer support
                        </td>
                      </tr>
                      <tr className="bg-slate-50/50">
                        <td className="p-4 font-medium text-slate-900 border-r border-slate-100">
                          Follow-ups &amp; relationship history
                        </td>
                        <td className="p-4">
                          Team collaboration
                        </td>
                      </tr>
                      <tr>
                        <td className="p-4 font-medium text-slate-900 border-r border-slate-100">
                          Sales workflow management
                        </td>
                        <td className="p-4">
                          Message handling
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* When Should You Use Sections */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 shadow-2xs">
                  <h2 className="text-xl font-bold text-slate-950 tracking-tight mb-3">
                    When Should You Use a WhatsApp CRM?
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    A WhatsApp CRM is useful when the primary requirement is managing leads, contacts, customer history, sales stages, deals, and follow-ups. It gives sales reps and managers full visibility into pipeline movement, stage progression, and customer lifetime value.
                  </p>
                </div>

                <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 shadow-2xs">
                  <h2 className="text-xl font-bold text-slate-950 tracking-tight mb-3">
                    When Should You Use a Shared Team Inbox?
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    A{" "}
                    <Link
                      href="/product/shared_team_inbox"
                      className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/40 hover:decoration-emerald-700 transition-colors"
                    >
                      shared team inbox
                    </Link>{" "}
                    is useful when multiple people need to manage, assign, and respond to incoming WhatsApp conversations. It excels at multi-agent customer support, internal notes, collision detection, and routing incoming messages across available agents.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* RELATED INTERNAL PAGES */}
        <RelatedPages slug="whatsapp_crm" />

        {/* FAQ ACCORDION */}
        <section className="py-20 bg-slate-50 border-t border-slate-200">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-14">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                FAQ
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                WhatsApp CRM Questions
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
              Empower Your Sales Team on WhatsApp Today
            </h2>
            <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto mb-8">
              Start managing chats, deals, and team workflows in one unified CRM platform.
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
