"use client";

import { StepTimelineProps } from "@/src/types/channel";
import ScrollReveal from "@/src/components/landing/ScrollReveal";
import {
  Sparkles,
  ArrowRight,
  Smartphone,
  Users,
  SlidersHorizontal,
  Zap,
  CheckCircle2,
  Clock,
  QrCode,
  UploadCloud,
  Bot,
  Send,
} from "lucide-react";
import React from "react";

export default function StepTimeline({
  stepsSection,
  primaryColor = "#059669",
}: StepTimelineProps) {
  if (!stepsSection?.steps || stepsSection.steps.length === 0) return null;

  const getStepIcon = (index: number) => {
    switch (index) {
      case 0:
        return <QrCode className="w-5 h-5 text-white" />;
      case 1:
        return <UploadCloud className="w-5 h-5 text-white" />;
      case 2:
        return <SlidersHorizontal className="w-5 h-5 text-white" />;
      case 3:
        return <Zap className="w-5 h-5 text-white" />;
      default:
        return <CheckCircle2 className="w-5 h-5 text-white" />;
    }
  };

  const getStepHighlight = (index: number) => {
    switch (index) {
      case 0:
        return "30-Second QR Scan";
      case 1:
        return "Shopify & CRM Sync";
      case 2:
        return "Visual Drag & Drop";
      case 3:
        return "24/7 Automated Replies";
      default:
        return "Instant Setup";
    }
  };

  return (
    <section className="py-14 sm:py-18 bg-white border-y border-slate-100 relative select-none">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 relative z-10">
        
        {/* ──── Section Header ──── */}
        <ScrollReveal variant="fade-up" duration={750}>
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            {stepsSection.badge && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-950 text-xs font-bold uppercase tracking-wider mb-3.5 shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>{stepsSection.badge}</span>
              </div>
            )}
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-950 tracking-tight uppercase leading-tight mb-3">
              {stepsSection.title}
            </h2>
            {stepsSection.subtitle && (
              <p className="text-sm sm:text-base font-normal text-slate-500 leading-relaxed max-w-xl mx-auto">
                {stepsSection.subtitle}
              </p>
            )}
          </div>
        </ScrollReveal>

        {/* ──── 4 Steps Grid (Clean, Balanced & Compact) ──── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 w-full mx-auto items-stretch">
          {stepsSection.steps.map((step: any, idx: number) => {
            const stepNumber = idx < 9 ? `0${idx + 1}` : `${idx + 1}`;

            return (
              <ScrollReveal
                key={idx}
                variant="card"
                delay={idx * 80}
                duration={700}
                className="h-full flex"
              >
                <div className="group relative w-full flex flex-col justify-between bg-white rounded-2xl sm:rounded-[22px] p-5 sm:p-6 border border-slate-200/90 shadow-2xs hover:shadow-lg hover:border-emerald-400/80 hover:-translate-y-1 transition-all duration-250">
                  
                  {/* Top Meta: Icon + Step Pill */}
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                      {idx === 0 && <QrCode className="w-5 h-5" />}
                      {idx === 1 && <UploadCloud className="w-5 h-5" />}
                      {idx === 2 && <SlidersHorizontal className="w-5 h-5" />}
                      {idx === 3 && <Zap className="w-5 h-5" />}
                    </div>

                    <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200/80 font-mono font-bold text-[11px] text-slate-600 tracking-wider">
                      STEP {stepNumber}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div className="flex-1 flex flex-col justify-start mb-4">
                    <h3 className="text-base sm:text-[17px] font-bold text-slate-900 mb-1.5 leading-snug group-hover:text-emerald-950 transition-colors">
                      {step.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] font-normal text-slate-500 leading-relaxed">
                      {step.description}
                    </p>
                  </div>

                  {/* Bottom Indicator */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-500 group-hover:text-emerald-600 transition-colors">
                    <span>Step {stepNumber}</span>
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

