"use client";

import { defaultTelegramSales } from "@/src/data/ChannelConnectionInfo";
import { Button } from "@/src/elements/ui/button";
import { TelegramSalesCTAProps } from "@/src/types/channel";
import ScrollReveal from "@/src/components/landing/ScrollReveal";
import { Check, ArrowRight, Zap } from "lucide-react";
import { ROUTES } from "@/src/constants";

export default function TelegramSalesCTA({
  sales,
  isAuthenticated,
  router,
}: TelegramSalesCTAProps) {
  const title = sales.title || defaultTelegramSales.title;
  const subtitle = sales.subtitle || defaultTelegramSales.subtitle;
  const button1_title =
    sales.button1_title || defaultTelegramSales.button1_title || "Start Free Trial";
  const button1_url = sales.button1_url || defaultTelegramSales.button1_url || ROUTES.SignUp;
  const button2_title =
    sales.button2_title || defaultTelegramSales.button2_title;
  const button2_url =
    sales.button2_url ||
    sales.button2_description ||
    defaultTelegramSales.button2_url;
  const bullets = Array.isArray(sales.bullets)
    ? sales.bullets
    : defaultTelegramSales.bullets;

  return (
    <section className="py-16 sm:py-24 bg-white">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
        <ScrollReveal variant="scale-up" duration={850}>
          <div className="max-w-6xl mx-auto rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-sky-950 p-8 sm:p-14 text-white text-center relative overflow-hidden shadow-2xl shadow-sky-950/20 border border-slate-800">
            {/* Ambient Background Glows */}
            <div className="absolute top-[-40%] left-[-20%] w-[450px] h-[450px] rounded-full bg-[#0088cc]/25 blur-[120px] pointer-events-none" />
            <div className="absolute bottom-[-30%] right-[-20%] w-[450px] h-[450px] rounded-full bg-[#2AABEE]/20 blur-[120px] pointer-events-none" />

            <div className="relative z-10 max-w-3xl mx-auto">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight mb-4">
                {title}
              </h2>
              {subtitle && (
                <p className="text-base sm:text-lg text-slate-300 font-medium leading-relaxed max-w-2xl mx-auto">
                  {subtitle}
                </p>
              )}

              <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Button
                  onClick={() =>
                    router.push(isAuthenticated ? ROUTES.Dashboard : button1_url)
                  }
                  className="rounded-xl text-white font-bold text-base px-8 py-3.5 h-12 shadow-xl shadow-sky-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] border-none flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
                  style={{
                    background:
                      "linear-gradient(135deg, #0088cc 0%, #2AABEE 50%, #229ED9 100%)",
                  }}
                >
                  <Zap size={18} className="fill-white" />
                  <span>{button1_title}</span>
                </Button>

                {button2_title && (
                  <Button
                    variant="outline"
                    onClick={() => router.push(button2_url)}
                    className="rounded-xl border border-white/30 bg-white/10 hover:bg-white/20 text-white font-bold text-base px-7 py-3.5 h-12 shadow-xs transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
                  >
                    <span>{button2_title}</span>
                    <ArrowRight size={15} />
                  </Button>
                )}
              </div>

              {bullets.length > 0 && (
                <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 justify-center text-xs sm:text-sm font-bold text-slate-300">
                  {bullets.map((bullet: string, idx: number) => (
                    <span key={idx} className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-sky-500/20 text-sky-400 flex items-center justify-center">
                        <Check size={12} strokeWidth={3} />
                      </span>
                      <span>{bullet}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

