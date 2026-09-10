"use client";

import { ICON_MAP } from "@/src/data/product";
import { BroadcastTemplatesProps } from "@/src/types/product";
import ScrollReveal from "@/src/components/landing/ScrollReveal";
import {
  Check,
  Sparkles,
  Tag,
  ShieldCheck,
  ArrowRight,
  Zap,
  Sliders,
  CheckCircle2,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/src/elements/ui/button";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/src/constants";

export default function BroadcastTemplates({
  templateTypes,
  getResolvedImageUrl,
}: BroadcastTemplatesProps) {
  const router = useRouter();
  const [selectedType, setSelectedType] = useState(0);
  const types = Array.isArray(templateTypes.types) ? templateTypes.types : [];
  const activeType = types[selectedType] || null;

  if (types.length === 0) return null;

  const getTemplateHighlights = (idx: number) => {
    switch (idx) {
      case 0:
        return [
          "Rich media header with promotional image or video",
          "Dynamic variable personalization for names & orders",
          "Direct call-to-action & quick-reply buttons",
        ];
      case 1:
        return [
          "Urgency countdown timer to drive faster checkout",
          "Automated reminder triggers before offer expires",
          "Proven 3.4x higher conversion than static alerts",
        ];
      case 2:
        return [
          "1-tap copyable promo voucher code block",
          "Direct deep link to pre-filled shopping cart",
          "Real-time tracking of voucher redemption rates",
        ];
      case 3:
        return [
          "Interactive multi-item catalog browsing in WhatsApp",
          "Instant in-chat cart creation and checkout link",
          "Automated inventory sync with your store",
        ];
      case 4:
        return [
          "Official WhatsApp voice call consent opt-in format",
          "Instant Accept or Decline quick-reply buttons",
          "100% Meta compliant for outbound customer calls",
        ];
      case 5:
        return [
          "Up to 10 scrollable product cards in a single message",
          "Individual price tags, descriptions, and direct Buy links",
          "Increases multi-product browsing engagement by 4.2x",
        ];
      case 6:
        return [
          "Rich multi-card image and video narrative slider",
          "Individual headlines, captions, and distinct CTA buttons",
          "Ideal for lookbooks, tutorials, and multi-tier promotions",
        ];
      default:
        return [
          "Pre-approved Meta business template format",
          "Dynamic customer tags & personalization",
          "Instant high-throughput cloud delivery",
        ];
    }
  };

  const highlights = getTemplateHighlights(selectedType);

  return (
    <section
      id="template-types"
      className="py-16 sm:py-24 bg-gradient-to-b from-white via-slate-50/60 to-white border-t border-slate-100 select-none overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
        
        {/* Section Header */}
        <ScrollReveal variant="fade-up" duration={800}>
          <div className="text-center max-w-4xl mx-auto mb-10 sm:mb-12">
            <div
              className="inline-flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider px-4 py-1.5 rounded-full mb-4 shadow-md shadow-emerald-500/20"
              style={{
                background:
                  "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{templateTypes.badge || "Template Builder"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-slate-950 tracking-tight leading-tight">
              {templateTypes.title}
            </h2>
            {templateTypes.description && (
              <p className="mt-3.5 text-base sm:text-lg font-normal text-slate-600 leading-relaxed max-w-2xl mx-auto">
                {templateTypes.description}
              </p>
            )}
          </div>
        </ScrollReveal>

        {/* ──── Interactive Modern Tab Navigation (All 7 Visible) ──── */}
        <ScrollReveal variant="fade-up" duration={750} delay={100}>
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 max-w-5xl mx-auto mb-10 sm:mb-12">
            {types.map((type: any, idx: number) => {
              const isSelected = selectedType === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedType(idx)}
                  className={`flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer border ${
                    isSelected
                      ? "text-white border-transparent shadow-md shadow-emerald-600/25 scale-[1.03]"
                      : "text-slate-700 bg-white hover:text-slate-950 hover:bg-slate-50 border-slate-200/90 shadow-xs"
                  }`}
                  style={
                    isSelected
                      ? {
                          background:
                            "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
                        }
                      : {}
                  }
                >
                  <span className="shrink-0">{ICON_MAP[type.icon] || <Tag size={15} />}</span>
                  <span>{type.title}</span>
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* ──── Interactive Showcase Stage ──── */}
        <div className="max-w-6xl mx-auto bg-white rounded-3xl border border-slate-200/90 shadow-2xl shadow-slate-200/50 p-6 sm:p-10 lg:p-12 relative overflow-hidden">
          
          {/* Subtle Ambient Glow */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-teal-400/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
            
            {/* Left Column: Template Information & Capabilities */}
            <div className="lg:col-span-6 flex flex-col justify-between">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedType}
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 15 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* Category Pill */}
                  <div className="inline-flex items-center gap-2 text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full uppercase tracking-wider mb-4">
                    <Zap size={13} className="fill-emerald-600" />
                    <span>Meta Verified Format #{selectedType + 1}</span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-950 leading-tight mb-3">
                    {activeType?.title}
                  </h3>

                  <p className="text-sm sm:text-base font-normal text-slate-600 leading-relaxed mb-6">
                    {activeType?.description}
                  </p>

                  {/* Highlights Bullet List */}
                  <div className="space-y-3 mb-8">
                    {highlights.map((h: string, hIdx: number) => (
                      <div key={hIdx} className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5 border border-emerald-200/80">
                          <Check size={12} strokeWidth={3} />
                        </div>
                        <span className="text-xs sm:text-sm font-semibold text-slate-700 leading-snug">
                          {h}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Dynamic Tags Demonstration */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 mb-8">
                    <span className="text-xs font-bold text-slate-500 block mb-2 uppercase tracking-wider">
                      Supported Dynamic Variables
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <span className="text-xs font-mono font-bold bg-white text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-lg">
                        {"{{first_name}}"}
                      </span>
                      <span className="text-xs font-mono font-bold bg-white text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-lg">
                        {"{{discount_code}}"}
                      </span>
                      <span className="text-xs font-mono font-bold bg-white text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-lg">
                        {"{{expiry_date}}"}
                      </span>
                      <span className="text-xs font-mono font-bold bg-white text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-lg">
                        {"{{order_link}}"}
                      </span>
                    </div>
                  </div>

                  {/* CTA Action */}
                  <div className="flex items-center gap-4">
                    <Button
                      onClick={() => router.push(ROUTES.SignUp)}
                      className="rounded-xl text-white font-bold text-sm px-6 py-3 h-11 shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02] border-none flex items-center gap-2 cursor-pointer"
                      style={{
                        background:
                          "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
                      }}
                    >
                      <span>Create This Campaign</span>
                      <ArrowRight size={15} />
                    </Button>
                    <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>Meta Approved</span>
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right Column: Clean Visual Phone Mockup (No Ugly Tinted Box) */}
            <div className="lg:col-span-6 flex items-center justify-center">
              <div className="relative w-full max-w-[420px] flex items-center justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedType}
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    className="w-full flex items-center justify-center drop-shadow-2xl"
                  >
                    <Image
                      src={getResolvedImageUrl(activeType?.image)}
                      alt={activeType?.title || "Template Mockup"}
                      width={800}
                      height={900}
                      priority
                      unoptimized
                      className="w-full h-auto max-h-[460px] object-contain transition-transform duration-500 hover:scale-[1.02]"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}


