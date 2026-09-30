"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Sparkles } from "lucide-react";
import ScrollReveal from "@/src/components/landing/ScrollReveal";
import { ChannelFAQsProps } from "@/src/types/channel";

export default function ChannelFAQs({
  faqs,
  primaryColor = "#059669",
  badgeGradient,
}: ChannelFAQsProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const items = Array.isArray(faqs?.items) ? faqs.items : [];

  if (items.length === 0) return null;

  const defaultBadgeGradient =
    badgeGradient ||
    `linear-gradient(135deg, ${primaryColor} 0%, color-mix(in srgb, ${primaryColor} 80%, white) 50%, color-mix(in srgb, ${primaryColor} 80%, black) 100%)`;

  return (
    <section className="py-14 sm:py-20 bg-gradient-to-b from-slate-50/50 via-white to-slate-50/80 border-t border-slate-100 select-none overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
        {/* Section Header */}
        <ScrollReveal variant="fade-up" duration={800}>
          <div className="text-center max-w-4xl mx-auto mb-10 sm:mb-14">
            <div
              className="inline-flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider px-4 py-1.5 rounded-full mb-4 shadow-md"
              style={{
                background: defaultBadgeGradient,
                boxShadow: `0 4px 14px 0 ${primaryColor}33`,
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{faqs.badge || "FAQs"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-slate-950 tracking-tight leading-tight">
              {faqs.title || "Frequently Asked Questions"}
            </h2>
            {faqs.subtitle && (
              <p className="mt-3.5 text-sm sm:text-base font-normal text-slate-600 max-w-2xl mx-auto leading-relaxed">
                {faqs.subtitle}
              </p>
            )}
          </div>
        </ScrollReveal>

        {/* FAQs Accordion List */}
        <div className="max-w-4xl mx-auto space-y-3.5 text-left">
          {items.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            const questionText = item.question || item.q || "";
            const answerText = item.answer || item.a || "";

            return (
              <ScrollReveal
                key={idx}
                variant="fade-up"
                duration={700}
                delay={idx * 50}
              >
                <div
                  className={`rounded-2xl border transition-all duration-300 overflow-hidden bg-white ${
                    isOpen
                      ? "shadow-lg ring-1"
                      : "border-slate-200/80 hover:border-slate-300 shadow-2xs"
                  }`}
                  style={{
                    borderColor: isOpen ? `${primaryColor}4D` : undefined,
                    boxShadow: isOpen ? `0 10px 25px -5px ${primaryColor}14` : undefined,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full flex justify-between items-center px-6 py-5 text-left bg-transparent border-none cursor-pointer outline-none group gap-4"
                  >
                    <span
                      className="text-base sm:text-lg font-bold transition-colors leading-snug"
                      style={{
                        color: isOpen ? primaryColor : undefined,
                      }}
                    >
                      {questionText}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                        isOpen ? "rotate-180" : "bg-slate-100 text-slate-500 group-hover:bg-slate-200"
                      }`}
                      style={{
                        backgroundColor: isOpen ? `${primaryColor}14` : undefined,
                        color: isOpen ? primaryColor : undefined,
                      }}
                    >
                      <ChevronDown size={18} strokeWidth={2.5} />
                    </div>
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                      >
                        <div className="px-6 pb-6 pt-1 text-sm sm:text-base font-normal text-slate-600 leading-relaxed border-t border-slate-100/80">
                          {answerText}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
