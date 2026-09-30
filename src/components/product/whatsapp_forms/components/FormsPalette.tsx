"use client";

import { FormsPaletteProps } from "@/src/types/product";
import * as LucideIcons from "lucide-react";
import { Sparkles } from "lucide-react";
import ScrollReveal from "@/src/components/landing/ScrollReveal";

const getIconComponent = (iconName?: string) => {
  if (!iconName) return LucideIcons.Sparkles;
  return (LucideIcons as any)[iconName] || LucideIcons.Sparkles;
};

export default function FormsPalette({
  componentsSection,
}: FormsPaletteProps) {
  const items = Array.isArray(componentsSection.components)
    ? componentsSection.components
    : [];

  return (
    <section className="py-16 sm:py-24 bg-gradient-to-b from-slate-50/70 via-white to-slate-50/80 border-t border-slate-100 select-none overflow-hidden">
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
              <span>{componentsSection.badge || "Field Palette"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-slate-950 tracking-tight leading-tight">
              {componentsSection.title || "Available Form Components"}
            </h2>
            {componentsSection.description && (
              <p className="mt-3.5 text-base sm:text-lg font-normal text-slate-600 leading-relaxed max-w-2xl mx-auto">
                {componentsSection.description}
              </p>
            )}
          </div>
        </ScrollReveal>

        {/* 4-Column Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {items.map((item, i) => {
            const IconComponent = getIconComponent(item.icon);

            return (
              <ScrollReveal
                key={i}
                variant="fade-up"
                duration={600}
                delay={i * 60}
              >
                <div className="group bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xl shadow-slate-100/60 hover:shadow-2xl hover:shadow-emerald-950/10 hover:border-emerald-300 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between h-full">
                  <div>
                    <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center mb-4 shadow-2xs group-hover:scale-105 group-hover:bg-emerald-100 transition-all">
                      <IconComponent className="w-5 h-5 text-emerald-700" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-700 transition-colors mb-1.5">
                      {item.label}
                    </h3>
                    <p className="text-xs sm:text-sm font-normal text-slate-600 leading-relaxed">
                      {item.desc || item.description}
                    </p>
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
