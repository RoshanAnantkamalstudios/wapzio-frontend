"use client";

import React, { useState } from "react";
import * as LucideIcons from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/src/elements/ui/button";
import { AutomationCatalogProps } from "@/src/types/product";
import ScrollReveal from "@/src/components/landing/ScrollReveal";
import { Sparkles, ArrowRight, Play, MessageSquare, CheckCircle2, FileText, Grid, Layers, Share2, MapPin, Briefcase, Timer, GitBranch, Webhook, Zap } from "lucide-react";

const getIconComponent = (iconName?: string) => {
  if (!iconName) return Sparkles;
  if ((LucideIcons as any)[iconName]) return (LucideIcons as any)[iconName];
  return Sparkles;
};

const CATEGORY_THEMES: Record<string, { badge: string; iconBg: string; text: string; dot: string }> = {
  START: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    iconBg: "bg-gradient-to-br from-emerald-50 to-emerald-100/70 text-emerald-600 border-emerald-200/80",
    text: "text-emerald-600",
    dot: "bg-emerald-500",
  },
  MESSAGING: {
    badge: "bg-sky-50 text-sky-700 border-sky-200/80",
    iconBg: "bg-gradient-to-br from-sky-50 to-sky-100/70 text-sky-600 border-sky-200/80",
    text: "text-sky-600",
    dot: "bg-sky-500",
  },
  INTERACTIONS: {
    badge: "bg-purple-50 text-purple-700 border-purple-200/80",
    iconBg: "bg-gradient-to-br from-purple-50 to-purple-100/70 text-purple-600 border-purple-200/80",
    text: "text-purple-600",
    dot: "bg-purple-500",
  },
  UTILITIES: {
    badge: "bg-amber-50 text-amber-700 border-amber-200/80",
    iconBg: "bg-gradient-to-br from-amber-50 to-amber-100/70 text-amber-600 border-amber-200/80",
    text: "text-amber-600",
    dot: "bg-amber-500",
  },
  LOGIC: {
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
    iconBg: "bg-gradient-to-br from-indigo-50 to-indigo-100/70 text-indigo-600 border-indigo-200/80",
    text: "text-indigo-600",
    dot: "bg-indigo-500",
  },
  INTEGRATIONS: {
    badge: "bg-teal-50 text-teal-700 border-teal-200/80",
    iconBg: "bg-gradient-to-br from-teal-50 to-teal-100/70 text-teal-600 border-teal-200/80",
    text: "text-teal-600",
    dot: "bg-teal-500",
  },
};

const DEFAULT_THEME = {
  badge: "bg-slate-100 text-slate-700 border-slate-200/80",
  iconBg: "bg-slate-50 text-slate-600 border-slate-200/80",
  text: "text-slate-600",
  dot: "bg-slate-400",
};

export default function AutomationCatalog({ flowNodes }: AutomationCatalogProps) {
  const [activeCatalogTab, setActiveCatalogTab] = useState<string>("ALL");
  const cmsNodes = Array.isArray(flowNodes.nodes) ? flowNodes.nodes : [];

  const types = ["ALL", ...Array.from(new Set<string>(cmsNodes.map((n) => (n.type || n.category) as string)))];
  const filtered = activeCatalogTab === "ALL"
    ? cmsNodes
    : cmsNodes.filter((n) => (n.type || n.category) === activeCatalogTab);

  return (
    <section id="node-directory" className="py-16 sm:py-24 bg-gradient-to-b from-slate-50/50 via-white to-slate-50/70 border-t border-slate-100 select-none">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">

        {/* Section Header */}
        <ScrollReveal variant="fade-up" duration={800}>
          <div className="text-center max-w-4xl mx-auto mb-10 sm:mb-14">
            <div
              className="inline-flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider px-4 py-1.5 rounded-full mb-4 shadow-md shadow-emerald-500/20"
              style={{
                background:
                  "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{flowNodes.badge || "Visual Blocks Directory"}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-slate-950 tracking-tight leading-tight">
              {flowNodes.title || "All Conversational Flow Nodes"}
            </h2>
            {flowNodes.description && (
              <p className="mt-3.5 text-base sm:text-lg font-normal text-slate-600 leading-relaxed max-w-2xl mx-auto">
                {flowNodes.description}
              </p>
            )}
          </div>
        </ScrollReveal>

        {/* Filter Pills Bar */}
        <div className="flex flex-wrap justify-center gap-2 max-w-4xl mx-auto mb-10 sm:mb-12">
          {types.map((tab) => {
            const isSelected = activeCatalogTab === tab;
            return (
              <Button
                key={tab}
                onClick={() => setActiveCatalogTab(tab)}
                className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer border transition-all duration-200 shadow-2xs ${
                  isSelected
                    ? "bg-slate-950 text-white border-slate-950 shadow-md scale-[1.02]"
                    : "bg-white text-slate-600 border-slate-200/90 hover:border-emerald-300 hover:text-slate-950"
                }`}
              >
                {tab === "ALL" ? "All Nodes" : tab}
              </Button>
            );
          })}
        </div>

        {/* 3-Column Node Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          <AnimatePresence mode="popLayout">
            {filtered.map((node, idx) => {
              const IconEl = typeof node.icon === "string" ? getIconComponent(node.icon) : null;
              const categoryKey = (node.type || node.category || "").toUpperCase();
              const theme = CATEGORY_THEMES[categoryKey] || DEFAULT_THEME;

              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                  key={node.name}
                  className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-7 shadow-lg shadow-slate-100/60 hover:shadow-2xl hover:border-emerald-300 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group relative overflow-hidden"
                >
                  {/* Subtle Corner Ambient Hover Glow */}
                  <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-400/5 rounded-full blur-2xl group-hover:bg-emerald-400/15 transition-colors pointer-events-none" />

                  <div>
                    {/* Top Row: Themed Icon Box + Pill Badge */}
                    <div className="flex justify-between items-center mb-5">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border shadow-xs transition-transform group-hover:scale-105 duration-300 ${theme.iconBg}`}
                      >
                        {IconEl ? <IconEl size={22} /> : <Sparkles size={22} />}
                      </div>

                      <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${theme.badge}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${theme.dot}`} />
                        <span>{node.type || node.category || "Node"}</span>
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-lg sm:text-xl font-black text-slate-950 leading-tight mb-2 group-hover:text-emerald-600 transition-colors">
                      {node.name}
                    </h3>

                    {/* Description */}
                    <p className="text-sm font-normal text-slate-600 leading-relaxed">
                      {node.description}
                    </p>
                  </div>

                  {/* Clean Bottom Feature Link */}
                  <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-400 group-hover:text-emerald-600 transition-colors">
                    <span className="flex items-center gap-1">
                      <Zap size={12} className="text-emerald-500 fill-emerald-500" />
                      <span>Visual Canvas Block</span>
                    </span>
                    <ArrowRight size={13} className="text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

      </div>
    </section>
  );
}
