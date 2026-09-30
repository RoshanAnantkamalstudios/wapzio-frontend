"use client";

import { InboxTeamProps } from "@/src/types/product";
import { getResolvedImageUrl } from "@/src/utils/image";
import * as LucideIcons from "lucide-react";
import Image from "next/image";
import ScrollReveal from "@/src/components/landing/ScrollReveal";
import { Sparkles, ArrowRight } from "lucide-react";

const getIconComponent = (iconName?: string) => {
  if (!iconName) return (LucideIcons as any).Sparkles;
  return (LucideIcons as any)[iconName] || (LucideIcons as any).Sparkles;
};

const TEAM_ICON_STYLES = [
  "bg-emerald-50 text-emerald-600 border-emerald-200/80",
  "bg-teal-50 text-teal-600 border-teal-200/80",
  "bg-sky-50 text-sky-600 border-sky-200/80",
];

export default function InboxTeam({ team }: InboxTeamProps) {
  const teamCards = Array.isArray(team.cards) ? team.cards : [];
  const imageUrl = team.side_image || team.image || "";

  return (
    <section className="py-16 sm:py-24 bg-gradient-to-b from-slate-50/50 via-white to-slate-50/70 border-t border-slate-100 select-none overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center max-w-7xl mx-auto">
          
          {/* Left Column: Text & Structured Feature Rows */}
          <div className="lg:col-span-6 flex flex-col text-left">
            <ScrollReveal variant="fade-up" duration={800}>
              <div
                className="inline-flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider px-4 py-1.5 rounded-full mb-5 shadow-md shadow-emerald-500/20"
                style={{
                  background:
                    "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
                }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{team.badge || "Team Collaboration"}</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-slate-950 tracking-tight leading-tight mb-4">
                {team.title || "Build Better Collaborations Behind the Scenes"}
              </h2>

              {team.description && (
                <p className="text-base sm:text-lg font-normal text-slate-600 leading-relaxed mb-8">
                  {team.description}
                </p>
              )}

              <div className="space-y-4">
                {teamCards.map((card: any, idx: number) => {
                  const IconComp = getIconComponent(card.icon);
                  const iconStyle = TEAM_ICON_STYLES[idx % TEAM_ICON_STYLES.length];

                  return (
                    <div
                      key={idx}
                      className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-md shadow-slate-100/60 hover:shadow-xl hover:border-emerald-300 transition-all duration-300 flex items-start gap-4 group"
                    >
                      <div
                        className={`w-11 h-11 rounded-xl ${iconStyle} border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 duration-300`}
                      >
                        <IconComp size={20} />
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug group-hover:text-emerald-600 transition-colors">
                          {card.title}
                        </h3>
                        <p className="text-xs sm:text-sm font-normal text-slate-600 mt-1 leading-relaxed">
                          {card.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column: Visual Collaboration dynamic image */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <ScrollReveal variant="scale-up" duration={850} delay={150} className="w-full flex justify-center">
              <div className="relative w-full max-w-[540px] rounded-3xl overflow-hidden shadow-2xl shadow-emerald-950/10 border border-slate-200/90 bg-white p-2.5 group">
                <div className="relative w-full rounded-2xl overflow-hidden bg-slate-50 flex items-center justify-center">
                  <Image
                    src={getResolvedImageUrl(imageUrl)}
                    alt={team.title || "Team Collaboration Preview"}
                    width={800}
                    height={600}
                    priority
                    unoptimized
                    className="w-full h-auto object-contain rounded-xl group-hover:scale-[1.015] transition-transform duration-500"
                  />
                </div>
              </div>
            </ScrollReveal>
          </div>

        </div>
      </div>
    </section>
  );
}

