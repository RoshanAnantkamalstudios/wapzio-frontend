"use client";

import React from "react";
import * as LucideIcons from "lucide-react";
import { Sparkles } from "lucide-react";
import { FacebookToolsProps } from "@/src/types/channel";
import ScrollReveal from "@/src/components/landing/ScrollReveal";

export default function FacebookTools({
  toolsSection,
  fbGradient,
  fbGradientLight,
}: FacebookToolsProps) {
  if (!toolsSection.tools || toolsSection.tools.length === 0) return null;

  const getToolIcon = (iconName: string) => {
    const IconComponent = (LucideIcons as any)[iconName];
    if (IconComponent) {
      return <IconComponent className="w-5 h-5 text-[#1877F2]" />;
    }
    return <Sparkles className="w-5 h-5 text-[#1877F2]" />;
  };

  return (
    <section className="py-16 sm:py-24 bg-slate-50/70 border-t border-slate-100 select-none">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
        
        <ScrollReveal variant="fade-up" duration={800}>
          <div className="text-center max-w-4xl mx-auto mb-14 sm:mb-18">
            {toolsSection.badge && (
              <span
                className="text-xs font-bold text-white uppercase tracking-wider px-4 py-1.5 rounded-full inline-block mb-4 shadow-md shadow-blue-500/20"
                style={{
                  background:
                    "linear-gradient(135deg, #1877F2 0%, #0D65D9 50%, #0A57C2 100%)",
                }}
              >
                {toolsSection.badge}
              </span>
            )}
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight leading-tight">
              {toolsSection.title}
            </h2>
            {toolsSection.sub_title && (
              <p className="mt-4 text-base sm:text-lg font-normal text-slate-600 leading-relaxed max-w-2xl mx-auto">
                {toolsSection.sub_title}
              </p>
            )}
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {toolsSection.tools.map((tool: any, idx: number) => (
            <ScrollReveal
              key={idx}
              variant="fade-up"
              duration={750}
              delay={idx * 100}
            >
              <div className="h-full bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/80 shadow-md shadow-slate-100/60 hover:shadow-xl hover:border-blue-300 hover:-translate-y-1 transition-all duration-300 flex gap-4 items-start text-left group">
                <div className="shrink-0 w-11 h-11 rounded-xl bg-blue-50 border border-blue-200/60 flex items-center justify-center shadow-xs group-hover:bg-blue-100/70 transition-colors">
                  {getToolIcon(tool.icon)}
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900 mb-1.5 leading-tight group-hover:text-[#1877F2] transition-colors">
                    {tool.title}
                  </h3>
                  <p className="text-sm font-medium text-slate-600 leading-relaxed">
                    {tool.description}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>

      </div>
    </section>
  );
}
