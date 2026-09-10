"use client";

import { AutomationUseCasesProps } from "@/src/types/product";
import { getResolvedImageUrl } from "@/src/utils/image";
import Image from "next/image";
import React, { useState } from "react";
import ScrollReveal from "@/src/components/landing/ScrollReveal";
import { Sparkles, ArrowRight } from "lucide-react";

export default function AutomationUseCases({
  useCases,
}: AutomationUseCasesProps) {
  const [selectedTabIdx, setSelectedTabIdx] = useState<number>(0);
  const useCaseTabs = Array.isArray(useCases.tabs) ? useCases.tabs : [];

  const activeTab = useCaseTabs[selectedTabIdx] || useCaseTabs[0];
  const activeSteps = activeTab?.steps || [];

  return (
    <section className="py-16 sm:py-24 bg-white border-t border-slate-100 select-none overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
        
        {/* Section Header */}
        <ScrollReveal variant="fade-up" duration={800}>
          <div className="text-center max-w-4xl mx-auto mb-10 sm:mb-14">
            <div
              className="inline-flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider px-4 py-1.5 rounded-full mb-4 shadow-md shadow-emerald-500/20"
              style={{
                background:
                  "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{useCases.badge || "Use Cases"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-slate-950 tracking-tight leading-tight">
              {useCases.title || "Proven Chatbot Flow Recipes"}
            </h2>
            {useCases.description && (
              <p className="mt-3.5 text-base sm:text-lg font-normal text-slate-600 leading-relaxed max-w-2xl mx-auto">
                {useCases.description}
              </p>
            )}
          </div>
        </ScrollReveal>

        {/* Unified Segmented Tab Track */}
        <div className="bg-slate-100/90 p-2 rounded-2xl border border-slate-200/80 grid grid-cols-1 md:grid-cols-3 gap-2 max-w-4xl mx-auto mb-10 sm:mb-12 shadow-2xs">
          {useCaseTabs.map((tab, idx) => {
            const isSelected = selectedTabIdx === idx;
            const subtitle = tab.sub_title ? tab.sub_title.replace(/^\d+\.\s*/, "") : `Recipe 0${idx + 1}`;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedTabIdx(idx)}
                className={`px-4.5 py-3.5 rounded-xl flex items-center gap-3 text-left transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? "bg-white text-slate-950 shadow-md border border-slate-200/70 scale-[1.01]"
                    : "text-slate-600 hover:text-slate-950 hover:bg-white/60 border border-transparent"
                }`}
              >
                <span
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black shrink-0 transition-colors ${
                    isSelected
                      ? "bg-emerald-50 text-emerald-600 border border-emerald-200 shadow-2xs"
                      : "bg-slate-200/70 text-slate-500"
                  }`}
                >
                  0{idx + 1}
                </span>
                <div className="flex flex-col min-w-0">
                  <span
                    className={`text-[11px] font-black uppercase tracking-wider truncate ${
                      isSelected ? "text-emerald-600" : "text-slate-400"
                    }`}
                  >
                    {subtitle}
                  </span>
                  <span className={`text-sm font-bold truncate leading-tight mt-0.5 ${isSelected ? "text-slate-950" : "text-slate-700"}`}>
                    {tab.title}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Content Panel */}
        <ScrollReveal variant="scale-up" duration={800} delay={150}>
          <div className="bg-slate-50/70 border border-slate-200/90 rounded-3xl p-6 sm:p-8 lg:p-10 max-w-7xl mx-auto shadow-lg shadow-slate-100/50">
            <div
              className={`grid grid-cols-1 ${activeTab?.side_image ? "lg:grid-cols-12" : ""} gap-10 items-center`}
            >
              {/* Steps (Left) */}
              <div className={`${activeTab?.side_image ? "lg:col-span-6" : ""} flex flex-col gap-4 text-left`}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xl font-black text-slate-950 tracking-tight">
                    Visual Logic Sequence:
                  </h3>
                  <span className="text-xs font-bold text-slate-400">
                    {activeSteps.length} Blocks Connected
                  </span>
                </div>

                <div className="space-y-3.5">
                  {activeSteps.map((step, sIdx) => (
                    <React.Fragment key={sIdx}>
                      <div className="flex items-start gap-4 p-4 bg-white border border-slate-200/80 rounded-2xl shadow-xs hover:border-emerald-200 hover:shadow-md transition-all group">
                        <div
                          className="w-8 h-8 rounded-xl text-white flex items-center justify-center shrink-0 font-bold text-xs shadow-xs"
                          style={{
                            background:
                              "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
                          }}
                        >
                          {sIdx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-slate-900 leading-snug group-hover:text-emerald-600 transition-colors">
                            {step.title}
                          </p>
                          <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                            {step.description}
                          </p>
                        </div>
                      </div>
                      {sIdx < activeSteps.length - 1 && (
                        <div className="h-3 border-l-2 border-dashed border-emerald-300 ml-7 -my-1" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* Side Image (Right) */}
              {activeTab?.side_image && (
                <div className="lg:col-span-6 flex items-center justify-center">
                  <div className="relative w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl shadow-emerald-950/10 border border-slate-200/90 bg-white p-2.5 group">
                    <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-slate-50 flex items-center justify-center">
                      <Image
                        src={getResolvedImageUrl(activeTab.side_image)}
                        alt={activeTab.title}
                        fill
                        unoptimized
                        className="object-contain rounded-xl group-hover:scale-[1.015] transition-transform duration-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </ScrollReveal>

      </div>
    </section>
  );
}
