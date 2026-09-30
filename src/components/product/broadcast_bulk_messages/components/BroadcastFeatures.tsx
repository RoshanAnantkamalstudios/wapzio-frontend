"use client";

import { FEATURE_ICON_STYLES, FEATURE_ICONS } from "@/src/data/product";
import { BroadcastFeaturesProps } from "@/src/types/product";
import ScrollReveal from "@/src/components/landing/ScrollReveal";
import { Sparkles, ArrowRight } from "lucide-react";

export default function BroadcastFeatures({
  campaignSettings,
}: BroadcastFeaturesProps) {
  const features = Array.isArray(campaignSettings.features)
    ? campaignSettings.features
    : [];

  if (features.length === 0) return null;

  return (
    <section className="py-16 sm:py-24 bg-gradient-to-b from-slate-50/50 via-white to-slate-50/70 border-t border-slate-100 select-none">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
        
        {/* Section Header */}
        <ScrollReveal variant="fade-up" duration={800}>
          <div className="text-center max-w-4xl mx-auto mb-12 sm:mb-16">
            <div
              className="inline-flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider px-4 py-1.5 rounded-full mb-4 shadow-md shadow-emerald-500/20"
              style={{
                background:
                  "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{campaignSettings.badge || "Campaign Settings"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-slate-950 tracking-tight leading-tight">
              {campaignSettings.title}
            </h2>
            {campaignSettings.subtitle && (
              <p className="mt-4 text-base sm:text-lg font-normal text-slate-600 leading-relaxed max-w-2xl mx-auto">
                {campaignSettings.subtitle}
              </p>
            )}
          </div>
        </ScrollReveal>

        {/* 4 Feature Pillar Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {features.map((feat: any, idx: number) => (
            <ScrollReveal
              key={idx}
              variant="fade-up"
              duration={750}
              delay={idx * 80}
            >
              <div className="h-full bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-7 shadow-lg shadow-slate-100/60 hover:shadow-2xl hover:border-emerald-300 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border shadow-xs transition-transform group-hover:scale-105 duration-300 ${FEATURE_ICON_STYLES[idx % FEATURE_ICON_STYLES.length]}`}
                    >
                      {FEATURE_ICONS[idx % FEATURE_ICONS.length]}
                    </div>
                    <span className="text-xs font-black text-slate-300 group-hover:text-emerald-600 transition-colors">
                      0{idx + 1}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-black text-slate-950 leading-tight mb-2.5 group-hover:text-emerald-600 transition-colors">
                    {feat.title}
                  </h3>
                  <p className="text-xs sm:text-sm font-normal text-slate-600 leading-relaxed">
                    {feat.description}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>Learn more</span>
                  <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>

      </div>
    </section>
  );
}

