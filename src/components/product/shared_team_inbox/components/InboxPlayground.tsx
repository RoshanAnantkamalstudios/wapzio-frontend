"use client";

import { InboxPlaygroundProps } from "@/src/types/product";
import { getResolvedImageUrl } from "@/src/utils/image";
import { Check, Sparkles, ArrowRight, ShieldCheck, Zap } from "lucide-react";
import Image from "next/image";
import ScrollReveal from "@/src/components/landing/ScrollReveal";
import { Button } from "@/src/elements/ui/button";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/src/constants";

export default function InboxPlayground({ sandbox }: InboxPlaygroundProps) {
  const router = useRouter();
  const imageUrl = sandbox.image || sandbox.side_image || "";

  const benefits = [
    "Real-time team chat collaboration & internal notes",
    "Smart multi-agent routing with skill-based assignment",
    "Total privacy protection with automatic number masking",
    "Live AI-suggested responses tailored to customer intent",
  ];

  return (
    <section
      id="playground-sec"
      className="py-16 sm:py-24 bg-white border-t border-slate-100 select-none overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center max-w-7xl mx-auto">
          
          {/* Left Column: Text & Features List */}
          <div className="lg:col-span-6 flex flex-col items-start text-left">
            <ScrollReveal variant="fade-up" duration={800}>
              <div
                className="inline-flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider px-4 py-1.5 rounded-full mb-5 shadow-md shadow-emerald-500/20"
                style={{
                  background:
                    "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
                }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{sandbox.badge || "Interactive Sandbox"}</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-slate-950 tracking-tight leading-tight mb-4">
                {sandbox.title || "Take the Team Inbox for a Test Drive"}
              </h2>

              <p className="text-base sm:text-lg font-normal text-slate-600 leading-relaxed mb-8">
                {sandbox.subtitle ||
                  "Bring all WhatsApp, Instagram, Facebook, and Telegram conversations into a single desktop viewport. Help your agents close leads 10x faster with integrated AI."}
              </p>

              {/* Benefits Checklist */}
              <div className="space-y-3.5 mb-8">
                {benefits.map((b, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5 border border-emerald-200">
                      <Check size={12} strokeWidth={3} />
                    </div>
                    <span className="text-sm sm:text-base font-semibold text-slate-700 leading-snug">
                      {b}
                    </span>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4">
                <Button
                  onClick={() => router.push(ROUTES.SignUp)}
                  className="rounded-xl text-white font-bold text-sm sm:text-base px-6 py-3.5 h-12 shadow-lg shadow-emerald-500/25 transition-all hover:scale-[1.02] border-none flex items-center gap-2 cursor-pointer"
                  style={{
                    background:
                      "linear-gradient(135deg, #059669 0%, #10B981 50%, #047857 100%)",
                  }}
                >
                  <Zap size={16} className="fill-white" />
                  <span>Launch Live Workspace</span>
                </Button>
                <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>No credit card required</span>
                </span>
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column: Premium Visual Mockup Card */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <ScrollReveal variant="scale-up" duration={850} delay={150} className="w-full flex justify-center">
              <div className="relative w-full max-w-[540px] rounded-3xl overflow-hidden shadow-2xl shadow-emerald-950/10 border border-slate-200/90 bg-white p-2.5 group">
                <div className="relative w-full rounded-2xl overflow-hidden bg-slate-50 flex items-center justify-center">
                  <Image
                    src={getResolvedImageUrl(imageUrl)}
                    alt={sandbox.title || "Team Inbox Workspace Preview"}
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

