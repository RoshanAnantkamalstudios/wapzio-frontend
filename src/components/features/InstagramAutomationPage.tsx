"use client";

import React, { useState } from "react";
import ProductLayout from "@/src/components/product/ProductLayout";
import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import {
  Instagram,
  MessageCircle,
  Share2,
  Sparkles,
  Zap,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  Heart,
  Send,
  Camera,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function InstagramAutomationPage() {
  const router = useRouter();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const stats = [
    { value: "4.8x", label: "DM Lead Conversion", desc: "Instant automated lead magnet & link delivery" },
    { value: "<2 Sec", label: "Comment-to-DM Speed", desc: "Deliver links while buyer intent is surging" },
    { value: "100%", label: "Official Meta API Approved", desc: "Completely safe from shadowbans or account blocks" },
    { value: "300%", label: "Story Mention Engagement", desc: "Turn shoutouts into direct sales conversations" },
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

  const faqs = [
    {
      q: "Is Wapzio's Instagram Automation compliant with Instagram rules?",
      a: "Yes! Wapzio connects directly via the official Meta Instagram Graph API. Unlike unofficial scraping tools, our integration is 100% compliant and protects your account from bans.",
    },
    {
      q: "How does the Reel comment automation work?",
      a: "You specify a post/reel and a trigger keyword (e.g. 'SEND'). When a user comments that keyword, Wapzio immediately posts a public reply (e.g. 'Sent to your DMs! Check inbox 📩') and sends the download link or coupon to their DMs.",
    },
    {
      q: "Can I collect the user's WhatsApp number inside Instagram DMs?",
      a: "Yes! Our DM chatbots can ask for their phone number or email, validate the input format, and automatically trigger a WhatsApp welcome message on their phone.",
    },
    {
      q: "Does it support both Business and Creator Instagram accounts?",
      a: "Yes, it works with any Instagram Professional account (Business or Creator) connected to a Facebook Business Page.",
    },
    {
      q: "Can I automatically reply to Instagram Story mentions?",
      a: "Yes! Whenever a customer or influencer tags your brand in an Instagram Story, Wapzio instantly sends a personalized direct message or special discount coupon to their DM inbox.",
    },
    {
      q: "Can human agents take over Instagram conversations in real-time?",
      a: "Yes! When an inquiry requires human assistance, the Instagram chat instantly appears in your unified Wapzio Shared Inbox where agents can reply seamlessly alongside WhatsApp and Facebook chats.",
    },
  ];

  return (
    <ProductLayout>
      <div className="relative overflow-x-hidden bg-white text-slate-800 font-sans selection:bg-pink-500 selection:text-white">
        {/* HERO */}
        <section className="relative pt-6 sm:pt-10 lg:pt-14 pb-16 sm:pb-24 overflow-hidden bg-gradient-to-b from-pink-50/50 via-white to-slate-50/40 border-b border-slate-100">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              
              <div className="lg:col-span-7 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pink-100/70 border border-pink-200/80 text-pink-800 text-xs sm:text-sm font-semibold mb-6">
                  <Instagram className="w-4 h-4 text-pink-600" />
                  Official Meta Instagram Automation
                </div>
                
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12] mb-6">
                  Turn <span className="bg-gradient-to-r from-pink-600 via-purple-600 to-rose-600 bg-clip-text text-transparent">Instagram Comments & DMs</span> Into Customers
                </h1>
                
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mb-8">
                  Automatically send links to anyone who comments on your Reels, reply to Story mentions instantly, and qualify leads inside Instagram DMs 24/7.
                </p>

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
              </div>

              {/* Instagram Reel & DM Simulation Mockup */}
              <div className="lg:col-span-5 flex items-center justify-center">
                <div className="relative w-full max-w-[560px] rounded-3xl p-4 sm:p-6 bg-gradient-to-br from-[#833ab4] via-[#e1306c] to-[#fd1d1d] border border-pink-500/30 shadow-2xl shadow-pink-950/25 overflow-hidden group">
                  {/* Grid pattern */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0f_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0f_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
                  
                  {/* Ambient Glow */}
                  <div className="absolute -top-12 -right-12 w-64 h-64 bg-pink-400/20 rounded-full blur-3xl pointer-events-none" />
                  <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-purple-400/20 rounded-full blur-3xl pointer-events-none" />

                  {/* Top Status Pill */}
                  <div className="relative z-10 w-full flex items-center justify-between mb-4 px-1">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/40 border border-white/20 shadow-sm backdrop-blur-md text-[11px] font-bold text-white">
                      <Instagram className="w-3.5 h-3.5 text-pink-400" />
                      <span>Instagram Reel & DM Funnel</span>
                    </div>
                    <span className="text-[10px] bg-pink-950/80 text-pink-300 px-2 py-0.5 rounded border border-pink-700 font-bold">
                      LIVE ON REEL
                    </span>
                  </div>

                  {/* Inner Mockup Card */}
                  <div className="relative z-10 bg-[#121212]/95 backdrop-blur-xl rounded-2xl p-4 sm:p-5 border border-white/10 text-white shadow-xl">
                    <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-800">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 p-[1.5px]">
                          <div className="w-full h-full bg-[#121212] rounded-full flex items-center justify-center">
                            <Instagram className="w-3.5 h-3.5 text-pink-400" />
                          </div>
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-100">Reel Comment Auto-Trigger</div>
                          <div className="text-[10px] text-pink-400">Trigger Keyword: "LINK"</div>
                        </div>
                      </div>
                    </div>

                    {/* Comment trigger card */}
                    <div className="bg-[#1e1e1e] rounded-xl p-2.5 mb-2.5 border border-slate-700/80 text-xs">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="font-bold text-slate-200 text-[11.5px]">@sarah_trends:</span>
                        <span className="text-pink-300 font-semibold text-[11.5px]">"LINK please! Need this guide ❤️"</span>
                      </div>
                      <div className="text-[10.5px] text-slate-400 pl-2.5 border-l-2 border-pink-500">
                        ↳ Auto-replied: "Sent the link to your DMs! Check inbox 📩"
                      </div>
                    </div>

                    {/* DM Preview Bubble */}
                    <div className="bg-gradient-to-br from-purple-950/80 to-pink-950/80 rounded-xl p-3 border border-pink-500/30 text-xs">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-bold text-white text-[11px]">Direct Message from Wapzio</span>
                        <span className="text-[9.5px] text-pink-300">Just now</span>
                      </div>
                      <p className="text-slate-200 text-[11.5px] mb-2.5">
                        Hey Sarah! 👋 Here is your instant access link to our 2026 Growth Playbook:
                      </p>
                      <button className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold py-2 rounded-lg text-[11px] flex items-center justify-center gap-1.5 shadow">
                        📥 Download Free Playbook (PDF)
                      </button>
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
                  <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-pink-400 tracking-tight mb-1">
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
              <span className="text-xs font-bold uppercase tracking-wider text-pink-600 bg-pink-50 px-3.5 py-1.5 rounded-full border border-pink-100 mb-3 inline-block">
                Instagram Suite
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Scale Your Social Funnel with Automated Direct Messaging
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {features.map((f, i) => (
                <div
                  key={i}
                  className="bg-slate-50/70 hover:bg-slate-50 rounded-2xl p-8 border border-slate-200/80 hover:border-pink-500/40 hover:shadow-xl transition-all duration-300"
                >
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
              ))}
            </div>
          </div>
        </section>

        {/* FAQ ACCORDION */}
        <section className="py-20 bg-slate-50 border-t border-slate-200">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-14">
              <span className="text-xs font-bold uppercase tracking-wider text-pink-600 bg-pink-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                FAQ
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Instagram Automation Questions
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
                );
              })}
            </div>
          </div>
        </section>

        {/* BOTTOM CTA */}
        <section className="py-16 bg-gradient-to-br from-[#1c0816] via-slate-900 to-[#0d0410] text-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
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
          </div>
        </section>
      </div>
    </ProductLayout>
  );
}
