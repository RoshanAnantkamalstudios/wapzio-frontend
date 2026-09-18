"use client";

import React, { useState } from "react";
import ProductLayout from "@/src/components/product/ProductLayout";
import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import {
  Phone,
  PhoneCall,
  Bot,
  Sparkles,
  Zap,
  ShieldCheck,
  Headphones,
  CheckCircle2,
  ArrowRight,
  Mic,
  Activity,
  Volume2,
  Clock,
  Database,
  BarChart3,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ScrollReveal from "@/src/components/landing/ScrollReveal";

export default function AiCallAgentPage() {
  const router = useRouter();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);

  const stats = [
    { value: "<450ms", label: "Speech Response Latency", desc: "Human-like instant conversational timing" },
    { value: "85%+", label: "First-Call Resolution", desc: "Autonomous handling without human escalation" },
    { value: "100+", label: "Languages & Accents", desc: "Natural localized conversational speech" },
    { value: "70%", label: "Telephony Cost Reduction", desc: "Scale outbound & inbound calls effortlessly" },
  ];

  const features = [
    {
      icon: <Bot className="w-6 h-6 text-emerald-500" />,
      title: "Real-Time Conversational AI Voice",
      description: "Ultra-low latency speech-to-speech models that understand interruptions, tone, and emotional context just like top human sales reps.",
      highlights: ["Understands mid-sentence interruptions", "Contextual emotional pacing & voice inflection", "Zero robotic pauses or unnatural delays"],
    },
    {
      icon: <Database className="w-6 h-6 text-teal-500" />,
      title: "Live CRM & Telephony Integration",
      description: "Pulls caller history, past purchases, and open tickets in real-time before picking up. Logs post-call summaries, sentiment, and updates pipelines automatically.",
      highlights: ["Bi-directional webhook & database queries", "Custom SIP trunking & Twilio/Exotel connection", "Automated call recording & transcription indexing"],
    },
    {
      icon: <Zap className="w-6 h-6 text-cyan-500" />,
      title: "Autonomous Inbound & Outbound Workflows",
      description: "Trigger outbound follow-up calls immediately after form submissions, abandoned checkouts, or appointment reminder schedules.",
      highlights: ["1-click automated callback on lead capture", "Dynamic scheduling with Google/Outlook calendars", "Warm transfer to human agents with live context"],
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-emerald-600" />,
      title: "Enterprise Compliance & Call Guardrails",
      description: "Strict guardrails ensure the AI stays perfectly on-brand, adheres to strict compliance mandates, and never hallucinates pricing or policies.",
      highlights: ["Granular prompt boundary controls", "PII redaction in transcripts & audio", "Full audit trails with sentiment analytics"],
    },
  ];

  const useCases = [
    {
      title: "Lead Qualification & Instant Callback",
      desc: "Call high-intent web leads within 15 seconds of form submission. Qualify budget, timeline, and schedule sales meetings automatically.",
      badge: "Sales & Growth",
    },
    {
      title: "24/7 Customer Support & Troubleshooting",
      desc: "Resolve Tier-1 queries, refund status lookups, and account verifications around the clock without keeping callers on hold.",
      badge: "Support Operations",
    },
    {
      title: "Appointment Booking & Reminders",
      desc: "Call patients or clients to confirm upcoming visits, reschedule conflicts dynamically, and sync changes directly to your calendar.",
      badge: "Healthcare & Services",
    },
    {
      title: "Payment Reminders & Debt Recovery",
      desc: "Politely notify customers about overdue invoices, answer payment gateway questions, and send instant WhatsApp payment links during the call.",
      badge: "Fintech & Collections",
    },
  ];

  const faqs = [
    {
      q: "How natural does the AI Call Agent sound?",
      a: "Our AI Call Agents use state-of-the-art neural voice models capable of dynamic intonation, breathing pauses, and natural speech rhythm. It responds in under 450ms and intelligently handles caller interruptions.",
    },
    {
      q: "Can the AI transfer calls to a human agent when needed?",
      a: "Yes! If the customer requests a human agent or if a complex situation arises, the AI executes a warm transfer to your support team via SIP/PSTN while passing the entire live transcript and context summary.",
    },
    {
      q: "Can I connect my existing phone numbers and SIP trunks?",
      a: "Absolutely. Wapzio supports custom SIP trunks, Twilio, Exotel, Plivo, and virtual numbers across 60+ countries with simple zero-code webhook configuration.",
    },
    {
      q: "Is call recording and transcription supported?",
      a: "Yes, every call includes full audio recording, timestamped diarized transcripts, sentiment classification, key action items, and automated CRM field sync.",
    },
    {
      q: "How does the AI handle multiple languages and regional accents?",
      a: "Wapzio AI Call Agents support over 100 languages, dialects, and localized accents (including Hinglish, UK/US English, Spanish, Arabic, Hindi, and more) with auto-detection of caller language.",
    },
    {
      q: "Can the AI agent trigger WhatsApp messages or SMS after the call?",
      a: "Yes! The AI can automatically trigger multi-channel post-call workflows such as sending a booking confirmation, payment link, invoice, or PDF brochure via WhatsApp immediately after the call concludes.",
    },
  ];

  return (
    <ProductLayout>
      <div className="relative overflow-x-hidden bg-white text-slate-800 font-sans selection:bg-emerald-500 selection:text-white">
        {/* HERO SECTION */}
        <section className="relative pt-6 sm:pt-10 lg:pt-14 pb-16 sm:pb-24 overflow-hidden bg-gradient-to-b from-emerald-50/50 via-white to-slate-50/40 border-b border-slate-100">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              
              {/* Left Column */}
              <div className="lg:col-span-7 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/70 border border-emerald-200/80 text-emerald-800 text-xs sm:text-sm font-semibold mb-6">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Autonomous Voice Telephony Engine
                </div>
                
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12] mb-6">
                  Human-Like <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">AI Call Agents</span> That Never Sleep
                </h1>
                
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mb-8">
                  Deploy ultra-fast, intelligent voice bots that handle inbound phone inquiries, conduct automated outbound sales follow-ups, and book appointments 24/7 with zero hold times.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-8">
                  <Button
                    onClick={() => router.push(ROUTES.SignUp)}
                    className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 py-6 rounded-xl shadow-lg shadow-emerald-600/20 transition-all hover:scale-[1.02]"
                  >
                    Start Free Trial <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => router.push("/#pricing")}
                    className="w-full sm:w-auto border-slate-300 hover:bg-slate-50 text-slate-700 font-bold px-7 py-6 rounded-xl"
                  >
                    View Voice Pricing
                  </Button>
                </div>

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs sm:text-sm text-slate-500 font-medium">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> &lt;450ms Speech Latency
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Twilio / SIP Trunk Ready
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Live Human Warm Handover
                  </span>
                </div>
              </div>

              {/* Right Column: Live Call Simulation Mockup */}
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
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400" />
                      <span>Live AI Telephony Agent</span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-200 bg-black/35 px-3 py-1.5 rounded-full border border-white/15 backdrop-blur-md">
                      <Activity className="w-3.5 h-3.5 animate-pulse text-emerald-400" /> Latency: &lt;450ms
                    </div>
                  </div>

                  {/* Inner UI Card */}
                  <div className="relative z-10 bg-slate-950/90 backdrop-blur-xl rounded-2xl p-5 border border-white/10 text-white shadow-xl">
                    {/* Call Header */}
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                          <PhoneCall className="w-4 h-4 animate-bounce" />
                        </div>
                        <div>
                          <div className="text-[11px] uppercase tracking-wider text-emerald-400 font-bold">Call Connected</div>
                          <div className="text-xs font-semibold text-slate-200">+1 (800) 459-2910 • VIP Support</div>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                        02:14
                      </span>
                    </div>

                    {/* Transcript Feed */}
                    <div className="space-y-2.5 mb-4 text-xs">
                      <div className="bg-slate-900/90 rounded-xl p-3 border border-slate-800">
                        <div className="text-[10px] font-bold text-slate-400 mb-1 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-400" /> Caller (Alex)
                        </div>
                        <p className="text-slate-200 text-[12px]">
                          "Hi, I want to reschedule my enterprise delivery #9821 for tomorrow morning."
                        </p>
                      </div>

                      <div className="bg-emerald-950/70 rounded-xl p-3 border border-emerald-500/30">
                        <div className="text-[10px] font-bold text-emerald-400 mb-1 flex items-center gap-1.5">
                          <Sparkles className="w-3 h-3" /> Emma (AI Voice Agent)
                        </div>
                        <p className="text-slate-100 text-[12px] leading-relaxed">
                          "I found order #9821. I've updated your delivery window to tomorrow between 9:00 AM and 11:30 AM. Confirmation sent to WhatsApp!"
                        </p>
                      </div>
                    </div>

                    {/* Audio Waveform & Action Bar */}
                    <div className="bg-slate-900/90 rounded-xl p-3 border border-slate-800 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-bold">
                          <Mic className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-slate-200">Neural Speech Stream</div>
                          <div className="text-[10px] text-emerald-400">Natural Turn-Taking</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 h-5">
                        {[40, 75, 100, 60, 90, 45, 80, 100, 50, 70].map((h, i) => (
                          <div
                            key={i}
                            style={{ height: `${h}%` }}
                            className="w-1 bg-emerald-400 rounded-full animate-pulse"
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* METRICS / STATS SECTION */}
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
                Core Telephony Capabilities
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Engineered for High-Volume, Zero-Latency Voice Operations
              </h2>
              <p className="text-slate-600 mt-3 text-base sm:text-lg">
                Everything you need to automate phone support and outbound campaigns with complete brand safety.
              </p>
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

        {/* USE CASES SECTION */}
        <section className="py-20 bg-slate-50 border-t border-slate-200/70">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/70 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                Industry Applications
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                How Top Businesses Use AI Voice Agents
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {useCases.map((uc, i) => (
                <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-all flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-100 mb-4 inline-block">
                      {uc.badge}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mb-2">{uc.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{uc.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ ACCORDION */}
        <section className="py-20 bg-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-14">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                Got Questions?
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="space-y-4">
              {faqs.map((faq, i) => {
                const isOpen = activeFaq === i;
                return (
                  <div
                    key={i}
                    className="border border-slate-200 rounded-xl overflow-hidden transition-all bg-slate-50/50"
                  >
                    <button
                      onClick={() => setActiveFaq(isOpen ? null : i)}
                      className="w-full flex items-center justify-between p-5 text-left font-bold text-slate-900 hover:text-emerald-600 cursor-pointer"
                    >
                      <span className="text-sm sm:text-base">{faq.q}</span>
                      {isOpen ? <ChevronUp className="w-5 h-5 text-emerald-600 shrink-0" /> : <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />}
                    </button>
                    {isOpen && (
                      <div className="p-5 pt-0 text-slate-600 text-sm leading-relaxed border-t border-slate-100 bg-white">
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
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-6">
              <Sparkles className="w-4 h-4" /> Ready to upgrade your voice support?
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-5">
              Launch Your First AI Call Agent in Under 10 Minutes
            </h2>
            <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto mb-8">
              Join fast-growing businesses automating inbound support and high-converting phone outreach with Wapzio.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                onClick={() => router.push(ROUTES.SignUp)}
                className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-8 py-6 rounded-xl shadow-xl shadow-emerald-500/20 text-base"
              >
                Create Free Account
              </Button>
              <Button
                variant="unstyled"
                onClick={() => router.push("/#pricing")}
                className="w-full sm:w-auto inline-flex items-center justify-center border border-white/20 hover:border-white/40 bg-white/5 hover:bg-white/10 text-white font-bold px-8 py-4 rounded-xl text-base transition-all"
              >
                Explore Pricing Plans
              </Button>
            </div>
          </div>
        </section>
      </div>
    </ProductLayout>
  );
}
