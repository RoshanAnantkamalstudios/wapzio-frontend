"use client";

import { FacebookFeaturesProps } from "@/src/types/channel";
import ScrollReveal from "@/src/components/landing/ScrollReveal";
import Image from "next/image";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Layers,
  Check,
  BarChart3,
  Globe,
  Zap,
} from "lucide-react";
import { Button } from "@/src/elements/ui/button";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/src/constants";

export default function FacebookFeatures({
  featuresSection,
  getResolvedImageUrl,
  fbGradient,
}: FacebookFeaturesProps) {
  const router = useRouter();

  const features =
    Array.isArray(featuresSection?.features) &&
    featuresSection.features.length > 0
      ? featuresSection.features
      : [];

  const getFeatureIcon = (idx: number) => {
    switch (idx) {
      case 0:
        return <Globe className="w-5 h-5 text-[#1877F2]" />;
      case 1:
        return <Layers className="w-5 h-5 text-[#1877F2]" />;
      case 2:
        return <BarChart3 className="w-5 h-5 text-[#1877F2]" />;
      default:
        return <Zap className="w-5 h-5 text-[#1877F2]" />;
    }
  };

  const getFeatureBullets = (idx: number) => {
    switch (idx) {
      case 0:
        return [
          "Connect multiple Facebook Business Pages in a single click via Meta OAuth",
          "Dedicated automated message sequences and reply rules per page",
          "Official Meta Graph API connection with enterprise security",
        ];
      case 1:
        return [
          "Instant webhook synchronization when prospects submit Facebook Instant Forms",
          "Automatic lead tagging, categorization, and contact list creation",
          "Immediate automated Messenger follow-up to convert leads while they are hot",
        ];
      case 2:
        return [
          "Comprehensive metrics on ad impressions, form submissions, and reply rates",
          "End-to-end pipeline visibility from ad click to completed conversation",
          "Exportable analytics reports and automated performance tracking",
        ];
      default:
        return [
          "Reliable Meta Graph API connection",
          "Automated responses and contact organization",
          "Actionable performance reporting",
        ];
    }
  };

  return (
    <section
      id="features-showcase"
      className="py-16 sm:py-24 bg-gradient-to-b from-slate-50 via-white to-slate-50/80 border-t border-slate-200/70 select-none overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
        
        {/* ──── Section Header ──── */}
        <ScrollReveal variant="fade-up" duration={800}>
          <div className="text-center max-w-4xl mx-auto mb-12 sm:mb-16">
            <div
              className="inline-flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider px-4 py-1.5 rounded-full mb-4 shadow-md shadow-blue-500/20"
              style={{
                background:
                  "linear-gradient(135deg, #1877F2 0%, #0D65D9 50%, #0A57C2 100%)",
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{featuresSection?.badge || "Core Capabilities"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-black text-slate-950 tracking-tight leading-tight">
              {featuresSection?.title || "Grow Your Facebook Page Automatically"}
            </h2>
            <p className="mt-4 text-base sm:text-lg font-normal text-slate-600 leading-relaxed max-w-2xl mx-auto">
              {featuresSection?.subtitle ||
                "Everything you need to link your pages, capture leads from your ads, and analyze results in one unified platform."}
            </p>
          </div>
        </ScrollReveal>

        {/* ──── 2 in a Row Feature Cards Grid ──── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-7xl mx-auto">
          {features.map((feat: any, idx: number) => {
            const isLastOdd = idx === features.length - 1 && features.length % 2 !== 0;
            const bullets = getFeatureBullets(idx);
            
            return (
              <ScrollReveal
                key={idx}
                variant="fade-up"
                duration={750}
                delay={idx * 100}
                className={isLastOdd ? "md:col-span-2" : "col-span-1"}
              >
                <div
                  className={`h-full bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:border-blue-300 transition-all duration-300 flex flex-col justify-between group relative overflow-hidden ${
                    isLastOdd ? "lg:grid lg:grid-cols-12 lg:gap-8 lg:items-center" : ""
                  }`}
                >
                  
                  {/* Left / Top content */}
                  <div className={isLastOdd ? "lg:col-span-6 flex flex-col justify-between h-full" : "flex flex-col justify-between"}>
                    <div>
                      {/* Badge & Number */}
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#1877F2] bg-blue-50 px-3.5 py-1 rounded-full border border-blue-200/60">
                          {feat.badge || `0${idx + 1}`}
                        </span>
                        <span className="text-xs font-black text-slate-300 group-hover:text-[#1877F2] transition-colors">
                          0{idx + 1}
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="text-2xl sm:text-3xl font-black text-slate-950 leading-tight mb-3 group-hover:text-[#1877F2] transition-colors">
                        {feat.title}
                      </h3>

                      {/* Description */}
                      <p className="text-sm sm:text-base font-normal text-slate-600 leading-relaxed mb-5">
                        {feat.description}
                      </p>

                      {/* Benefit Bullets */}
                      <div className="space-y-2.5 mb-6">
                        {bullets.map((bullet: string, bIdx: number) => (
                          <div key={bIdx} className="flex items-start gap-2.5">
                            <div className="w-5 h-5 rounded-full bg-blue-50 text-[#1877F2] flex items-center justify-center shrink-0 mt-0.5 border border-blue-200/60">
                              <Check size={11} strokeWidth={3} />
                            </div>
                            <span className="text-xs sm:text-sm font-semibold text-slate-700 leading-snug">
                              {bullet}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <Button
                        onClick={() => router.push(ROUTES.SignUp)}
                        className="rounded-xl text-white font-bold text-xs sm:text-sm px-5 h-10 shadow-md shadow-blue-500/20 transition-all hover:scale-[1.02] border-none flex items-center gap-2 cursor-pointer"
                        style={{
                          background:
                            "linear-gradient(135deg, #1877F2 0%, #0D65D9 50%, #0A57C2 100%)",
                        }}
                      >
                        <span>Connect Facebook</span>
                        <ArrowRight size={14} />
                      </Button>
                      <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Official API</span>
                      </span>
                    </div>
                  </div>

                  {/* Right / Bottom Image Showcase */}
                  <div className={`mt-6 ${isLastOdd ? "lg:mt-0 lg:col-span-6 h-full flex items-center justify-center" : "w-full"}`}>
                    <div
                      className="relative w-full rounded-2xl p-3 sm:p-4 overflow-hidden shadow-lg border border-blue-400/30 ring-1 ring-white/20 flex items-center justify-center group/img"
                      style={{
                        background:
                          "linear-gradient(135deg, #091e42 0%, #172b4d 35%, #0052cc 70%, #0747a6 100%)",
                      }}
                    >
                      {/* Background Coordinate Grid Overlay */}
                      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff12_1px,transparent_1px),linear-gradient(to_bottom,#ffffff12_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />

                      {/* Ambient Glows */}
                      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-400/20 rounded-full blur-xl pointer-events-none" />
                      <div className="absolute bottom-0 left-0 w-32 h-32 bg-sky-400/20 rounded-full blur-xl pointer-events-none" />

                      <div className="relative z-10 w-full rounded-xl overflow-hidden bg-white/95 backdrop-blur-sm p-1 flex items-center justify-center">
                        {feat.image ? (
                          <Image
                            src={getResolvedImageUrl(feat.image, feat.fallback)}
                            alt={feat.title}
                            width={800}
                            height={500}
                            unoptimized
                            className="w-full h-auto max-h-[220px] sm:max-h-[260px] object-contain rounded-lg transition-transform duration-500 group-hover/img:scale-[1.02]"
                          />
                        ) : (
                          /* Fallback Mock Visual if image is empty */
                          <div className="w-full py-6 flex flex-col items-center justify-center text-center">
                            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#1877F2] flex items-center justify-center mb-2 shadow-xs">
                              {getFeatureIcon(idx)}
                            </div>
                            <span className="text-xs font-bold text-slate-700">{feat.title}</span>
                            <span className="text-[11px] text-slate-400 mt-0.5">Meta Graph API Integrated</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                </div>
              </ScrollReveal>
            );
          })}
        </div>

      </div>
    </section>
  );
}

