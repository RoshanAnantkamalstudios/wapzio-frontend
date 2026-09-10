"use client";

import { BookingCapabilitiesProps } from "@/src/types/product";
import { Clock, Globe, Link, Settings, Sparkles, Workflow } from "lucide-react";
import ScrollReveal from "@/src/components/landing/ScrollReveal";

export default function BookingCapabilities({
  architecture,
}: BookingCapabilitiesProps) {
  const steps = Array.isArray(architecture.steps) ? architecture.steps : [];

  const getArchIcon = (index: number) => {
    switch (index % 4) {
      case 0:
        return <Workflow className="w-5 h-5 text-emerald-600" />;
      case 1:
        return <Link className="w-5 h-5 text-emerald-600" />;
      case 2:
        return <Clock className="w-5 h-5 text-emerald-600" />;
      case 3:
        return <Globe className="w-5 h-5 text-emerald-600" />;
      default:
        return <Settings className="w-5 h-5 text-emerald-600" />;
    }
  };

  return (
    <section className="py-16 sm:py-24 bg-gradient-to-b from-slate-50/70 via-white to-slate-50/80 border-t border-slate-100 select-none overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 text-left">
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
              <span>{architecture.description || "Engine Features"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-slate-950 tracking-tight leading-tight">
              {architecture.title || "Robust Appointment Scheduling Architecture"}
            </h2>
          </div>
        </ScrollReveal>

        {/* 4 Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 max-w-7xl mx-auto">
          {steps.map((step, idx) => (
            <ScrollReveal
              key={idx}
              variant="fade-up"
              duration={700}
              delay={idx * 80}
            >
              <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-100/60 hover:shadow-2xl hover:shadow-emerald-950/10 hover:border-emerald-300 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between h-full group">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                      {getArchIcon(idx)}
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-400">
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 group-hover:text-emerald-700 transition-colors">
                    {step.title}
                  </h3>
                  <p className="text-sm font-normal text-slate-600 mt-2.5 leading-relaxed">
                    {step.description}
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
