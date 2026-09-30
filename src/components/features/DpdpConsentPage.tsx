"use client";

import React, { useState } from "react";
import ProductLayout from "@/src/components/product/ProductLayout";
import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import {
  ShieldCheck,
  Lock,
  FileCheck2,
  Users2,
  Database,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Scale,
  History,
  FileText,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function DpdpConsentPage() {
  const router = useRouter();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const stats = [
    { value: "100%", label: "DPDP Act 2023 Compliant", desc: "Built strictly following Indian Data Protection norms" },
    { value: "0 Legal Exposure", label: "Tamper-Proof Audit Logs", desc: "Cryptographically verified consent records" },
    { value: "1-Tap", label: "Withdrawal & Preference Center", desc: "Friction-free opt-out honoring user rights" },
    { value: "22+", label: "Official Indian Languages", desc: "Multi-lingual notice and consent templates" },
  ];

  const features = [
    {
      icon: <FileCheck2 className="w-6 h-6 text-emerald-500" />,
      title: "Granular Multi-Lingual Consent Capture",
      description: "Present clear, concise, and itemized consent notices on WhatsApp in English, Hindi, and 20+ regional Indian languages before sending marketing messages.",
      highlights: ["Clear purpose specification per message type", "Automated double opt-in verification", "Zero ambiguous pre-ticked consent checkboxes"],
    },
    {
      icon: <History className="w-6 h-6 text-teal-500" />,
      title: "Immutable Consent Audit Trails",
      description: "Every opt-in, preference modification, and withdrawal is timestamped with user phone number, IP/Channel ID, and exact notice text hash.",
      highlights: ["Exportable regulatory compliance logs", "Tamper-evident data ledger", "Ready for Data Protection Board inspections"],
    },
    {
      icon: <Users2 className="w-6 h-6 text-cyan-500" />,
      title: "Data Principal Rights Automation",
      description: "Give customers instant WhatsApp self-service menus to access their data, request corrections, or exercise their Right to Erasure (data deletion).",
      highlights: ["Automated Right to Erasure workflows", "Self-service consent preference manager", "Real-time sync to remove opted-out contacts"],
    },
    {
      icon: <Scale className="w-6 h-6 text-emerald-600" />,
      title: "Consent Manager Architecture",
      description: "Operate as a compliant Data Fiduciary or Data Processor with built-in parental consent gates for minors and grievance redressal officer routing.",
      highlights: ["Parental consent verification flows", "Grievance redressal ticketing integration", "Automatic suppression list sync across all campaigns"],
    },
  ];

  const faqs = [
    {
      q: "What is India's DPDP Act 2023 and why does it affect WhatsApp Marketing?",
      a: "The Digital Personal Data Protection (DPDP) Act mandates that businesses must obtain free, specific, informed, unconditional, and unambiguous consent with a clear notice before processing personal data or sending promotional communications.",
    },
    {
      q: "How does Wapzio ensure consent is verifiable?",
      a: "Wapzio logs every consent interaction with an immutable record: the exact notice version presented, timestamp, channel identifier, affirmative action taken, and user language preference.",
    },
    {
      q: "Can users easily withdraw consent via WhatsApp?",
      a: "Yes! Customers can reply with keywords like 'STOP' or tap an in-chat 'Manage Preferences' button to immediately revoke consent. Our system instantly suppresses their number across all campaigns.",
    },
    {
      q: "Does this protect my business from Meta account bans and regulatory penalties?",
      a: "Yes. Honoring verified consent dramatically reduces user spam reports on WhatsApp (keeping your Meta quality rating Green) and insulates your business from DPDP non-compliance fines.",
    },
    {
      q: "How does Wapzio handle multi-lingual consent notices for regional Indian languages?",
      a: "Wapzio automatically detects user locale and presents consent notices and preference menus in 22 Eighth Schedule recognized Indian languages (including Hindi, Marathi, Tamil, Telugu, Bengali, and Gujarati).",
    },
    {
      q: "How are Data Principal Right to Erasure requests processed?",
      a: "When a customer submits a deletion request via chat or form, Wapzio triggers automated workflows to scrub their personal identifiers from broadcasting lists, archiving only the cryptographic deletion certificate for legal audits.",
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
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  India DPDP Act 2023 Compliance Solution
                </div>
                
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12] mb-6">
                  Bulletproof <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">DPDP Consent</span> Management on WhatsApp
                </h1>
                
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mb-8">
                  Automate verified multi-lingual consent notices, seamless opt-out preference centers, and audit-ready data principal workflows to stay 100% compliant with zero legal friction.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-8">
                  <Button
                    onClick={() => router.push(ROUTES.SignUp)}
                    className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 py-6 rounded-xl shadow-lg shadow-emerald-600/20 transition-all hover:scale-[1.02]"
                  >
                    Enable DPDP Compliance <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => router.push("/dpdp-notice")}
                    className="w-full sm:w-auto border-slate-300 hover:bg-slate-50 text-slate-700 font-bold px-7 py-6 rounded-xl"
                  >
                    View DPDP Notice
                  </Button>
                </div>

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs sm:text-sm text-slate-500 font-medium">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Tamper-Proof Audit Ledger
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 1-Tap Erasure & Opt-Out
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Multi-Lingual Support
                  </span>
                </div>
              </div>

              {/* Right Column: Consent Simulation Mockup */}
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
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>DPDP Consent Ledger #4829</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-700">
                      STATUS: VERIFIED
                    </span>
                  </div>

                  {/* Inner Ledger Card */}
                  <div className="relative z-10 bg-slate-950/90 backdrop-blur-xl rounded-2xl p-4 sm:p-5 border border-white/10 text-white shadow-xl">
                    <div className="space-y-3 text-xs">
                      <div className="bg-slate-900/90 rounded-xl p-3 border border-slate-800">
                        <div className="text-[10px] text-slate-400 uppercase font-bold mb-1">Notice Presented (Bi-Lingual)</div>
                        <p className="text-slate-200 text-[11.5px] leading-relaxed">
                          "We require explicit consent to send monthly billing updates & alerts on WhatsApp per the DPDP Act 2023."
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                          <div className="text-slate-400 text-[10px]">Consent Type</div>
                          <div className="font-bold text-white">Double Opt-In</div>
                        </div>
                        <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                          <div className="text-slate-400 text-[10px]">Language</div>
                          <div className="font-bold text-white">Hindi + English</div>
                        </div>
                        <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                          <div className="text-slate-400 text-[10px]">Timestamp (UTC)</div>
                          <div className="font-bold text-white">2026-09-17 10:45:12</div>
                        </div>
                        <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
                          <div className="text-slate-400 text-[10px]">Right to Withdraw</div>
                          <div className="font-bold text-emerald-400">1-Tap Ready</div>
                        </div>
                      </div>

                      <div className="bg-emerald-950/60 rounded-xl p-2.5 border border-emerald-500/30 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-emerald-400" />
                          <span className="text-[10.5px] text-emerald-200 font-mono">Hash: #e8a93...7f2</span>
                        </div>
                        <span className="text-[10px] text-slate-400">Audit Ready</span>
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
                Compliance Framework
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Enterprise Privacy & DPDP Architecture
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

        {/* ════════════════ AEO SECTION: DPDP CONSENT MANAGER DIRECT ANSWERS & WORKFLOW ════════════════ */}
        <section className="py-16 sm:py-20 bg-slate-50 border-t border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <div className="max-w-4xl mx-auto space-y-12">
              {/* What Is a DPDP Consent Manager? */}
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3.5 inline-block">
                  Consent Framework Overview
                </span>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-950 tracking-tight leading-tight mb-4">
                  What Is a DPDP Consent Manager?
                </h2>
                <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
                  A DPDP Consent Manager is a software system designed to help businesses record, manage, and verify user consent and handle data-principal rights in accordance with data protection frameworks. In Wapzio, the DPDP Consent Manager enables businesses to present multi-lingual consent notices, record explicit affirmative opt-ins, and process customer withdrawal or deletion requests directly through WhatsApp.
                </p>
              </div>

              {/* How Does DPDP Consent Management Work? */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-950 tracking-tight mb-6">
                  How Does DPDP Consent Management Work?
                </h2>
                <div className="space-y-3.5">
                  <div className="bg-slate-50 p-4.5 rounded-xl border border-slate-200/70 flex gap-3.5 items-start">
                    <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">1</span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 mb-0.5">Consent Notice Is Presented</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">A clear, itemized notice specifying message purposes and contact categories is delivered to the customer in their preferred language.</p>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-4.5 rounded-xl border border-slate-200/70 flex gap-3.5 items-start">
                    <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">2</span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 mb-0.5">User Provides a Consent Preference</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">The user confirms their opt-in choice through an affirmative in-chat button tap or interactive form response.</p>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-4.5 rounded-xl border border-slate-200/70 flex gap-3.5 items-start">
                    <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">3</span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 mb-0.5">Preference Is Recorded in Audit Log</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">The system logs the notice version, timestamp, phone identifier, affirmative action, and language preference into an audit record.</p>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-4.5 rounded-xl border border-slate-200/70 flex gap-3.5 items-start">
                    <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">4</span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 mb-0.5">Consent Status Governs Outbound Outreach</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">Only contacts with active, verified consent are included in outbound promotional campaigns and broadcasts.</p>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-4.5 rounded-xl border border-slate-200/70 flex gap-3.5 items-start">
                    <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">5</span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 mb-0.5">User Manages or Withdraws Preferences</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">Customers can withdraw consent at any time via opt-out keywords (e.g. &apos;STOP&apos;) or self-service preference menus, triggering instant suppression.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* What Can Businesses Manage & DPDP vs General Automation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 h-full shadow-2xs">
                  <h2 className="text-xl font-bold text-slate-950 tracking-tight mb-3">
                    What Can Businesses Manage With Wapzio DPDP Consent?
                  </h2>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span><strong>Verifiable Consent Records:</strong> Notice text, timestamps, and affirmative opt-in records.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span><strong>Opt-Out &amp; Suppression Lists:</strong> Automated number suppression when users revoke consent.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span><strong>Data Principal Deletion Requests:</strong> Workflows to process and log user erasure requests.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span><strong>Multi-Lingual Notices:</strong> Regional language notice templates for audience clarity.</span>
                    </li>
                  </ul>
                </div>

                <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 h-full shadow-2xs">
                  <h2 className="text-xl font-bold text-slate-950 tracking-tight mb-3">
                    DPDP Consent Management vs General WhatsApp Automation
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">
                    DPDP Consent Management addresses consent capture, preference records, audit logging, and data-principal requests.
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    In contrast, <Link href="/whatsapp-automation" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/40 hover:decoration-emerald-700">WhatsApp automation</Link> handles conversational marketing, chatbot flows, and business communication workflows. Consent management ensures those automated flows only target contacts who have opted in.
                  </p>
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
                Questions Answered
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                DPDP & WhatsApp Privacy FAQs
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
              Protect Your Brand with Verifiable DPDP Consent
            </h2>
            <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto mb-8">
              Stay fully compliant with Indian privacy laws while maintaining highest marketing delivery rates.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                onClick={() => router.push(ROUTES.SignUp)}
                className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-8 py-6 rounded-xl shadow-xl shadow-emerald-500/20 text-base"
              >
                Get Started with DPDP Manager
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
