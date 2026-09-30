"use client";

import { FeatureShowcaseProps } from "@/src/types/channel";
import { getResolvedImageUrl } from "@/src/utils/image";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Sparkles, ArrowRight, ShieldCheck, Zap } from "lucide-react";
import Image from "next/image";
import { Button } from "@/src/elements/ui/button";
import ScrollReveal from "@/src/components/landing/ScrollReveal";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/src/constants";
import React, { useEffect } from "react";

export default function FeatureShowcase({
  featuresSection,
  activeFeatureIndex,
  setActiveFeatureIndex,
  setImageError,
  getWhatsAppIcon,
}: FeatureShowcaseProps) {
  const router = useRouter();

  // Auto-switch capability tab every 2 minutes (120,000ms), resetting timer on user interaction
  useEffect(() => {
    if (!featuresSection?.features || featuresSection.features.length <= 1) return;

    const interval = setInterval(() => {
      setActiveFeatureIndex((activeFeatureIndex + 1) % featuresSection.features.length);
    }, 120000);

    return () => clearInterval(interval);
  }, [activeFeatureIndex, featuresSection?.features?.length, setActiveFeatureIndex]);

  if (featuresSection.features.length === 0) return null;

  const currentFeature = featuresSection.features[activeFeatureIndex] || featuresSection.features[0];

  return (
    <section className="py-16 sm:py-20 lg:py-24 bg-slate-50/70 border-y border-slate-200/60 relative select-none">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 relative z-10">
        
        {/* ──── Section Header ──── */}
        <ScrollReveal variant="fade-up" duration={800}>
          <div className="text-center max-w-4xl sm:max-w-5xl mx-auto mb-10 sm:mb-12">
            {featuresSection.badge && (
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-100/70 border border-emerald-200/80 text-emerald-950 text-xs font-bold uppercase tracking-wider mb-4 shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>{featuresSection.badge}</span>
              </div>
            )}
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight uppercase leading-[1.08]">
              {featuresSection.title}
            </h2>
            {featuresSection.sub_title && (
              <p className="mt-4 text-base sm:text-lg font-normal text-slate-500 leading-relaxed max-w-3xl mx-auto">
                {featuresSection.sub_title}
              </p>
            )}
          </div>
        </ScrollReveal>

        {/* ──── Horizontal Capability Switcher Pills ──── */}
        <ScrollReveal variant="fade-up" duration={800} delay={100}>
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-8 sm:mb-10 max-w-5xl mx-auto">
            {featuresSection.features.map((feat: any, index: number) => {
              const isActive = activeFeatureIndex === index;
              return (
                <button
                  key={index}
                  onClick={() => setActiveFeatureIndex(index)}
                  className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/25 scale-[1.03]"
                      : "bg-white border border-slate-200/90 text-slate-700 hover:text-slate-950 hover:bg-slate-50 hover:border-slate-300 shadow-2xs"
                  }`}
                >
                  <span className={`shrink-0 transition-colors ${isActive ? "text-white" : "text-emerald-600"}`}>
                    {getWhatsAppIcon(index)}
                  </span>
                  <span className="whitespace-nowrap">{feat.title}</span>
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* ──── Main Interactive Bento Showcase Card ──── */}
        <ScrollReveal variant="card" duration={850} delay={150}>
          <div className="w-full mx-auto bg-white rounded-[28px] sm:rounded-[36px] lg:rounded-[44px] border border-slate-200 shadow-2xl shadow-slate-200/60 overflow-hidden p-6 sm:p-10 lg:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              
              {/* ──── Left Column: Feature Details & Actions ──── */}
              <div className="lg:col-span-5 flex flex-col justify-center text-left">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeFeatureIndex}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 16 }}
                    transition={{ duration: 0.28, ease: "easeInOut" }}
                    className="space-y-6"
                  >
                    {/* Capability Index Badge */}
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-950 text-xs font-black uppercase tracking-wider">
                      <Zap className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600" />
                      <span>CAPABILITY 0{activeFeatureIndex + 1} / 0{featuresSection.features.length}</span>
                    </div>

                    {/* Headline */}
                    <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-950 tracking-tight uppercase leading-[1.12]">
                      {currentFeature?.title}
                    </h3>

                    {/* Description Copy */}
                    <p className="text-base sm:text-lg text-slate-600 font-normal leading-relaxed">
                      {currentFeature?.description}
                    </p>

                    {/* Feature Verification Bullets */}
                    {Array.isArray(currentFeature?.bullets) && currentFeature.bullets.length > 0 && (
                      <div className="space-y-2.5 pt-2">
                        {currentFeature.bullets.map((bullet: string, bIdx: number) => (
                          <div
                            key={bIdx}
                            className="flex items-center gap-3 p-3 rounded-xl bg-slate-50/80 border border-slate-100 text-slate-800 font-bold text-xs sm:text-sm"
                          >
                            <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                              <Check size={13} strokeWidth={3} className="text-emerald-700" />
                            </div>
                            <span>{bullet}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* CTA Button */}
                    <div className="pt-4 flex items-center gap-4">
                      <Button
                        onClick={() => router.push(ROUTES.SignUp)}
                        className="rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm sm:text-base px-7 py-3 h-12 shadow-lg shadow-emerald-600/20 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center gap-2 cursor-pointer"
                      >
                        <span>Start Free Trial</span>
                        <ArrowRight size={16} />
                      </Button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* ──── Right Column: Visual Mockup Showcase Stage ──── */}
              <div className="lg:col-span-7 w-full flex justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeFeatureIndex}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="relative w-full rounded-[24px] sm:rounded-[32px] bg-gradient-to-br from-[#047857] via-[#034d38] to-[#022c22] p-4 sm:p-6 lg:p-8 overflow-hidden shadow-2xl shadow-emerald-950/20 border border-emerald-500/30 flex items-center justify-center group/card"
                  >
                    {/* Background Coordinate Grid */}
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0f_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0f_1px,transparent_1px)] bg-[size:28px_28px] pointer-events-none" />
                    
                    {/* Ambient Glow */}
                    <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-72 h-72 bg-teal-400/20 rounded-full blur-3xl pointer-events-none" />

                    {/* Top Floating Badge */}
                    <div className="absolute top-4 left-4 z-20">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold shadow-md">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Live WhatsApp Assistant</span>
                      </span>
                    </div>

                    {/* Mockup Canvas */}
                    <div className="relative z-10 w-full flex items-center justify-center pt-8 sm:pt-6">
                      {currentFeature?.image ? (
                        <Image
                          src={getResolvedImageUrl(currentFeature.image)}
                          alt={currentFeature?.title || "Feature Showcase"}
                          width={800}
                          height={500}
                          unoptimized
                          onError={() => setImageError(true)}
                          className="w-full h-auto max-h-[420px] object-contain rounded-2xl shadow-2xl group-hover/card:scale-[1.01] transition-transform duration-500"
                        />
                      ) : (
                        <img
                          src="/assets/images2/home_hero_showcase.png"
                          alt={currentFeature?.title || "Feature Showcase"}
                          className="w-full h-auto max-h-[420px] object-contain rounded-2xl shadow-2xl group-hover/card:scale-[1.01] transition-transform duration-500"
                        />
                      )}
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

