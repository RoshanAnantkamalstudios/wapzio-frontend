"use client";

import { FormsWorkflowProps } from "@/src/types/product";
import { getResolvedImageUrl } from "@/src/utils/image";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ChevronRight, Layers, Sparkles, Zap } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import ScrollReveal from "@/src/components/landing/ScrollReveal";

export default function FormsWorkflow({
  workflow,
}: FormsWorkflowProps) {
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const stepsList = Array.isArray(workflow.steps) ? workflow.steps : [];

  // Auto loop the slider steps
  useEffect(() => {
    if (stepsList.length <= 1) return;
    const interval = setInterval(() => {
      setActiveStepIdx((prev) => (prev + 1) % stepsList.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [stepsList.length]);

  if (stepsList.length === 0) return null;

  const activeStep = stepsList[activeStepIdx] || stepsList[0];

  return (
    <section
      id="forms-workflow"
      className="py-16 sm:py-24 bg-gradient-to-b from-slate-50/70 via-white to-slate-50/80 border-t border-slate-100 select-none overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 text-left">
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
              <span>{workflow.badge || "Workflow Pipeline"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-slate-950 tracking-tight leading-tight">
              {workflow.title || "From Design to Delivery in Three Steps"}
            </h2>
            {workflow.description && (
              <p className="mt-3.5 text-base sm:text-lg font-normal text-slate-600 leading-relaxed max-w-2xl mx-auto">
                {workflow.description}
              </p>
            )}
          </div>
        </ScrollReveal>

        {/* Interactive Step Selector + Visual Preview Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center max-w-7xl mx-auto">
          {/* Left Column: Interactive Step Cards (6 cols) */}
          <div className="lg:col-span-6 space-y-4">
            {stepsList.map((step, idx) => {
              const isActive = idx === activeStepIdx;
              const stepNum = String(idx + 1).padStart(2, "0");

              return (
                <div
                  key={idx}
                  onClick={() => setActiveStepIdx(idx)}
                  className={`p-6 sm:p-7 rounded-3xl border transition-all duration-300 cursor-pointer text-left relative overflow-hidden ${
                    isActive
                      ? "bg-white border-emerald-400 shadow-xl shadow-emerald-950/5 scale-[1.01]"
                      : "bg-slate-50/70 border-slate-200/80 hover:bg-white hover:border-slate-300 shadow-2xs"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm font-mono shrink-0 transition-all ${
                        isActive
                          ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                          : "bg-slate-200 text-slate-500"
                      }`}
                    >
                      {stepNum}
                    </span>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3
                          className={`text-lg sm:text-xl font-black transition-colors ${
                            isActive ? "text-emerald-800" : "text-slate-900"
                          }`}
                        >
                          {step?.title}
                        </h3>
                        {isActive && (
                          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100 hidden sm:inline-block">
                            Active Step
                          </span>
                        )}
                      </div>

                      <p className="text-sm font-normal text-slate-600 mt-2 leading-relaxed">
                        {step?.description}
                      </p>

                      {idx === 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {["Text Input", "Dropdown", "Radio Buttons", "Date Picker"].map((t, tIdx) => (
                            <span
                              key={tIdx}
                              className="text-[11px] font-semibold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-lg border border-slate-200/70"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Visual Showcase Frame (6 cols) with Rich Dark Emerald Card */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="relative w-full max-w-[540px] rounded-3xl p-5 sm:p-6 lg:p-7 bg-gradient-to-br from-[#059669] via-[#047857] to-[#022c22] border border-emerald-500/30 shadow-2xl shadow-emerald-950/25 overflow-hidden group">
              {/* Coordinate Grid Texture */}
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
                  <span>Meta Flows Active Preview</span>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-200">
                  Step 0{activeStepIdx + 1}/03
                </span>
              </div>

              {/* Inner White Mockup Display */}
              <div className="relative z-10 w-full aspect-[4/3] rounded-2xl overflow-hidden bg-white shadow-2xl border border-white/20 p-2 sm:p-3 flex items-center justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStepIdx}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.25 }}
                    className="relative w-full h-full"
                  >
                    <Image
                      src={getResolvedImageUrl(activeStep?.image)}
                      alt={activeStep?.title || "Workflow step preview"}
                      fill
                      unoptimized
                      className="object-contain p-2 rounded-xl"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Bottom Status Bar */}
              <div className="relative z-10 mt-3 flex items-center justify-between text-white/80 text-[11px] font-semibold px-1">
                <span className="flex items-center gap-1 text-emerald-200">
                  <Zap size={13} className="text-emerald-300" />
                  Instant Form Automation
                </span>
                <span className="text-white/60 font-mono text-[10px]">
                  Real-Time Sync
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
