"use client";

import { BookingJourneyProps } from "@/src/types/product";
import { getResolvedImageUrl } from "@/src/utils/image";
import {
  ArrowRight,
  Calendar,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  CreditCard,
  Lock,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Zap,
} from "lucide-react";
import Image from "next/image";
import ScrollReveal from "@/src/components/landing/ScrollReveal";

export default function BookingJourney({
  bookingJourney,
}: BookingJourneyProps) {
  const steps = Array.isArray(bookingJourney.steps) ? bookingJourney.steps : [];

  const getStepIcon = (idx: number) => {
    switch (idx) {
      case 0:
        return <Smartphone className="w-5 h-5 text-emerald-600" />;
      case 1:
        return <ShieldCheck className="w-5 h-5 text-emerald-600" />;
      case 2:
        return <CalendarCheck2 className="w-5 h-5 text-emerald-600" />;
      default:
        return <Calendar className="w-5 h-5 text-emerald-600" />;
    }
  };

  const getStepBadge = (idx: number) => {
    switch (idx) {
      case 0:
        return "Step 01 • In-Chat Discovery";
      case 1:
        return "Step 02 • Deposit & Lock";
      case 2:
        return "Step 03 • Instant Automation";
      default:
        return `Step 0${idx + 1}`;
    }
  };

  const getStepPillLabel = (idx: number) => {
    switch (idx) {
      case 0:
        return "Live Slot Picker";
      case 1:
        return "Instant 1-Tap Deposit";
      case 2:
        return "2-Way Calendar Sync";
      default:
        return "Automated Flow";
    }
  };

  const getStepBullets = (idx: number) => {
    switch (idx) {
      case 0:
        return [
          "Interactive calendar slot selector embedded inside WhatsApp chat",
          "Real-time doctor, stylist, or specialist availability with zero lag",
          "Instant intake questions & custom intake forms during booking",
        ];
      case 1:
        return [
          "One-tap secure deposit collection via WhatsApp Pay, Stripe & UPI",
          "Automated instant payment receipt & confirmed slot locking",
          "Dramatically reduce no-show rates by up to 80% with upfront commitment",
        ];
      case 2:
        return [
          "Instant 2-way write to Google Calendar, Outlook, and Apple iCal",
          "Automatic conflict blocking across all practitioners and staff",
          "Smart automated WhatsApp reminders dispatched 24h & 1h prior",
        ];
      default:
        return [
          "Fully automated in-chat customer scheduling experience",
          "Zero external booking links or app downloads required",
        ];
    }
  };

  return (
    <section
      id="booking-details"
      className="py-16 sm:py-24 bg-gradient-to-b from-slate-50/70 via-white to-slate-50/80 border-t border-slate-100 select-none overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
        {/* Section Header */}
        <ScrollReveal variant="fade-up" duration={800}>
          <div className="text-center max-w-4xl mx-auto mb-14 sm:mb-20">
            <div
              className="inline-flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider px-4 py-1.5 rounded-full mb-4 shadow-md shadow-emerald-500/20"
              style={{
                background:
                  "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{bookingJourney.badge || "Scheduling Engine"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-slate-950 tracking-tight leading-tight">
              {bookingJourney.title || "The In-Chat Booking Journey"}
            </h2>
            {bookingJourney.description && (
              <p className="mt-3.5 text-base sm:text-lg font-normal text-slate-600 leading-relaxed max-w-2xl mx-auto">
                {bookingJourney.description}
              </p>
            )}
          </div>
        </ScrollReveal>

        {/* Alternating In-Depth Journey Showcase Rows */}
        <div className="space-y-12 sm:space-y-16 max-w-7xl mx-auto">
          {steps.map((step, idx) => {
            const isReversed = idx % 2 !== 0;
            const badge = getStepBadge(idx);
            const bullets = getStepBullets(idx);
            const pillLabel = getStepPillLabel(idx);

            return (
              <ScrollReveal
                key={idx}
                variant="fade-up"
                duration={800}
                delay={idx * 100}
              >
                <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 lg:p-12 shadow-xl shadow-slate-100/60 transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-950/5">
                  <div
                    className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center ${
                      isReversed ? "lg:flex-row-reverse" : ""
                    }`}
                  >
                    {/* Text Column (7 cols) */}
                    <div
                      className={`lg:col-span-7 flex flex-col gap-4 text-left ${
                        isReversed ? "lg:order-2" : "lg:order-1"
                      }`}
                    >
                      {/* Step Header */}
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-black text-xs font-mono shadow-2xs">
                          0{idx + 1}
                        </span>
                        <div className="inline-flex items-center gap-2 bg-slate-50 px-3.5 py-1 rounded-full border border-slate-200/80 shadow-2xs">
                          {getStepIcon(idx)}
                          <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                            {badge}
                          </span>
                        </div>
                      </div>

                      {/* Main Title */}
                      <h3 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight leading-snug">
                        {step.title}
                      </h3>

                      {/* Description */}
                      <p className="text-base sm:text-lg font-normal text-slate-600 leading-relaxed">
                        {step.description}
                      </p>

                      {/* Bullet Highlights */}
                      <div className="space-y-3 mt-3 pt-4 border-t border-slate-100">
                        {bullets.map((bullet, bIdx) => (
                          <div
                            key={bIdx}
                            className="flex items-start gap-3 bg-slate-50/70 p-3.5 sm:p-4 rounded-2xl border border-slate-200/70 shadow-2xs"
                          >
                            <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5 border border-emerald-200">
                              <CheckCircle2 size={15} />
                            </div>
                            <span className="text-sm sm:text-base font-semibold text-slate-700 leading-relaxed">
                              {bullet}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Image / Mockup Column with Rich Colored Emerald Card (5 cols) */}
                    <div
                      className={`lg:col-span-5 relative w-full flex items-center justify-center ${
                        isReversed ? "lg:order-1" : "lg:order-2"
                      }`}
                    >
                      <div className="relative w-full rounded-3xl p-4 sm:p-5 lg:p-6 bg-gradient-to-br from-[#059669] via-[#047857] to-[#022c22] border border-emerald-500/30 shadow-2xl shadow-emerald-950/20 overflow-hidden group">
                        {/* Background Grid Texture */}
                        <div
                          className="absolute inset-0 opacity-20 pointer-events-none"
                          style={{
                            backgroundImage:
                              "linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)",
                            backgroundSize: "28px 28px",
                          }}
                        />

                        {/* Ambient Glow Orbs */}
                        <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-400/25 rounded-full blur-2xl pointer-events-none" />
                        <div className="absolute bottom-0 left-0 w-48 h-48 bg-teal-400/20 rounded-full blur-2xl pointer-events-none" />

                        {/* Top Floating Glass Pill */}
                        <div className="relative z-10 flex items-center justify-between gap-2 mb-3">
                          <div className="inline-flex items-center gap-1.5 bg-slate-900/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/15 text-white text-[11px] font-bold shadow-lg">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span>{pillLabel}</span>
                          </div>
                          <span className="text-xs font-mono font-bold text-emerald-200">
                            0{idx + 1}/03
                          </span>
                        </div>

                        {/* Inner White Mockup Display */}
                        <div className="relative z-10 w-full aspect-[4/3] rounded-2xl overflow-hidden bg-white shadow-2xl border border-white/20 p-2 sm:p-3 flex items-center justify-center">
                          <Image
                            src={getResolvedImageUrl(step.image)}
                            alt={step.title || "Booking step preview"}
                            fill
                            unoptimized
                            className="object-contain p-2 group-hover:scale-105 transition-transform duration-500 rounded-xl"
                          />
                        </div>

                        {/* Bottom Status Bar */}
                        <div className="relative z-10 mt-3 flex items-center justify-between text-white/80 text-[11px] font-semibold px-1">
                          <span className="flex items-center gap-1 text-emerald-200">
                            <ShieldCheck size={13} className="text-emerald-300" />
                            In-Chat WhatsApp Booking
                          </span>
                          <span className="text-white/60 font-mono text-[10px]">
                            Live Active
                          </span>
                        </div>
                      </div>
                    </div>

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
