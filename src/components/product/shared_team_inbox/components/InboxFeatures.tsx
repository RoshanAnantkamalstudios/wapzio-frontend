"use client";

import { InboxFeaturesProps } from "@/src/types/product";
import * as LucideIcons from "lucide-react";
import ScrollReveal from "@/src/components/landing/ScrollReveal";
import { Sparkles, ArrowRight } from "lucide-react";

const getIconComponent = (iconName?: string) => {
  if (!iconName) return (LucideIcons as any).Sparkles;
  return (LucideIcons as any)[iconName] || (LucideIcons as any).Sparkles;
};

const FEATURE_ICON_STYLES = [
  "bg-emerald-50 text-emerald-600 border-emerald-200/80",
  "bg-teal-50 text-teal-600 border-teal-200/80",
  "bg-sky-50 text-sky-600 border-sky-200/80",
  "bg-blue-50 text-blue-600 border-blue-200/80",
  "bg-indigo-50 text-indigo-600 border-indigo-200/80",
  "bg-purple-50 text-purple-600 border-purple-200/80",
];

export default function InboxFeatures({
  features,
}: InboxFeaturesProps) {
  const featureCards = Array.isArray(features.cards) ? features.cards : [];

  if (featureCards.length === 0) return null;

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
              <span>{features.badge || "Core Capabilities"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-slate-950 tracking-tight leading-tight">
              {features.title || "Everything You Need to Automate Customer Success"}
            </h2>
            <p className="mt-3.5 text-base sm:text-lg font-normal text-slate-600 leading-relaxed max-w-2xl mx-auto">
              Empower your support and sales team with intelligent multi-agent routing, integrated AI assistance, and total customer privacy.
            </p>
          </div>
        </ScrollReveal>

        {/* 6 Feature Cards Grid (3 Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {featureCards.map((card: any, idx: number) => {
            const IconComp = getIconComponent(card.icon);
            const iconStyle = FEATURE_ICON_STYLES[idx % FEATURE_ICON_STYLES.length];

            return (
              <ScrollReveal
                key={idx}
                variant="fade-up"
                duration={750}
                delay={idx * 70}
              >
                <div className="h-full bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-7 shadow-lg shadow-slate-100/60 hover:shadow-2xl hover:border-emerald-300 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group">
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border shadow-xs transition-transform group-hover:scale-105 duration-300 ${iconStyle}`}
                      >
                        <IconComp size={22} />
                      </div>
                      <span className="text-xs font-black text-slate-300 group-hover:text-emerald-600 transition-colors">
                        0{idx + 1}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-black text-slate-950 leading-tight mb-2.5 group-hover:text-emerald-600 transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-sm font-normal text-slate-600 leading-relaxed">
                      {card.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span>Feature details</span>
                    <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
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

