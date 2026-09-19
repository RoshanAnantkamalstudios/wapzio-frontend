"use client";

import React, { useState } from "react";
import ProductLayout from "@/src/components/product/ProductLayout";
import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import {
  Zap,
  TrendingUp,
  Percent,
  Clock,
  ArrowRight,
  CheckCircle2,
  ShoppingBag,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  MessageSquare,
  MessageCircle,
  FileText,
  Sparkles,
  Store,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ScrollReveal } from "@/src/components/landing/ScrollReveal";

export default function AbandonedCartRecoveryPage() {
  const router = useRouter();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const stats = [
    { value: "48%+", label: "Average Recovery Rate", desc: "Compared to 8-12% on standard email reminders" },
    { value: "98%", label: "WhatsApp Open Rate", desc: "Instant visibility on buyer mobile screens" },
    { value: "15 Mins", label: "Smart Follow-Up Trigger", desc: "Reach customers while intent is at its highest" },
    { value: "11x", label: "ROI on Automated Sequences", desc: "Turn lost checkouts into direct store revenue" },
  ];

  const features = [
    {
      icon: <Zap className="w-6 h-6 text-emerald-500" />,
      title: "Real-Time Cart Abandonment Triggers",
      description: "Seamless webhooks for Shopify, WooCommerce, Magento & custom stores detect abandoned carts in milliseconds and start the recovery sequence.",
      highlights: ["Zero-delay checkout event capture", "Pulls customer name, items & exact cart total", "Supports dynamic checkout URL pre-filling"],
    },
    {
      icon: <Percent className="w-6 h-6 text-teal-500" />,
      title: "Dynamic Smart Discount Injection",
      description: "Deliver time-sensitive discount codes or free shipping incentives based on cart value thresholds and customer purchase frequency.",
      highlights: ["Single-use unique coupon generation", "Expiry countdown timers in WhatsApp messages", "Minimum order value conditional logic"],
    },
    {
      icon: <RotateCcw className="w-6 h-6 text-cyan-500" />,
      title: "Multi-Step Drip Recovery Sequences",
      description: "Set up multi-stage follow-ups: 15-minute gentle reminder, 4-hour incentive nudge, and 24-hour final chance alert without spamming.",
      highlights: ["Automatic sequence cancellation on purchase", "Rich WhatsApp templates with product image carousels", "1-Tap 'Complete Order' checkout button"],
    },
    {
      icon: <TrendingUp className="w-6 h-6 text-emerald-600" />,
      title: "Attribution & Revenue Analytics",
      description: "Track exactly how many carts were recovered, total revenue generated, click-through rates, and average recovery order values in real-time.",
      highlights: ["Accurate UTM & WhatsApp conversion tracking", "Cohort analysis by product category", "Exportable financial ROI reports"],
    },
  ];

  const sequenceSteps = [
    {
      time: "15 Minutes After Abandonment",
      title: "Step 1: The Helpful Nudge",
      desc: "Friendly reminder showing the exact items left in cart with a 1-tap checkout link and customer support assistance.",
      recoveryShare: "32% recovered here",
      badge: "High Intent",
    },
    {
      time: "4 Hours After Abandonment",
      title: "Step 2: The Sweetener (Dynamic Discount)",
      desc: "Limited-time 10% coupon or free shipping offer with an urgency countdown to motivate on-the-fence shoppers.",
      recoveryShare: "12% recovered here",
      badge: "Incentive Boost",
    },
    {
      time: "24 Hours After Abandonment",
      title: "Step 3: Final Call & Stock Alert",
      desc: "Low stock alert notifying the buyer that reserved items will be released back to the general inventory soon.",
      recoveryShare: "7% recovered here",
      badge: "Last Chance",
    },
  ];

  const platforms = [
    { name: "Shopify & Shopify Plus", desc: "1-Click native app installation" },
    { name: "WooCommerce", desc: "Official WordPress plugin sync" },
    { name: "Magento & Adobe Commerce", desc: "Enterprise webhook bridge" },
    { name: "Custom API & Headless", desc: "REST Webhook & Zapier/Make" },
  ];

  const relatedSolutions = [
    {
      title: "WhatsApp Automation",
      desc: "Visual drag-and-drop chatbot builder for automated customer journeys and menus.",
      href: "/whatsapp-automation",
      icon: <MessageSquare className="w-5 h-5 text-emerald-500" />,
    },
    {
      title: "Instagram DM Automation",
      desc: "Turn Reel comments and Story mentions into direct e-commerce checkout links.",
      href: "/instagram-automation",
      icon: <Sparkles className="w-5 h-5 text-pink-500" />,
    },
    {
      title: "WhatsApp CRM & Team Inbox",
      desc: "Centralize buyer inquiries, order tracking, and live agent chat assignments.",
      href: "/whatsapp-crm",
      icon: <MessageCircle className="w-5 h-5 text-teal-500" />,
    },
    {
      title: "WhatsApp Forms & Flows",
      desc: "Collect customer sizing, customized order specs, and feedback directly in chat.",
      href: "/product/whatsapp_forms",
      icon: <FileText className="w-5 h-5 text-cyan-500" />,
    },
  ];

  const faqs = [
    {
      q: "How does Wapzio connect to Shopify or WooCommerce?",
      a: "Wapzio offers 1-click integrations for Shopify and WooCommerce plugins, as well as universal REST webhooks and Zapier/Make connectors for custom ecommerce platforms.",
    },
    {
      q: "Does it comply with WhatsApp's opt-in and template policies?",
      a: "Yes! All messages use Meta-approved WhatsApp Utility & Marketing templates with pre-configured variables for buyer name, item images, and checkout links.",
    },
    {
      q: "What happens if the customer completes their order after the first message?",
      a: "Wapzio instantly receives the 'Order Paid' webhook and immediately terminates the remaining follow-up sequence so the customer is never bothered again.",
    },
    {
      q: "Can customers reply to the WhatsApp cart reminder to ask questions?",
      a: "Yes! Incoming buyer replies can be answered automatically by your AI WhatsApp Agent or routed straight to your human support team in the Shared Team Inbox.",
    },
    {
      q: "How quickly does Wapzio send abandoned cart reminders on WhatsApp?",
      a: "You can configure sequence triggers as fast as 15 minutes to 1 hour after checkout abandonment, which delivers the highest recovery rates before customer intent cools.",
    },
    {
      q: "Can we offer dynamic single-use discount coupon codes in WhatsApp?",
      a: "Yes, Wapzio can dynamically generate and insert unique time-sensitive discount codes (e.g. SAVE10) directly into the WhatsApp checkout button link.",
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
                <ScrollReveal variant="fade-up" delay={50}>
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/70 border border-emerald-200/80 text-emerald-800 text-xs sm:text-sm font-semibold mb-6">
                    <ShoppingBag className="w-4 h-4 text-emerald-600" />
                    E-Commerce Revenue Multiplier
                  </div>
                </ScrollReveal>
                
                <ScrollReveal variant="fade-up" delay={120}>
                  <h1 className="text-3xl sm:text-5xl lg:text-[54px] xl:text-[60px] font-extrabold text-slate-900 tracking-tight leading-[1.12] mb-6 max-w-3xl mx-auto lg:mx-0">
                    Recover <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">45%+ of Lost Carts</span> on WhatsApp Automatically
                  </h1>
                </ScrollReveal>
                
                <ScrollReveal variant="fade-up" delay={180}>
                  <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mb-8">
                    Stop losing sales to abandoned checkouts. Send personalized, high-converting WhatsApp reminders with product images, dynamic discounts, and 1-tap checkout.
                  </p>
                </ScrollReveal>

                <ScrollReveal variant="fade-up" delay={240}>
                  <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-8">
                    <Button
                      onClick={() => router.push(ROUTES.SignUp)}
                      className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8 py-6 rounded-xl shadow-lg shadow-emerald-600/20 transition-all hover:scale-[1.02]"
                    >
                      Start Recovering Carts <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => router.push("/#pricing")}
                      className="w-full sm:w-auto border-slate-300 hover:bg-slate-50 text-slate-700 font-bold px-7 py-6 rounded-xl"
                    >
                      Calculate Your ROI
                    </Button>
                  </div>
                </ScrollReveal>

                <ScrollReveal variant="fade-up" delay={300}>
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs sm:text-sm text-slate-500 font-medium">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Shopify & WooCommerce Ready
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Auto-Stop on Payment
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 1-Tap Checkout Links
                    </span>
                  </div>
                </ScrollReveal>
              </div>

              {/* Right Column: Hero Visual Image */}
              <div className="lg:col-span-5 flex items-center justify-center lg:justify-start lg:-ml-2 xl:-ml-6">
                <ScrollReveal variant="fade-up" delay={200} className="w-full flex justify-center lg:justify-start">
                  <div className="relative w-full max-w-[420px] sm:max-w-[460px] lg:max-w-[480px]">
                    <Image
                      src="/assets/images/abandoned-cart-hero.png"
                      alt="Wapzio Abandoned Cart Recovery on WhatsApp"
                      width={900}
                      height={1100}
                      priority
                      className="w-full h-auto max-h-[580px] object-contain drop-shadow-2xl"
                    />
                  </div>
                </ScrollReveal>
              </div>

            </div>
          </div>
        </section>

        {/* STATS SECTION */}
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

        {/* SEQUENCE BREAKDOWN */}
        <section className="py-20 bg-slate-50 border-b border-slate-200/70">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  High-Converting Logic
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  The Proven 3-Step WhatsApp Cart Recovery Blueprint
                </h2>
                <p className="text-slate-600 mt-3 text-base sm:text-lg">
                  Automatically timed messages that re-engage shoppers without feeling invasive.
                </p>
              </div>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {sequenceSteps.map((s, i) => (
                <ScrollReveal key={i} variant="card" delay={i * 100}>
                  <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm relative flex flex-col justify-between h-full hover:border-emerald-500/40 hover:shadow-lg transition-all">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-extrabold text-emerald-600 uppercase tracking-wider">
                          {s.time}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                          {s.badge}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 mb-3">{s.title}</h3>
                      <p className="text-slate-600 text-sm leading-relaxed mb-6">{s.desc}</p>
                    </div>
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg">
                      <span>Benchmark Result</span>
                      <span>{s.recoveryShare}</span>
                    </div>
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
                  Built For Store Owners
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  Advanced Features Built for Seamless Store Monetization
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

        {/* COMPARISON TABLE: WHATSAPP VS EMAIL CART RECOVERY */}
        <section className="py-20 bg-slate-900 text-white border-y border-slate-800">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/80 border border-emerald-800/60 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  Performance Comparison
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  WhatsApp Cart Recovery vs Traditional Abandoned Cart Emails
                </h2>
              </div>
            </ScrollReveal>

            <ScrollReveal variant="fade-up" delay={120}>
              <div className="max-w-4xl mx-auto bg-slate-950/90 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden">
                <div className="grid grid-cols-3 bg-slate-900 text-white text-xs sm:text-sm font-bold p-4 border-b border-slate-800">
                  <div>Metric / Channel</div>
                  <div className="text-emerald-400">Wapzio WhatsApp Recovery</div>
                  <div className="text-slate-400">Standard Email Recovery</div>
                </div>

                <div className="divide-y divide-slate-800/80 text-xs sm:text-sm">
                  <div className="grid grid-cols-3 p-4 items-center">
                    <div className="font-semibold text-slate-200">Open & Read Rate</div>
                    <div className="text-emerald-400 font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> 98% (Within 5 minutes)
                    </div>
                    <div className="text-slate-400">12%–18% (Lands in Promotions/Spam)</div>
                  </div>

                  <div className="grid grid-cols-3 p-4 items-center bg-slate-900/50">
                    <div className="font-semibold text-slate-200">Average Conversion Rate</div>
                    <div className="text-emerald-400 font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> 45%–52% Recovered
                    </div>
                    <div className="text-slate-400">4%–8% Recovered</div>
                  </div>

                  <div className="grid grid-cols-3 p-4 items-center">
                    <div className="font-semibold text-slate-200">Checkout Experience</div>
                    <div className="text-emerald-400 font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> 1-Tap pre-filled mobile cart
                    </div>
                    <div className="text-slate-400">Multi-click login & form friction</div>
                  </div>

                  <div className="grid grid-cols-3 p-4 items-center bg-slate-900/50">
                    <div className="font-semibold text-slate-200">Customer Two-Way Chat</div>
                    <div className="text-emerald-400 font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> Real-time sizing/payment support
                    </div>
                    <div className="text-slate-400">No-reply mailbox dead ends</div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* ════════════════ AEO SECTION: ABANDONED CART RECOVERY DIRECT ANSWERS & WORKFLOW ════════════════ */}
        <section className="py-16 sm:py-20 bg-white border-b border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <div className="max-w-4xl mx-auto space-y-12">
              {/* What Is WhatsApp Abandoned Cart Recovery? */}
              <ScrollReveal variant="fade-up">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-200/80 mb-3.5 inline-block">
                    Workflow Definition
                  </span>
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-950 tracking-tight leading-tight mb-4">
                    What Is WhatsApp Abandoned Cart Recovery?
                  </h2>
                  <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                    WhatsApp abandoned cart recovery is an automated ecommerce workflow for following up with shoppers who add products to their online cart or checkout page but leave without completing the purchase. Using official WhatsApp Business API messaging, the system delivers personalized recovery notifications containing cart details and direct checkout links.
                  </p>
                </div>
              </ScrollReveal>

              {/* How WhatsApp Abandoned Cart Recovery Works */}
              <ScrollReveal variant="fade-up" delay={100}>
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-3xl p-6 sm:p-8">
                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-950 tracking-tight mb-6">
                    How WhatsApp Abandoned Cart Recovery Works
                  </h2>
                  <div className="space-y-3.5">
                    <div className="bg-white p-4.5 rounded-xl border border-slate-200/70 shadow-2xs flex gap-3.5 items-start">
                      <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">1</span>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 mb-0.5">Customer Adds Products to Cart</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">The shopper selects items on your online store and enters checkout information including their contact phone number.</p>
                      </div>
                    </div>
                    <div className="bg-white p-4.5 rounded-xl border border-slate-200/70 shadow-2xs flex gap-3.5 items-start">
                      <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">2</span>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 mb-0.5">Cart Remains Incomplete</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">The customer exits the session before successful payment or order confirmation.</p>
                      </div>
                    </div>
                    <div className="bg-white p-4.5 rounded-xl border border-slate-200/70 shadow-2xs flex gap-3.5 items-start">
                      <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">3</span>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 mb-0.5">Recovery Workflow Identifies the Abandoned Cart</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">Wapzio receives the cart abandonment webhook signal from your store and triggers the configured recovery sequence.</p>
                      </div>
                    </div>
                    <div className="bg-white p-4.5 rounded-xl border border-slate-200/70 shadow-2xs flex gap-3.5 items-start">
                      <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">4</span>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 mb-0.5">WhatsApp Follow-Up Is Sent</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">A pre-approved WhatsApp message template is delivered directly to the buyer with product details and a 1-tap recovery checkout link.</p>
                      </div>
                    </div>
                    <div className="bg-white p-4.5 rounded-xl border border-slate-200/70 shadow-2xs flex gap-3.5 items-start">
                      <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">5</span>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 mb-0.5">Customer Completes the Purchase</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">The buyer returns to their pre-filled cart to finish payment; upon order completion, remaining automated reminders are immediately cancelled.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              {/* What Can Abandoned Cart Messages Include? & Ecommerce Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ScrollReveal variant="card" delay={150}>
                  <div className="bg-slate-50 p-6 sm:p-7 rounded-2xl border border-slate-200 h-full">
                    <h2 className="text-xl font-bold text-slate-950 tracking-tight mb-3">
                      What Can Abandoned Cart Messages Include?
                    </h2>
                    <ul className="space-y-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span><strong>Product Details:</strong> Item names, quantities, and product thumbnail images.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span><strong>Cart Personalization:</strong> Buyer first name, order summary, and currency values.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span><strong>1-Tap Recovery Link:</strong> Direct button URL linking straight back to the pre-filled checkout.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span><strong>Incentive Codes:</strong> Optional discount codes or free shipping parameters.</span>
                      </li>
                    </ul>
                  </div>
                </ScrollReveal>

                <ScrollReveal variant="card" delay={200}>
                  <div className="bg-slate-50 p-6 sm:p-7 rounded-2xl border border-slate-200 h-full">
                    <h2 className="text-xl font-bold text-slate-950 tracking-tight mb-3">
                      WhatsApp Abandoned Cart Recovery for Ecommerce
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-3">
                      Ecommerce stores experience high drop-off rates during mobile checkout. By reaching shoppers directly on WhatsApp, merchants establish a direct, conversational channel where buyers can review pending items or ask pre-purchase questions.
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      Inbound replies can be managed by support agents in the <Link href="/product/shared_team_inbox" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/40 hover:decoration-emerald-700">shared team inbox</Link> or automated via an <Link href="/ai-whatsapp-agent" className="text-emerald-700 font-semibold underline underline-offset-2 decoration-emerald-500/40 hover:decoration-emerald-700">AI WhatsApp agent</Link>.
                    </p>
                  </div>
                </ScrollReveal>
              </div>
            </div>
          </div>
        </section>

        {/* PLATFORMS */}
        <section className="py-16 bg-slate-50 border-b border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 text-center">
            <ScrollReveal variant="fade-up">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-2 inline-block">
                Universal Compatibility
              </span>
              <h3 className="text-2xl font-bold text-slate-900 mb-8">
                Works With Your Favorite E-Commerce Stack
              </h3>
            </ScrollReveal>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
              {platforms.map((p, i) => (
                <ScrollReveal key={i} variant="card" delay={i * 70}>
                  <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm text-center h-full">
                    <Store className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
                    <div className="font-bold text-slate-900 text-sm">{p.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{p.desc}</div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* RELATED SOLUTIONS CROSS-LINKS */}
        <section className="py-20 bg-white border-b border-slate-200">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
            <ScrollReveal variant="fade-up">
              <div className="text-center max-w-3xl mx-auto mb-14">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  Explore More Solutions
                </span>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                  Complementary Tools for Store Growth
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

        {/* FAQ ACCORDION */}
        <section className="py-20 bg-slate-50 border-t border-slate-200">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <ScrollReveal variant="fade-up">
              <div className="text-center mb-14">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-100/80 px-3.5 py-1.5 rounded-full mb-3 inline-block">
                  FAQ
                </span>
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                  Frequently Asked Questions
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
                Start Recovering Lost E-Commerce Revenue Today
              </h2>
              <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto mb-8">
                Connect your store in 5 minutes and see your first recovered cart within 24 hours.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button
                  onClick={() => router.push(ROUTES.SignUp)}
                  className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-8 py-6 rounded-xl shadow-xl shadow-emerald-500/20 text-base"
                >
                  Set Up Cart Recovery Free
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
