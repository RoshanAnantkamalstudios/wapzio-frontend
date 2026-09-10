"use client";

import { BookingUsecasesProps } from "@/src/types/product";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  HeartPulse,
  Scissors,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  TrendingUp,
  UserCheck,
  Video,
  Zap,
} from "lucide-react";
import ScrollReveal from "@/src/components/landing/ScrollReveal";

export default function BookingUsecases({
  usecases,
}: BookingUsecasesProps) {
  const examples = Array.isArray(usecases.examples) ? usecases.examples : [];

  const getIndustryMeta = (idx: number) => {
    switch (idx) {
      case 0:
        return {
          icon: <Stethoscope className="w-5 h-5 text-emerald-600" />,
          category: "Health & Wellness",
          tags: ["Doctor Selection", "Intake Questions", "SMS & Chat Reminders"],
          stat: "75% Faster Patient Intake",
          gradient: "from-emerald-500/10 to-teal-500/5",
        };
      case 1:
        return {
          icon: <Scissors className="w-5 h-5 text-emerald-600" />,
          category: "Beauty & Salons",
          tags: ["Therapist Choice", "Deposit Locking", "Custom Slot Duration"],
          stat: "85% Lower No-Show Rates",
          gradient: "from-teal-500/10 to-emerald-500/5",
        };
      case 2:
        return {
          icon: <Video className="w-5 h-5 text-emerald-600" />,
          category: "SaaS & Sales Demos",
          tags: ["Zoom Integration", "Lead Qualification", "Google Calendar Sync"],
          stat: "3x More Demos Booked",
          gradient: "from-emerald-500/10 to-cyan-500/5",
        };
      case 3:
        return {
          icon: <Briefcase className="w-5 h-5 text-emerald-600" />,
          category: "Consulting & Legal",
          tags: ["Paid Consultations", "Client Diagnostic", "Stripe Retainers"],
          stat: "1-Click WhatsApp Payments",
          gradient: "from-teal-500/10 to-emerald-500/5",
        };
      default:
        return {
          icon: <Calendar className="w-5 h-5 text-emerald-600" />,
          category: "Business Service",
          tags: ["Calendar Sync", "1-Tap Booking", "Instant Confirmations"],
          stat: "100% Automated Flow",
          gradient: "from-emerald-500/10 to-teal-500/5",
        };
    }
  };

  return (
    <section
      id="booking-use-cases"
      className="py-16 sm:py-24 bg-white border-t border-slate-100 select-none overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
        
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
              <span>{usecases.badge || "Industry Solutions"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-slate-950 tracking-tight leading-tight">
              {usecases.title || "Real-Time Scheduling Automation Examples"}
            </h2>
            <p className="mt-3.5 text-base sm:text-lg font-normal text-slate-600 leading-relaxed max-w-2xl mx-auto">
              Tailored appointment booking workflows built for high-growth service businesses and professional practices.
            </p>
          </div>
        </ScrollReveal>

        {/* 4 Cards Modern Grid (2x2 on desktop with rich metadata) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8 max-w-6xl mx-auto text-left">
          {examples.map((ex, idx) => {
            const meta = getIndustryMeta(idx);

            return (
              <ScrollReveal
                key={idx}
                variant="fade-up"
                duration={700}
                delay={idx * 100}
              >
                <div className="group relative bg-slate-50/70 hover:bg-white rounded-3xl border border-slate-200/90 hover:border-emerald-300 p-5 sm:p-7 md:p-8 shadow-xl shadow-slate-100/60 hover:shadow-2xl hover:shadow-emerald-950/10 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between h-full overflow-hidden">
                  {/* Background Ambient Glow */}
                  <div
                    className={`absolute top-0 right-0 w-56 h-56 bg-gradient-to-bl ${meta.gradient} rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform duration-500`}
                  />

                  <div>
                    {/* Header: Icon Box + Category Badge + Step Number */}
                    <div className="flex items-center justify-between mb-4 sm:mb-5 relative z-10 gap-2">
                      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-white border border-slate-200/90 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 group-hover:border-emerald-200 transition-all">
                          {meta.icon}
                        </div>
                        <div className="min-w-0">
                          <span className="text-[11px] sm:text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 sm:px-3 py-1 rounded-full border border-emerald-100/90 uppercase tracking-wider inline-block truncate max-w-full">
                            {meta.category}
                          </span>
                        </div>
                      </div>

                      <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-white border border-slate-200/80 text-slate-400 font-mono font-bold text-[11px] sm:text-xs flex items-center justify-center shadow-2xs shrink-0">
                        0{idx + 1}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-lg sm:text-xl md:text-2xl font-black text-slate-950 group-hover:text-emerald-700 transition-colors tracking-tight leading-snug relative z-10 mb-2 sm:mb-3">
                      {ex.title}
                    </h3>

                    {/* Description */}
                    <p className="text-xs sm:text-sm md:text-base font-normal text-slate-600 leading-relaxed relative z-10 mb-4 sm:mb-6">
                      {ex.description}
                    </p>

                    {/* Tags Pill Row */}
                    <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-5 sm:mb-6 relative z-10">
                      {meta.tags.map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="inline-flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-semibold text-slate-700 bg-white px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl border border-slate-200/80 shadow-2xs group-hover:border-slate-300 transition-colors"
                        >
                          <CheckCircle2 size={12} className="text-emerald-600 shrink-0" />
                          <span>{tag}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Bottom Highlight Stat Strip */}
                  <div className="pt-3 sm:pt-4 border-t border-slate-200/80 flex items-center justify-between relative z-10">
                    <span className="inline-flex items-center gap-1 sm:gap-1.5 text-xs font-bold text-emerald-700">
                      <Zap size={14} className="fill-emerald-600 text-emerald-600 shrink-0" />
                      <span>{meta.stat}</span>
                    </span>

                    <span className="text-[11px] sm:text-xs font-semibold text-slate-400 font-mono">
                      WhatsApp Native
                    </span>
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
