"use client";

import { InstagramFeaturesProps } from "@/src/types/channel";
import ScrollReveal from "@/src/components/landing/ScrollReveal";
import Image from "next/image";

export default function InstagramFeatures({
  featuresSection,
  getResolvedImageUrl,
  igGradient,
}: InstagramFeaturesProps) {
  if (!featuresSection.features || featuresSection.features.length === 0)
    return null;

  return (
    <section
      id="features-showcase"
      className="py-16 sm:py-24 bg-white border-t border-slate-100"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
        <ScrollReveal variant="fade-up" duration={800}>
          <div className="text-center max-w-4xl mx-auto mb-16 sm:mb-20">
            {featuresSection.badge && (
              <span
                className="text-xs font-bold text-white px-4 py-1.5 rounded-full uppercase tracking-wider inline-block mb-4 shadow-md shadow-pink-500/20"
                style={{
                  background:
                    "linear-gradient(135deg, #F56040 0%, #E1306C 50%, #833AB4 100%)",
                }}
              >
                {featuresSection.badge}
              </span>
            )}
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight leading-tight">
              {featuresSection.title}
            </h2>
            {featuresSection.subtitle && (
              <p className="mt-4 text-base sm:text-lg font-normal text-slate-600 leading-relaxed max-w-2xl mx-auto">
                {featuresSection.subtitle}
              </p>
            )}
          </div>
        </ScrollReveal>

        <div className="space-y-20 sm:space-y-28 max-w-7xl mx-auto">
          {featuresSection.features.map((feat: any, idx: number) => {
            const isEven = idx % 2 === 0;
            return (
              <div
                key={idx}
                className={`grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center`}
              >
                <div
                  className={
                    isEven ? "lg:order-1 text-left" : "lg:order-2 text-left"
                  }
                >
                  <ScrollReveal variant="fade-up" duration={800}>
                    {feat.badge && (
                      <span className="text-xs sm:text-sm font-bold text-[#E1306C] bg-pink-50 px-3.5 py-1.5 uppercase tracking-wider rounded-full inline-block mb-4 border border-pink-200/70">
                        {feat.badge}
                      </span>
                    )}
                    <h3 className="text-3xl sm:text-4xl lg:text-[44px] xl:text-[48px] font-black text-slate-950 leading-[1.12] tracking-tight mb-5">
                      {feat.title}
                    </h3>
                    <p className="text-lg sm:text-xl text-slate-600 font-normal leading-relaxed">
                      {feat.description}
                    </p>
                  </ScrollReveal>
                </div>
                
                <div
                  className={`relative w-full max-w-[560px] mx-auto z-10 ${isEven ? "lg:order-2" : "lg:order-1"}`}
                >
                  <ScrollReveal variant="scale-up" duration={850} delay={150}>
                    <div
                      className="relative w-full rounded-[24px] sm:rounded-[32px] p-3 sm:p-5 overflow-hidden shadow-2xl shadow-rose-950/20 border border-pink-400/30 ring-1 ring-white/20 flex items-center justify-center group"
                      style={{
                        background:
                          "linear-gradient(135deg, #4c1d95 0%, #831843 30%, #be123c 60%, #ea580c 100%)",
                      }}
                    >
                      {/* Background Coordinate Grid Overlay */}
                      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff12_1px,transparent_1px),linear-gradient(to_bottom,#ffffff12_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

                      {/* Background Ambient Radial Glow */}
                      <div className="absolute top-0 right-0 w-48 h-48 bg-amber-400/20 rounded-full blur-2xl pointer-events-none" />
                      <div className="absolute bottom-0 left-0 w-44 h-44 bg-pink-500/20 rounded-full blur-xl pointer-events-none" />

                      {/* Mockup Frame */}
                      <div className="relative z-10 w-full rounded-xl sm:rounded-2xl overflow-hidden shadow-lg border border-white/20 bg-white/95 backdrop-blur-sm p-1 flex items-center justify-center">
                        <Image
                          src={getResolvedImageUrl(feat.image)}
                          alt={feat.title}
                          width={800}
                          height={600}
                          unoptimized
                          className="w-full h-auto object-contain rounded-lg sm:rounded-xl transition-transform duration-500 group-hover:scale-[1.01]"
                        />
                      </div>
                    </div>
                  </ScrollReveal>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

