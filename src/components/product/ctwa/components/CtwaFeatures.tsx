"use client";

import { CtwaFeaturesProps } from "@/src/types/product";
import { getResolvedImageUrl } from "@/src/utils/image";
import * as LucideIcons from "lucide-react";
import { CheckCircle2, Sparkles, Zap, ArrowRight, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Button } from "@/src/elements/ui/button";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/src/constants";

const getIconComponent = (iconName?: string) => {
  if (!iconName) return LucideIcons.Sparkles;
  return (LucideIcons as any)[iconName] || LucideIcons.Sparkles;
};

export default function CtwaFeatures({ features }: CtwaFeaturesProps) {
  const router = useRouter();
  const items = Array.isArray(features?.items) && features.items.length > 0 ? features.items : [];

  const getFeatureBullets = (idx: number) => {
    switch (idx) {
      case 0:
        return [
          "Official Meta Ads Manager & Graph API integration with real-time sync",
          "One-click connection for Facebook Pages & Instagram Professional accounts",
          "Automated audience attribution & campaign sync across all ad sets",
        ];
      case 1:
        return [
          "Guided 3-step setup: Campaign objectives, targeting, and creative selection",
          "Pre-populated WhatsApp message triggers and automated welcome flows",
          "Live interactive preview of both Meta Ad Feed and WhatsApp chat experience",
        ];
      case 2:
        return [
          "Granular demographic filtering by country, age brackets, and gender",
          "Precise platform targeting across Facebook, Instagram, and Messenger feeds",
          "Custom audience retargeting to re-engage past WhatsApp leads",
        ];
      case 3:
        return [
          "Single image, high-engagement video, and multi-card carousel formats",
          "Customizable 'Send WhatsApp Message' CTA with high click-through rates",
          "Automatic aspect ratio optimization for Instagram Stories, Reels, and Feed",
        ];
      case 4:
        return [
          "Automated conversational questionnaire to score & qualify prospects",
          "Interactive quick-reply ice breaker buttons to eliminate friction",
          "Immediate handoff to live team members or 24/7 AI chatbot agents",
        ];
      case 5:
        return [
          "Full revenue attribution synced directly with Meta Conversions API",
          "Track ROAS, cost per conversation, and customer acquisition cost in real time",
          "Detailed breakdown of ad spend, delivered chats, and closed deals",
        ];
      default:
        return [
          "Official Meta Ads Manager & WhatsApp Cloud API synchronization",
          "High-converting 1-click customer interaction flows",
          "Deep analytics on ad spend, conversion rates, and pipeline revenue",
        ];
    }
  };

  return (
    <section
      id="ctwa-features"
      className="py-12 sm:py-16 bg-gradient-to-b from-slate-50/70 via-white to-slate-50/80 border-t border-slate-100 select-none overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 text-left">
        
        {/* ──── Section Header ──── */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-4xl mx-auto mb-8 sm:mb-10"
        >
          <div
            className="inline-flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider px-4 py-1.5 rounded-full mb-3.5 shadow-md shadow-emerald-500/20"
            style={{
              background:
                "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{features?.badge || "Campaign Features"}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-slate-950 tracking-tight leading-tight">
            {features?.title || "Built for WhatsApp Ad Campaign Success"}
          </h2>
          <p className="mt-3 text-base sm:text-lg font-normal text-slate-600 leading-relaxed max-w-2xl mx-auto">
            Everything you need to turn high-intent ad clicks into lucrative live WhatsApp conversations and sales.
          </p>
        </motion.div>

        {/* ──── Alternating Feature Showcase Rows with Snug Spacing ──── */}
        <div className="space-y-6 sm:space-y-8 max-w-7xl mx-auto">
          {items.map((feat, i) => {
            const IconComp = getIconComponent(feat.icon);
            const isReversed = i % 2 !== 0;
            const bullets = getFeatureBullets(i);

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: isReversed ? 50 : -50, y: 20 }}
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{
                  duration: 0.65,
                  ease: [0.16, 1, 0.3, 1],
                  delay: 0.05,
                }}
                className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 lg:p-9 shadow-xl shadow-slate-100/60 transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-950/5 hover:-translate-y-1"
              >
                <div
                  className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center ${
                    isReversed ? "lg:flex-row-reverse" : ""
                  }`}
                >
                  {/* ──── Text Column (7 cols) ──── */}
                  <motion.div
                    initial={{ opacity: 0, x: isReversed ? 30 : -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.65, delay: 0.15 }}
                    className={`lg:col-span-7 flex flex-col gap-4 text-left ${
                      isReversed ? "lg:order-2" : "lg:order-1"
                    }`}
                  >
                    {/* Step Header */}
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-black text-xs font-mono shadow-2xs">
                        0{i + 1}
                      </span>
                      <div className="inline-flex items-center gap-2 bg-slate-50 px-3.5 py-1 rounded-full border border-slate-200/80 shadow-2xs">
                        <IconComp className="w-4 h-4 text-emerald-600" />
                        <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                          Feature 0{i + 1}
                        </span>
                      </div>
                    </div>

                    {/* Main Title */}
                    <h3 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight leading-snug">
                      {feat.title}
                    </h3>

                    {/* Description */}
                    <p className="text-base sm:text-lg font-normal text-slate-600 leading-relaxed">
                      {feat.description}
                    </p>

                    {/* Bullet Highlights */}
                    <div className="space-y-2.5 mt-2 pt-4 border-t border-slate-100">
                      {bullets.map((bullet, bIdx) => (
                        <div
                          key={bIdx}
                          className="flex items-start gap-3 bg-slate-50/70 p-3 sm:p-3.5 rounded-2xl border border-slate-200/70 shadow-2xs"
                        >
                          <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5 border border-emerald-200">
                            <CheckCircle2 size={14} />
                          </div>
                          <span className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
                            {bullet}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Action Button */}
                    <div className="pt-2 mt-2">
                      <Button
                        onClick={() => router.push(ROUTES.SignUp)}
                        className="rounded-full text-white font-bold text-xs sm:text-sm px-6 py-2.5 h-11 shadow-lg shadow-emerald-500/25 transition-all hover:scale-[1.02] active:scale-95 border-none flex items-center gap-2 cursor-pointer w-fit"
                        style={{
                          background:
                            "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
                        }}
                      >
                        <Zap size={15} className="fill-white" />
                        <span>Launch CTWA Campaign</span>
                        <ArrowRight size={14} />
                      </Button>
                    </div>
                  </motion.div>

                  {/* ──── Image / Mockup Column with Rich Dark Emerald Card (5 cols) ──── */}
                  <motion.div
                    initial={{ opacity: 0, x: isReversed ? -40 : 40, scale: 0.95 }}
                    whileInView={{ opacity: 1, x: 0, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, delay: 0.2 }}
                    className={`lg:col-span-5 relative w-full flex items-center justify-center ${
                      isReversed ? "lg:order-1" : "lg:order-2"
                    }`}
                  >
                    <div className="relative w-full rounded-3xl p-4 sm:p-5 lg:p-6 bg-gradient-to-br from-[#059669] via-[#047857] to-[#022c22] border border-emerald-500/30 shadow-2xl shadow-emerald-950/20 overflow-hidden group">
                      {/* Background Grid Texture */}
                      <div
                        className="absolute inset-0 opacity-20 pointer-events-none"
                        style={{
                          backgroundImage:
                            "linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)",
                          backgroundSize: "28px 28px",
                        }}
                      />

                      {/* Ambient Glow Orbs */}
                      <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-400/25 rounded-full blur-2xl pointer-events-none" />
                      <div className="absolute bottom-0 left-0 w-48 h-48 bg-teal-400/20 rounded-full blur-2xl pointer-events-none" />

                      {/* Top Floating Glass Pill */}
                      <div className="relative z-10 flex items-center justify-between gap-2 mb-3">
                        <div className="inline-flex items-center gap-1.5 bg-slate-900/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/15 text-white text-[11px] font-bold shadow-lg">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          <span>Meta Ads Integration</span>
                        </div>
                        <span className="text-xs font-mono font-bold text-emerald-200">
                          0{i + 1}/0{items.length}
                        </span>
                      </div>

                      {/* Inner White Mockup Display */}
                      <div className="relative z-10 w-full aspect-[4/3] rounded-2xl overflow-hidden bg-white shadow-2xl border border-white/20 p-2 sm:p-3 flex items-center justify-center">
                        <Image
                          src={getResolvedImageUrl(feat.image)}
                          alt={feat.title || "CTWA Feature preview"}
                          fill
                          unoptimized
                          className="object-contain p-2 group-hover:scale-105 transition-transform duration-500 rounded-xl"
                        />
                      </div>

                      {/* Bottom Status Bar */}
                      <div className="relative z-10 mt-3 flex items-center justify-between text-white/80 text-[11px] font-semibold px-1">
                        <span className="flex items-center gap-1 text-emerald-200">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                          Live WhatsApp Ads
                        </span>
                        <span className="text-white/60 font-mono text-[10px]">
                          Auto-Optimized
                        </span>
                      </div>
                    </div>
                  </motion.div>

                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
