"use client";

import { AutomationFAQsProps } from "@/src/types/product";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Sparkles } from "lucide-react";
import { useState } from "react";
import ScrollReveal from "@/src/components/landing/ScrollReveal";

export default function AutomationFAQs({
  faqs,
}: AutomationFAQsProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const items = Array.isArray(faqs.items) ? faqs.items : [];

  if (items.length === 0) return null;

  return (
    <section className="py-16 sm:py-24 bg-gradient-to-b from-slate-50/50 via-white to-slate-50/80 border-t border-slate-100 select-none">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
        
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
              <span>{faqs.badge || "FAQs"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-slate-950 tracking-tight leading-tight">
              {faqs.title || "Got Questions about Chatbots & Flows?"}
            </h2>
            <p className="mt-3.5 text-sm sm:text-base font-normal text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Find answers to common questions regarding visual builder logic, webhook integrations, and WhatsApp chatbot deployment.
            </p>
          </div>
        </ScrollReveal>

        {/* FAQs Accordion List */}
        <div className="max-w-4xl mx-auto space-y-3.5">
          {items.map((item: any, idx: number) => {
            const isOpen = openFaqIndex === idx;
            return (
              <ScrollReveal
                key={idx}
                variant="fade-up"
                duration={700}
                delay={idx * 60}
              >
                <div
                  className={`rounded-2xl border transition-all duration-300 overflow-hidden bg-white ${
                    isOpen
                      ? "border-emerald-300 shadow-lg shadow-emerald-500/5 ring-1 ring-emerald-500/10"
                      : "border-slate-200/80 hover:border-slate-300 shadow-xs"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenFaqIndex(isOpen ? null : idx)
                    }
                    className="w-full flex justify-between items-center px-6 py-5 text-left bg-transparent border-none cursor-pointer outline-none group gap-4"
                  >
                    <span
                      className={`text-base sm:text-lg font-bold transition-colors leading-snug ${
                        isOpen
                          ? "text-[#059669]"
                          : "text-slate-900 group-hover:text-slate-950"
                      }`}
                    >
                      {item.question}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                        isOpen
                          ? "bg-emerald-50 text-[#059669] rotate-180"
                          : "bg-slate-100 text-slate-500 group-hover:bg-slate-200"
                      }`}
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
                          {item.answer}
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
