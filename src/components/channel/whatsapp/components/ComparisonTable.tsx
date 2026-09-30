"use client";

import { ComparisonTableProps } from "@/src/types/channel";
import ScrollReveal from "@/src/components/landing/ScrollReveal";
import {
  Sparkles,
  Check,
  X,
  Users,
  Send,
  Bot,
  ShieldCheck,
  Zap,
  Sliders,
  Smartphone,
  CheckCircle2,
  Lock,
} from "lucide-react";

export default function ComparisonTable({
  comparison,
  primaryColor = "#059669",
}: ComparisonTableProps) {
  if (!comparison.title) return null;

  const getFeatureIcon = (featureName: string, idx: number) => {
    const lower = (featureName || "").toLowerCase();
    if (lower.includes("agent") || lower.includes("user") || lower.includes("team") || lower.includes("inbox")) {
      return <Users className="w-4 h-4 text-emerald-600" />;
    }
    if (lower.includes("broadcast") || lower.includes("campaign") || lower.includes("limit") || lower.includes("message")) {
      return <Send className="w-4 h-4 text-emerald-600" />;
    }
    if (lower.includes("bot") || lower.includes("reply") || lower.includes("ai") || lower.includes("flow")) {
      return <Bot className="w-4 h-4 text-emerald-600" />;
    }
    if (lower.includes("green") || lower.includes("tick") || lower.includes("verif") || lower.includes("badge")) {
      return <ShieldCheck className="w-4 h-4 text-emerald-600" />;
    }
    if (lower.includes("crm") || lower.includes("api") || lower.includes("integrat") || lower.includes("webhook")) {
      return <Zap className="w-4 h-4 text-emerald-600" />;
    }
    return <Sparkles className="w-4 h-4 text-emerald-600" />;
  };

  return (
    <section className="py-16 sm:py-20 lg:py-24 bg-white relative">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
        
        {/* Header Content */}
        <ScrollReveal variant="fade-up" duration={800}>
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
            {comparison.badge && (
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/90 text-emerald-950 text-xs font-bold uppercase tracking-wider mb-4 shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>{comparison.badge}</span>
              </div>
            )}
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight uppercase leading-[1.08]">
              {comparison.title}
            </h2>
            {comparison.subtitle && (
              <p className="mt-4 text-base sm:text-lg font-normal text-slate-500 leading-relaxed max-w-2xl mx-auto">
                {comparison.subtitle}
              </p>
            )}
          </div>
        </ScrollReveal>

        {/* Elevated Comparison Table Container */}
        <ScrollReveal variant="card" duration={850}>
          <div className="w-full mx-auto overflow-hidden bg-white rounded-[28px] sm:rounded-[36px] border border-slate-200 shadow-2xl shadow-slate-200/50">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/90">
                    <th className="py-6 px-6 sm:px-8 text-xs font-black uppercase tracking-wider text-slate-900 w-[36%]">
                      Platform Capability
                    </th>
                    <th className="py-6 px-6 sm:px-8 text-xs font-black uppercase tracking-wider text-slate-500 w-[32%] text-left">
                      Personal / Business App
                    </th>
                    <th className="py-6 px-6 sm:px-8 text-xs font-black uppercase tracking-wider text-emerald-950 bg-emerald-500/15 w-[32%] text-left border-l border-emerald-500/20">
                      <div className="flex items-center justify-between">
                        <span>Official Cloud API</span>
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-600 text-white tracking-normal">
                          Meta Official
                        </span>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {comparison.platform_feature_array.map(
                    (row: any, idx: number) => (
                      <tr
                        key={idx}
                        className="group hover:bg-slate-50/80 transition-colors"
                      >
                        {/* Capability with Icon */}
                        <td className="py-5 px-6 sm:px-8">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center shrink-0 group-hover:scale-105 group-hover:bg-emerald-100 transition-all">
                              {getFeatureIcon(row.platform_feature, idx)}
                            </div>
                            <span className="text-slate-950 font-black text-[15px] leading-snug">
                              {row.platform_feature}
                            </span>
                          </div>
                        </td>

                        {/* Standard App (Limitation) */}
                        <td className="py-5 px-6 sm:px-8">
                          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100/80 border border-slate-200 text-slate-700 font-medium text-[13.5px]">
                            <X size={13} strokeWidth={2.5} className="text-slate-400 shrink-0" />
                            <span>{row.whatsapp_feature}</span>
                          </div>
                        </td>

                        {/* Official Cloud API (Winning capability) */}
                        <td className="py-5 px-6 sm:px-8 bg-emerald-500/[0.03] border-l border-emerald-500/20 group-hover:bg-emerald-500/[0.06] transition-colors">
                          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-emerald-100/90 border border-emerald-300/80 text-emerald-950 font-extrabold text-[13.5px] shadow-2xs">
                            <div className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                              <Check size={11} strokeWidth={3.5} />
                            </div>
                            <span>{row.official_api}</span>
                          </div>
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </ScrollReveal>

      </div>
    </section>
  );
}

