"use client";

import { CtwaStructureProps } from "@/src/types/product";
import {
  Sparkles,
  ArrowDown,
  Target,
  Users,
  MessageSquare,
} from "lucide-react";
import { motion } from "framer-motion";

export default function CtwaStructure({ structure }: CtwaStructureProps) {
  const steps = Array.isArray(structure.steps) && structure.steps.length > 0 ? structure.steps : [];

  const tierMetadata = [
    {
      level: "Level 01",
      role: "Campaign Strategy",
      icon: Target,
      color: "from-[#059669] to-[#047857]",
      accent: "emerald",
      badge: "Top Tier",
      defaultTitle: "Campaigns",
      defaultDesc:
        "Define campaign objective, total budget allocation, and schedule. Optimize for WhatsApp conversation initiation and lead qualification.",
      tags: ["Objective: WhatsApp Leads", "Budget: CBO / ABO", "Meta Graph API Sync", "Full ROAS Tracking"],
      stats: "Macro Strategy",
    },
    {
      level: "Level 02",
      role: "Audience & Targeting",
      icon: Users,
      color: "from-[#0d9488] to-[#0f766e]",
      accent: "teal",
      badge: "Middle Tier",
      defaultTitle: "Ad Sets",
      defaultDesc:
        "Target the exact audience by location, age brackets, interests, and device types. Set granular placements across Instagram Feed, Reels, and Facebook.",
      tags: ["Geo: Global / City Level", "Demographics: 18-65+", "Placements: FB + IG Reels", "Bid Caps & Scheduling"],
      stats: "Audience Filtering",
    },
    {
      level: "Level 03",
      role: "Creatives & Chat Flow",
      icon: MessageSquare,
      color: "from-[#047857] to-[#022c22]",
      accent: "emerald-dark",
      badge: "Execution Tier",
      defaultTitle: "Ads & Welcome Experience",
      defaultDesc:
        "Design compelling visual creative assets (image, video, carousel) paired with 1-click WhatsApp CTA buttons and automated welcome ice breakers.",
      tags: ["Single Image / Video / Carousel", "WhatsApp CTA Button", "Instant Ice Breakers", "Auto Bot Trigger"],
      stats: "Conversion Trigger",
    },
  ];

  return (
    <section className="py-12 sm:py-16 bg-gradient-to-b from-slate-50/80 via-white to-slate-50/90 border-t border-slate-100 select-none overflow-hidden relative">
      {/* Background Decorative Ambient Blobs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-emerald-100/25 rounded-full blur-3xl pointer-events-none -z-0" />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 text-left relative z-10">
        
        {/* ──── Section Header ──── */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-4xl mx-auto mb-8 sm:mb-10"
        >
          <div
            className="inline-flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider px-4 py-1.5 rounded-full mb-3.5 shadow-md shadow-emerald-500/20"
            style={{
              background:
                "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{structure.badge || "Campaign Architecture"}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-slate-950 tracking-tight leading-tight">
            {structure.title || "Campaign Hierarchy, Visualized"}
          </h2>
          <p className="mt-3 text-base sm:text-lg font-normal text-slate-600 leading-relaxed max-w-2xl mx-auto">
            {structure.subtitle ||
              "Three structured tiers that power your Meta ad strategy — from overarching objectives to 1-click WhatsApp conversational triggers."}
          </p>
        </motion.div>

        {/* ──── 3-Tier Enterprise Funnel Cards with Snug Connected Spacing ──── */}
        <div className="max-w-4xl mx-auto relative">
          
          {/* Vertical Glowing Connector Line (Desktop) */}
          <div className="hidden md:block absolute left-1/2 top-8 bottom-8 -translate-x-1/2 w-0.5 bg-gradient-to-b from-emerald-500 via-teal-500 to-emerald-800 rounded-full opacity-30 pointer-events-none" />

          <div className="space-y-4 sm:space-y-5 relative">
            {tierMetadata.map((meta, i) => {
              const step = steps[i] || {};
              const Icon = meta.icon;
              const title = step.title || meta.defaultTitle;
              const description = step.description || meta.defaultDesc;

              return (
                <div key={i} className="relative">
                  <motion.div
                    initial={{ opacity: 0, y: 25, scale: 0.98 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{
                      duration: 0.6,
                      delay: i * 0.1,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="relative bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-lg shadow-slate-200/50 hover:shadow-xl hover:border-emerald-400 transition-all duration-300 group overflow-hidden"
                  >
                    {/* Top Gradient Accent Line */}
                    <div
                      className="absolute top-0 left-0 right-0 h-1.5"
                      style={{
                        background:
                          i === 0
                            ? "linear-gradient(90deg, #059669, #10B981)"
                            : i === 1
                            ? "linear-gradient(90deg, #0d9488, #2dd4bf)"
                            : "linear-gradient(90deg, #047857, #065f46)",
                      }}
                    />

                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 lg:gap-7">
                      
                      {/* Left: Icon & Tier Summary */}
                      <div className="flex items-start gap-4 flex-1">
                        <div
                          className={`w-12 h-12 sm:w-13 sm:h-13 rounded-2xl bg-gradient-to-br ${meta.color} text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-300`}
                        >
                          <Icon className="w-6 h-6 text-white" />
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-mono font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                              {meta.level}
                            </span>
                            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                              {meta.role}
                            </span>
                          </div>

                          <h3 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight leading-tight group-hover:text-emerald-700 transition-colors">
                            {title}
                          </h3>

                          <p className="text-sm sm:text-base font-normal text-slate-600 leading-relaxed max-w-2xl">
                            {description}
                          </p>
                        </div>
                      </div>

                      {/* Right: Concrete Parameters / Tags Grid */}
                      <div className="lg:w-68 shrink-0 bg-slate-50/90 rounded-xl sm:rounded-2xl p-3.5 sm:p-4 border border-slate-200/80 space-y-2">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                          <span>Configuration Keys</span>
                          <span className="text-emerald-600 font-mono font-bold">0{i + 1}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {meta.tags.map((tag, tIdx) => (
                            <span
                              key={tIdx}
                              className="text-[11px] font-semibold text-slate-700 bg-white border border-slate-200/90 px-2 py-0.5 rounded-md shadow-2xs flex items-center gap-1.5"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                              <span className="truncate">{tag}</span>
                            </span>
                          ))}
                        </div>
                      </div>

                    </div>
                  </motion.div>

                  {/* Flow Connector Arrow Node (Overlapping snug gap) */}
                  {i < tierMetadata.length - 1 && (
                    <div className="flex justify-center -my-2.5 relative z-20">
                      <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        whileInView={{ scale: 1, opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.3, delay: i * 0.1 }}
                        className="w-8 h-8 rounded-full bg-white text-emerald-600 border border-emerald-500/40 shadow-md shadow-emerald-500/15 flex items-center justify-center transition-transform hover:scale-110"
                      >
                        <ArrowDown size={14} className="animate-bounce" />
                      </motion.div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>

      </div>
    </section>
  );
}
