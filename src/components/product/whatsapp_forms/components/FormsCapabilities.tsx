"use client";

import { FormsCapabilitiesProps } from "@/src/types/product";
import * as LucideIcons from "lucide-react";
import { CheckCircle2, Sparkles } from "lucide-react";
import ScrollReveal from "@/src/components/landing/ScrollReveal";

const getIconComponent = (iconName?: string) => {
  if (!iconName) return LucideIcons.Sparkles;
  return (LucideIcons as any)[iconName] || LucideIcons.Sparkles;
};

export default function FormsCapabilities({
  capabilities,
}: FormsCapabilitiesProps) {
  const items = Array.isArray(capabilities.items) ? capabilities.items : [];

  return (
    <section className="py-16 sm:py-24 bg-white border-t border-slate-100 select-none overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 text-left">
        {/* Section Header */}
        <ScrollReveal variant="fade-up" duration={800}>
          <div className="text-center max-w-4xl mx-auto mb-14 sm:mb-18">
            <div
              className="inline-flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider px-4 py-1.5 rounded-full mb-4 shadow-md shadow-emerald-500/20"
              style={{
                background:
                  "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{capabilities.badge || "Core Capabilities"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-slate-950 tracking-tight leading-tight">
              {capabilities.title || "Everything You Need to Build Powerful Forms"}
            </h2>
          </div>
        </ScrollReveal>

        {/* 4-Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-6xl mx-auto">
          {items.map((item, i) => {
            const IconComponent = getIconComponent(item.icon);

            return (
              <ScrollReveal
                key={i}
                variant="fade-up"
                duration={700}
                delay={i * 80}
              >
                <div className="group bg-slate-50/70 hover:bg-white rounded-3xl border border-slate-200/90 hover:border-emerald-300 p-6 sm:p-8 shadow-xl shadow-slate-100/60 hover:shadow-2xl hover:shadow-emerald-950/10 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 group-hover:bg-emerald-100 transition-all">
                        <IconComponent className="w-6 h-6 text-emerald-700" />
                      </div>
                      <span className="text-xs font-mono font-bold text-slate-400">
                        0{i + 1}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-black text-slate-950 group-hover:text-emerald-700 transition-colors mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm sm:text-base font-normal text-slate-600 leading-relaxed">
                      {item.description || item.desc}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-200/70 flex items-center gap-2 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 size={14} className="text-emerald-600" />
                    <span>Native WhatsApp Meta Flow</span>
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
