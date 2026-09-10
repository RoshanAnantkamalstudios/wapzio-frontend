"use client";

import { Button } from "@/src/elements/ui/button";
import { SalesCTAProps } from "@/src/types/channel";
import { Check, Sparkles, Zap, ArrowRight } from "lucide-react";
import ScrollReveal from "@/src/components/landing/ScrollReveal";
import { ROUTES } from "@/src/constants";

export default function SalesCTA({
  sales,
  isAuthenticated,
  primaryColor = "#059669",
  router,
}: SalesCTAProps) {
  if (!sales.title) return null;

  const handlePrimaryAction = () => {
    if (isAuthenticated) {
      router.push(ROUTES.Dashboard);
    } else {
      router.push(sales.button1_url || ROUTES.SignUp);
    }
  };

  return (
    <section className="py-16 sm:py-20 lg:py-24 bg-white select-none">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
        
        {/* ════════════════ HERO SHOWCASE BANNER CONTAINER ════════════════ */}
        <ScrollReveal variant="scale-up" duration={850}>
          <div className="relative w-full rounded-[28px] sm:rounded-[36px] lg:rounded-[44px] bg-gradient-to-br from-[#059669] via-[#047857] to-[#022c22] p-8 sm:p-12 lg:p-16 overflow-hidden shadow-2xl shadow-emerald-950/25 border border-emerald-500/30 text-white text-center flex flex-col items-center justify-between">
            
            {/* Subtle Coordinate Grid Overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0f_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0f_1px,transparent_1px)] bg-[size:36px_36px] pointer-events-none" />
            
            {/* Ambient Radial Glows */}
            <div className="absolute -top-24 -left-24 w-80 h-80 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-teal-400/20 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-3xl mx-auto space-y-4">
              
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-emerald-200 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                OFFICIAL CLOUD PARTNER
              </span>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight uppercase leading-[1.08]">
                {sales.title}
              </h2>

              {sales.subtitle && (
                <p className="text-emerald-100/90 text-sm sm:text-base font-normal max-w-xl mx-auto leading-relaxed">
                  {sales.subtitle}
                </p>
              )}

              {/* Action Buttons */}
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button
                  onClick={handlePrimaryAction}
                  className="rounded-full bg-white hover:bg-emerald-50 text-emerald-950 font-black text-sm sm:text-base px-8 py-3.5 h-12 shadow-xl shadow-emerald-950/30 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
                >
                  <Zap size={17} className="fill-emerald-600 text-emerald-600" />
                  <span>{sales.button1_title || "Start Free Trial"}</span>
                </Button>

                {sales.button2_title && (
                  <Button
                    variant="outline"
                    onClick={() => router.push(sales.button2_url || ROUTES.BillingPlans)}
                    className="rounded-full border border-white/30 bg-white/10 hover:bg-white/20 text-white font-bold text-sm sm:text-base px-6 sm:px-7 py-3.5 h-12 backdrop-blur-md transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
                  >
                    <span>{sales.button2_title}</span>
                    <ArrowRight size={15} className="text-emerald-200" />
                  </Button>
                )}
              </div>

              {/* Bullets */}
              {sales.bullets.length > 0 && (
                <div className="pt-4 flex flex-wrap gap-x-6 gap-y-2 justify-center text-xs font-bold text-emerald-100/90">
                  {sales.bullets.map((bullet: string, idx: number) => (
                    <span key={idx} className="flex items-center gap-1.5">
                      <Check size={14} strokeWidth={3} className="text-emerald-300" />
                      <span>{bullet}</span>
                    </span>
                  ))}
                </div>
              )}

            </div>

            {/* Bottom Verification Footer */}
            <div className="relative z-10 w-full flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 mt-10 border-t border-white/10 text-[10px] text-emerald-100/75">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Official WhatsApp Business Solution Provider · 99.99% Uptime SLA</span>
              </div>
              <span className="font-semibold text-white/90">Instant Activation · Cancel Anytime</span>
            </div>

          </div>
        </ScrollReveal>

      </div>
    </section>
  );
}

