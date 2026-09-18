"use client";

import React, { useState } from "react";
import ProductLayout from "@/src/components/product/ProductLayout";
import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import {
  ShoppingCart,
  Zap,
  TrendingUp,
  Percent,
  Clock,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  ShoppingBag,
  BellRing,
  RotateCcw,
  DollarSign,
  ChevronDown,
  ChevronUp,
  Check,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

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
    },
    {
      time: "4 Hours After Abandonment",
      title: "Step 2: The Sweetener (Dynamic Discount)",
      desc: "Limited-time 10% coupon or free shipping offer with an urgency countdown to motivate on-the-fence shoppers.",
      recoveryShare: "12% recovered here",
    },
    {
      time: "24 Hours After Abandonment",
      title: "Step 3: Final Call & Stock Alert",
      desc: "Low stock alert notifying the buyer that reserved items will be released back to the general inventory soon.",
      recoveryShare: "7% recovered here",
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
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/70 border border-emerald-200/80 text-emerald-800 text-xs sm:text-sm font-semibold mb-6">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  E-Commerce Revenue Multiplier
                </div>
                
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.12] mb-6">
                  Recover <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">45%+ of Lost Carts</span> on WhatsApp Automatically
                </h1>
                
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mb-8">
                  Stop losing sales to abandoned checkouts. Send personalized, high-converting WhatsApp reminders with product images, dynamic discounts, and 1-tap checkout.
                </p>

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

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs sm:text-sm text-slate-500 font-medium">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Shopify & WooCommerce Ready
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Auto-Discontinue on Payment
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 1-Tap Checkout Links
                  </span>
                </div>
              </div>

              {/* Right Column: WhatsApp Cart Mockup */}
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
                      <span>Automated Cart Recovery</span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-200 bg-black/35 px-3 py-1.5 rounded-full border border-white/15 backdrop-blur-md">
                      <span>Conversion Rate: 48.6%</span>
                    </div>
                  </div>

                  {/* Inner WhatsApp Chat Mockup */}
                  <div className="relative z-10 bg-[#0b141a] rounded-2xl p-4 sm:p-5 border border-white/10 text-white shadow-xl">
                    {/* WhatsApp Chat Header */}
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center font-bold text-white">
                          <ShoppingBag className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                            StyleStore Boutique <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          </div>
                          <div className="text-[10px] text-slate-400">Official Store Account</div>
                        </div>
                      </div>
                    </div>

                    {/* Cart Recovery Message Bubble */}
                    <div className="space-y-2.5 text-xs">
                      <div className="bg-[#1f2c34] rounded-xl p-3 border border-slate-700/50 max-w-[320px]">
                        <div className="font-bold text-emerald-400 text-[11.5px] mb-1">
                          🛍️ You left something in your bag, Alex!
                        </div>
                        <p className="text-slate-200 mb-2 text-[12px] leading-relaxed">
                          We reserved your <strong>Classic Leather Sneakers (Size 42)</strong> for the next 4 hours.
                        </p>
                        
                        <div className="bg-[#111b21] rounded-lg p-2 border border-slate-700 mb-2 flex items-center justify-between">
                          <div>
                            <div className="text-[10px] text-slate-400">Cart Total</div>
                            <div className="text-xs font-bold text-white">$129.00</div>
                          </div>
                          <span className="text-[9px] font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                            CODE: SAVE10 (10% OFF)
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <button className="w-full bg-[#25d366] hover:bg-[#20bd5a] text-slate-950 font-bold py-2 rounded-lg text-xs flex items-center justify-center gap-1.5 shadow">
                            ⚡ Complete Order ($116.10)
                          </button>
                        </div>
                        
                        <div className="text-[9px] text-slate-400 text-right mt-1.5">10:42 AM • Delivered</div>
                      </div>

                      {/* Customer reply preview */}
                      <div className="bg-[#005c4b] ml-auto rounded-xl p-2.5 max-w-[240px] text-white">
                        <p className="text-[11.5px]">Order completed! Thanks for the discount! 🎉</p>
                        <div className="text-[8.5px] text-emerald-200 text-right mt-1">10:44 AM • Read ✓✓</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* STATS SECTION */}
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

        {/* SEQUENCE BREAKDOWN */}
        <section className="py-20 bg-slate-50 border-b border-slate-200/70">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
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

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {sequenceSteps.map((s, i) => (
                <div key={i} className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm relative flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-extrabold text-emerald-600 uppercase tracking-wider mb-2">
                      {s.time}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-3">{s.title}</h3>
                    <p className="text-slate-600 text-sm leading-relaxed mb-6">{s.desc}</p>
                  </div>
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg">
                    <span>Benchmark Result</span>
                    <span>{s.recoveryShare}</span>
                  </div>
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
                Built For Store Owners
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Advanced Features Built for Seamless Store Monetization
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
                FAQ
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
          </div>
        </section>
      </div>
    </ProductLayout>
  );
}
