"use client";

import { defaultTelegramSteps } from "@/src/data/ChannelConnectionInfo";
import { TelegramStepsProps } from "@/src/types/channel";
import ScrollReveal from "@/src/components/landing/ScrollReveal";
import { Cpu, FileText, Layers, Zap } from "lucide-react";

export default function TelegramSteps({
  stepsSection,
  tgGradient,
}: TelegramStepsProps) {
  const steps =
    Array.isArray(stepsSection.steps) && stepsSection.steps.length > 0
      ? stepsSection.steps
      : defaultTelegramSteps;

  const getStepIcon = (idx: number) => {
    switch (idx) {
      case 0:
        return <Cpu size={22} className="text-[#0088cc]" />;
      case 1:
        return <Layers size={22} className="text-[#0088cc]" />;
      case 2:
        return <FileText size={22} className="text-[#0088cc]" />;
      default:
        return <Zap size={22} className="text-[#0088cc]" />;
    }
  };

  return (
    <section className="py-16 sm:py-24 bg-slate-50/60 border-t border-slate-100">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
        <ScrollReveal variant="fade-up" duration={800}>
          <div className="text-center max-w-4xl mx-auto mb-14 sm:mb-16">
            <span
              className="text-xs font-bold text-white uppercase tracking-wider px-4 py-1.5 rounded-full inline-block mb-4 shadow-md shadow-sky-500/20"
              style={{
                background:
                  "linear-gradient(135deg, #0088cc 0%, #2AABEE 50%, #229ED9 100%)",
              }}
            >
              {stepsSection.badge || "How It Works"}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight leading-tight">
              {stepsSection.title || "Start in 4 Easy Steps"}
            </h2>
            {stepsSection.subtitle && (
              <p className="mt-4 text-base sm:text-lg font-normal text-slate-600 leading-relaxed max-w-2xl mx-auto">
                {stepsSection.subtitle}
              </p>
            )}
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {steps.map((step: any, idx: number) => {
            return (
              <ScrollReveal
                key={idx}
                variant="fade-up"
                duration={750}
                delay={idx * 120}
              >
                <div className="h-full bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/80 shadow-md shadow-slate-100/60 relative group text-left hover:border-sky-300 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-start">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-base mb-5 text-white shadow-md shadow-sky-500/20"
                    style={{
                      background:
                        "linear-gradient(135deg, #0088cc 0%, #2AABEE 50%, #229ED9 100%)",
                    }}
                  >
                    {idx < 9 ? `0${idx + 1}` : idx + 1}
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm font-medium text-slate-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

