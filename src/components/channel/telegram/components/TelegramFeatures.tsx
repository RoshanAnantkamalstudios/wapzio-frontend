"use client";

import { TelegramFeaturesProps } from "@/src/types/channel";
import ScrollReveal from "@/src/components/landing/ScrollReveal";
import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Send,
  MessageSquare,
  Bot,
  Zap,
  Check,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/src/elements/ui/button";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/src/constants";

export default function TelegramFeatures({
  featuresSection,
  getResolvedImageUrl,
  tgGradient,
}: TelegramFeaturesProps) {
  const router = useRouter();
  const [activeFeatureIndex, setActiveFeatureIndex] = useState(0);

  const features =
    Array.isArray(featuresSection?.features) &&
    featuresSection.features.length > 0
      ? featuresSection.features
      : [];

  const totalCards = Math.max(features.length, 1);

  // Auto-switch capability tab smoothly, resets on user interaction
  useEffect(() => {
    if (features.length <= 1) return;
    const interval = setInterval(() => {
      setActiveFeatureIndex((prev) => (prev + 1) % features.length);
    }, 60000);
    return () => clearInterval(interval);
  }, [features.length]);

  if (features.length === 0) return null;

  const current = features[activeFeatureIndex] || features[0];

  const getFeatureIcon = (idx: number) => {
    switch (idx) {
      case 0:
        return <Send className="w-5 h-5 text-[#0088cc]" />;
      case 1:
        return <MessageSquare className="w-5 h-5 text-[#0088cc]" />;
      case 2:
        return <Bot className="w-5 h-5 text-[#0088cc]" />;
      default:
        return <Zap className="w-5 h-5 text-[#0088cc]" />;
    }
  };

  const getFeatureBullets = (idx: number) => {
    switch (idx) {
      case 0:
        return [
          "Connect via official Telegram Bot API token in 1 click",
          "Zero complex webhook setups or server hosting needed",
          "Encrypted, safe, and direct official connection",
        ];
      case 1:
        return [
          "Create interactive inline buttons and URL links",
          "Guide customer inquiries with structured tap menus",
          "Reduce customer response friction by over 70%",
        ];
      case 2:
        return [
          "Detect keywords like 'pricing', 'support', 'hours' instantly",
          "Send pre-built tailored answers 24 hours a day",
          "Seamless handoff to human agents when needed",
        ];
      default:
        return [
          "Complete real-time sent, delivered, and read tracking",
          "Searchable customer message archive with full audit trail",
          "Instant analytics on customer interaction patterns",
        ];
    }
  };

  const bullets = getFeatureBullets(activeFeatureIndex);

  return (
    <section
      id="features-showcase"
      className="py-16 sm:py-20 lg:py-24 bg-slate-50/70 border-t border-slate-100 select-none overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 relative z-10">
        
        {/* ──── Section Header ──── */}
        <ScrollReveal variant="fade-up" duration={800}>
          <div className="text-center max-w-4xl mx-auto mb-10 sm:mb-12">
            {featuresSection.badge && (
              <div
                className="inline-flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider px-4 py-1.5 rounded-full mb-4 shadow-md shadow-sky-500/20"
                style={{
                  background:
                    "linear-gradient(135deg, #0088cc 0%, #2AABEE 50%, #229ED9 100%)",
                }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{featuresSection.badge}</span>
              </div>
            )}
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight leading-tight">
              {featuresSection.title}
            </h2>
            {featuresSection.subtitle && (
              <p className="mt-3.5 text-base sm:text-lg font-normal text-slate-600 leading-relaxed max-w-2xl mx-auto">
                {featuresSection.subtitle}
              </p>
            )}
          </div>
        </ScrollReveal>

        {/* ──── Horizontal Capability Switcher Pills ──── */}
        <ScrollReveal variant="fade-up" duration={800} delay={100}>
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-8 sm:mb-10 max-w-5xl mx-auto">
            {features.map((feat: any, index: number) => {
              const isActive = activeFeatureIndex === index;
              return (
                <button
                  key={index}
                  onClick={() => setActiveFeatureIndex(index)}
                  className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-[#0088cc] text-white shadow-lg shadow-sky-500/25 scale-[1.03]"
                      : "bg-white border border-slate-200/90 text-slate-700 hover:text-slate-950 hover:bg-slate-50 hover:border-slate-300 shadow-2xs"
                  }`}
                >
                  <span className={`shrink-0 transition-colors ${isActive ? "text-white" : "text-[#0088cc]"}`}>
                    {getFeatureIcon(index)}
                  </span>
                  <span className="whitespace-nowrap">{feat.title}</span>
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* ──── Main Interactive Bento Showcase Card ──── */}
        <ScrollReveal variant="card" duration={850} delay={150}>
          <div className="w-full max-w-6xl mx-auto bg-white rounded-3xl sm:rounded-[36px] lg:rounded-[44px] border border-slate-200 shadow-2xl shadow-slate-200/60 overflow-hidden p-6 sm:p-10 lg:p-12 relative">
            {/* Subtle Ambient Card Glow */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-sky-400/5 rounded-full blur-3xl pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
              
              {/* ──── Left Column: Feature Details ──── */}
              <div className="lg:col-span-6 flex flex-col justify-center text-left">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeFeatureIndex}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 16 }}
                    transition={{ duration: 0.28, ease: "easeInOut" }}
                  >
                    {/* Header Pill & Counter */}
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-11 h-11 rounded-2xl bg-sky-50 border border-sky-200/70 flex items-center justify-center shadow-xs shrink-0">
                        {getFeatureIcon(activeFeatureIndex)}
                      </div>
                      <div>
                        {current.badge && (
                          <span className="text-xs font-bold uppercase tracking-wider text-[#0088cc] bg-sky-50 px-3 py-0.5 rounded-full border border-sky-200/70 inline-block mb-0.5">
                            {current.badge}
                          </span>
                        )}
                        <span className="text-[11px] font-bold text-slate-400 block">
                          Feature 0{activeFeatureIndex + 1} of 0{totalCards}
                        </span>
                      </div>
                    </div>

                    {/* Headline */}
                    <h3 className="text-2xl sm:text-3xl lg:text-[32px] font-black text-slate-950 leading-tight mb-2.5">
                      {current.title}
                    </h3>

                    {/* Description */}
                    <p className="text-sm sm:text-base font-normal text-slate-600 leading-relaxed mb-5">
                      {current.description}
                    </p>

                    {/* Key Benefit Highlights */}
                    <div className="space-y-2 mb-6">
                      {bullets.map((b: string, bIdx: number) => (
                        <div
                          key={bIdx}
                          className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-slate-700"
                        >
                          <div className="w-4 h-4 rounded-full bg-sky-100 text-[#0088cc] flex items-center justify-center shrink-0">
                            <Check size={11} strokeWidth={3} />
                          </div>
                          <span>{b}</span>
                        </div>
                      ))}
                    </div>

                    {/* Action Button */}
                    <div className="flex items-center gap-4">
                      <Button
                        onClick={() => router.push(ROUTES.SignUp)}
                        className="rounded-xl text-white font-bold text-sm px-6 py-2.5 h-11 shadow-lg shadow-sky-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] border-none flex items-center justify-center gap-2 cursor-pointer"
                        style={{
                          background:
                            "linear-gradient(135deg, #0088cc 0%, #2AABEE 50%, #229ED9 100%)",
                        }}
                      >
                        <Zap size={16} className="fill-white" />
                        <span>Link Your Chat Bot</span>
                        <ArrowRight size={14} />
                      </Button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* ──── Right Column: Visual Mockup Showcase ──── */}
              <div className="lg:col-span-6 w-full flex justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeFeatureIndex}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.28, ease: "easeInOut" }}
                    className="w-full flex justify-center"
                  >
                    <div
                      className="relative w-full max-w-[500px] rounded-2xl sm:rounded-3xl p-3 sm:p-5 overflow-hidden shadow-2xl shadow-sky-950/20 border border-sky-400/30 ring-1 ring-white/20 flex items-center justify-center group"
                      style={{
                        background:
                          "linear-gradient(135deg, #082f49 0%, #0369a1 35%, #0284c7 70%, #38bdf8 100%)",
                      }}
                    >
                      {/* Background Coordinate Grid Overlay */}
                      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff12_1px,transparent_1px),linear-gradient(to_bottom,#ffffff12_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

                      {/* Ambient Glows */}
                      <div className="absolute top-0 right-0 w-44 h-44 bg-sky-300/25 rounded-full blur-xl pointer-events-none" />
                      <div className="absolute bottom-0 left-0 w-44 h-44 bg-cyan-400/25 rounded-full blur-xl pointer-events-none" />

                      <div className="relative z-10 w-full rounded-xl sm:rounded-2xl overflow-hidden bg-white/95 backdrop-blur-sm p-1.5 flex items-center justify-center">
                        {current.image ? (
                          <Image
                            src={getResolvedImageUrl(current.image)}
                            alt={current.title}
                            width={900}
                            height={600}
                            unoptimized
                            className="w-full h-auto max-h-[280px] sm:max-h-[310px] object-contain rounded-lg sm:rounded-xl group-hover:scale-[1.01] transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-64 flex items-center justify-center text-slate-400 text-sm font-medium">
                            Feature Showcase
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

            </div>
          </div>
        </ScrollReveal>

      </div>
    </section>
  );
}
