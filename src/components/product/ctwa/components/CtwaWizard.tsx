"use client";

import { CtwaWizardProps } from "@/src/types/product";
import { CheckCircle2, Sparkles, Zap, ArrowRight } from "lucide-react";
import ScrollReveal from "@/src/components/landing/ScrollReveal";

export default function CtwaWizard({
  stepsLaunch,
}: CtwaWizardProps) {
  const steps = Array.isArray(stepsLaunch.steps) ? stepsLaunch.steps : [];

  return (
    <section className="py-8 sm:py-10 bg-white border-t border-slate-100 select-none overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 text-left">
        {/* Section Header */}
        <ScrollReveal variant="fade-up" duration={800}>
          <div className="text-center max-w-4xl mx-auto mb-6 sm:mb-8">
            <div
              className="inline-flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider px-4 py-1.5 rounded-full mb-4 shadow-md shadow-emerald-500/20"
              style={{
                background:
                  "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{stepsLaunch.badge || "Campaign Wizard"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-slate-950 tracking-tight leading-tight">
              {stepsLaunch.title || "Three Simple Steps to Launch"}
            </h2>
            {stepsLaunch.description && (
              <p className="mt-3.5 text-base sm:text-lg font-normal text-slate-600 leading-relaxed max-w-2xl mx-auto">
                {stepsLaunch.description}
              </p>
            )}
          </div>
        </ScrollReveal>

        {/* 3 Step Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {steps.map((step, i) => (
            <ScrollReveal
              key={i}
              variant="fade-up"
              duration={700}
              delay={i * 100}
            >
              <div className="group bg-slate-50/70 hover:bg-white rounded-3xl border border-slate-200/90 hover:border-emerald-300 p-7 sm:p-8 shadow-xl shadow-slate-100/60 hover:shadow-2xl hover:shadow-emerald-950/10 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono font-black text-sm flex items-center justify-center shadow-2xs group-hover:scale-105 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                      0{i + 1}
                    </span>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Step 0{i + 1}
                    </span>
                  </div>

                  <h3 className="text-xl font-black text-slate-950 group-hover:text-emerald-700 transition-colors mb-2.5 leading-tight">
                    {step.title}
                  </h3>
                  <p className="text-sm sm:text-base font-normal text-slate-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>

                <div className="pt-4 mt-5 border-t border-slate-200/70 flex items-center gap-2 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 size={14} className="text-emerald-600" />
                  <span>Automated Meta Ads Wizard</span>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
