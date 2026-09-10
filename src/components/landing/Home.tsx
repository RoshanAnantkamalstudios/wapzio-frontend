"use client";

import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import { useAppSelector } from "@/src/redux/hooks";
import { useRouter } from "next/navigation";
import React, { useState, useEffect } from "react";
import { Play, X, ChevronDown, ArrowRight, Sparkles, CreditCard, Check, ArrowUpRight } from "lucide-react";
import { HomeProps } from "../../types/landingPage";
import TrustpilotReviewCollector from "./TrustpilotReviewCollector";
import ScrollReveal from "./ScrollReveal";
import { getResolvedImageUrl } from "@/src/utils/image";

const Home: React.FC<HomeProps> = ({ data }) => {
  const router = useRouter();
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsVideoPlaying(false);
      }
    };
    if (isVideoPlaying) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isVideoPlaying]);

  const handleAuthAction = () => {
    if (isAuthenticated) {
      router.push(ROUTES.Dashboard);
    } else {
      router.push(ROUTES.Login);
    }
  };

  return (
    <section id="home" className="relative bg-white text-slate-900 overflow-hidden pt-20 sm:pt-24 lg:pt-16 pb-8 sm:pb-10">
      {/* Background Architectural Grid Guidelines */}
      <div className="pointer-events-none absolute inset-0 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-4 lg:grid-cols-6 divide-x divide-slate-100">
        <div className="h-full" />
        <div className="h-full" />
        <div className="h-full" />
        <div className="h-full" />
        <div className="hidden lg:block h-full" />
        <div className="hidden lg:block h-full" />
      </div>

      {/* Hero Content Container */}
      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 pt-2 sm:pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-14 items-center">
          
          {/* ════════════════ LEFT COLUMN: WAPZIO EMERALD HERO SHOWCASE CARD ════════════════ */}
          <div className="order-2 lg:order-1 lg:col-span-6 w-full flex justify-center lg:justify-start">
            <ScrollReveal variant="scale-up" duration={900} delay={100} className="w-full flex justify-center lg:justify-start">
              <div className="relative w-full max-w-[580px] lg:max-w-full min-h-[440px] sm:min-h-[480px] lg:min-h-[510px] rounded-[28px] sm:rounded-[36px] lg:rounded-[40px] bg-gradient-to-br from-[#059669] via-[#047857] to-[#022c22] py-5 sm:py-7 lg:py-8 px-4 sm:px-6 lg:px-7 overflow-hidden shadow-2xl shadow-emerald-950/30 border border-emerald-500/30 ring-1 ring-white/10 flex flex-col justify-between text-white select-none group">
                
                {/* Background Coordinate Grid Overlay */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0f_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0f_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

                {/* Background Ambient Radial Glow */}
                <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-72 h-72 bg-teal-400/20 rounded-full blur-2xl pointer-events-none" />

                {/* ──── TOP ROW: FLOATING META BADGE & DECORATIVE STARBURST ──── */}
                <div className="relative z-10 flex items-center justify-between w-full mb-3">
                  {/* Floating Meta Partner Glass Tag */}
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/70 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold shadow-md">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Official Meta Tech Partner</span>
                  </div>

                  {/* Mint Cyan 8-Point Geometric Starburst Icon */}
                  <div className="relative flex items-center gap-1.5">
                    <svg
                      viewBox="0 0 100 100"
                      className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-300 filter drop-shadow-md hover:rotate-45 transition-transform duration-700"
                      fill="currentColor"
                    >
                      <g transform="translate(50,50)">
                        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
                          <rect
                            key={i}
                            x="-5.5"
                            y="-38"
                            width="11"
                            height="30"
                            rx="5.5"
                            transform={`rotate(${angle})`}
                          />
                        ))}
                      </g>
                    </svg>

                    <div className="w-8 h-8 opacity-75 pointer-events-none -mt-1">
                      <svg viewBox="0 0 100 100" fill="none" className="w-full h-full text-white/70">
                        <path
                          d="M 20 20 C 50 10, 80 40, 50 70 C 20 100, 70 90, 85 60"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          fill="none"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* ──── CENTER / BOTTOM: INTERACTIVE MOCKUP WITH PLAY ACTION ──── */}
                <div className="relative z-10 w-full flex-1 flex items-center justify-center my-auto py-1">
                  <div
                    onClick={() => setIsVideoPlaying(true)}
                    className="relative w-full rounded-2xl overflow-hidden cursor-pointer group/img transition-transform duration-500 hover:scale-[1.015]"
                  >
                    {(() => {
                      const rawHeroImage = data?.hero_image;
                      const isValidHeroImage =
                        rawHeroImage &&
                        typeof rawHeroImage === "string" &&
                        !rawHeroImage.toLowerCase().includes("default") &&
                        !rawHeroImage.includes("1000") &&
                        !rawHeroImage.includes("550");
                      const heroImgSrc = isValidHeroImage
                        ? getResolvedImageUrl(rawHeroImage)
                        : "/assets/images2/home_hero_showcase.png";

                      return (
                        <img
                          src={heroImgSrc}
                          alt="Wapzio Analytics & Campaigns"
                          className="w-full h-auto object-contain rounded-2xl shadow-xl border border-white/10"
                          onError={(e) => {
                            e.currentTarget.src = "/assets/images2/home_hero_showcase.png";
                          }}
                        />
                      );
                    })()}

                    {/* Centered Play Button with Pulsing Ring */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="relative flex items-center justify-center">
                        <span className="absolute w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-emerald-400/30 animate-ping pointer-events-none" />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsVideoPlaying(true);
                          }}
                          className="pointer-events-auto relative w-12 h-12 sm:w-14 sm:h-14 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-xl border-2 border-white transition-all hover:scale-110 active:scale-95 cursor-pointer"
                          aria-label="Play video tour"
                        >
                          <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-white text-white translate-x-0.5" />
                        </button>
                      </div>
                    </div>

                    {/* Bottom Floating Watch Video Tour Pill */}
                    <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-10">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/70 hover:bg-black/90 backdrop-blur-md border border-white/20 text-white text-[11px] sm:text-xs font-semibold transition-all shadow-md">
                        <Play className="w-3 h-3 fill-white text-white translate-x-0.5" />
                        <span>Watch 2 Min Tour</span>
                      </span>
                    </div>
                  </div>
                </div>

              </div>
            </ScrollReveal>
          </div>

          {/* ════════════════ VIDEO LIGHTBOX MODAL OVERLAY ════════════════ */}
          {isVideoPlaying && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 sm:p-6 md:p-10 animate-in fade-in duration-300"
              onClick={() => setIsVideoPlaying(false)}
            >
              <div
                className="relative w-full max-w-4xl bg-black rounded-2xl overflow-hidden shadow-2xl border border-white/20 aspect-video flex items-center justify-center"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Close Button */}
                <button
                  type="button"
                  onClick={() => setIsVideoPlaying(false)}
                  className="absolute top-3 right-3 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center border border-white/30 transition-all hover:scale-110 active:scale-95 cursor-pointer shadow-lg"
                  aria-label="Close video modal"
                >
                  <X size={18} />
                </button>

                <video
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain"
                >
                  <source src="/wapzio.mp4" type="video/mp4" />
                  <source src="/assets/videos/login-flow-edit.mp4" type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>
            </div>
          )}

          {/* ════════════════ RIGHT COLUMN: TYPOGRAPHY & CONVERSION ACTIONS ════════════════ */}
          <div className="order-1 lg:order-2 lg:col-span-6 w-full flex flex-col justify-center text-left">
            <ScrollReveal variant="fade-up" duration={850} delay={200}>
              
              {/* Announcement Badge Pill */}
              <div className="mb-4 sm:mb-5 flex justify-start">
                <div
                  onClick={() => router.push(ROUTES.Login)}
                  className="inline-flex max-w-full items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full border border-emerald-200/90 bg-emerald-50/80 shadow-2xs hover:bg-emerald-100/70 hover:border-emerald-300 transition-all cursor-pointer group"
                >
                  <Sparkles size={13} className="text-emerald-600 fill-emerald-600/30" />
                  <span className="text-[11px] xs:text-[11.5px] sm:text-xs font-bold text-emerald-950 tracking-tight truncate">
                    {data?.badge || "Grow Your Business with Smarter Conversations"}
                  </span>
                  <ArrowRight size={13} className="text-emerald-700 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>

              {/* Massive Bold Stacked Headline with Gradient Accent */}
              <h1 className="text-[39px] xs:text-[43px] sm:text-[55px] lg:text-[63px] xl:text-[67px] font-black text-slate-950 leading-[1.05] tracking-tight uppercase mb-4 sm:mb-6">
                {data?.title ? (
                  data.title.includes("CONVERSATIONAL") ? (
                    <>
                      {data.title.split("CONVERSATIONAL")[0]}
                      <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-700 bg-clip-text text-transparent font-black">
                        CONVERSATIONAL
                      </span>
                      {data.title.split("CONVERSATIONAL")[1]}
                    </>
                  ) : (
                    data.title
                  )
                ) : (
                  <>
                    THE FUTURE IS{" "}
                    <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-700 bg-clip-text text-transparent font-black">
                      CONVERSATIONAL
                    </span>
                  </>
                )}
              </h1>

              {/* Subtitle Description */}
              <p className="text-sm sm:text-base lg:text-[17px] text-slate-600 font-normal leading-relaxed mb-6 sm:mb-8 max-w-xl">
                {data?.description ||
                  "AI-powered messaging, social commerce, and omnichannel engagement are redefining how businesses connect, sell, and support customers."}
              </p>

              {/* CTA Buttons Row */}
              <div className="flex flex-col items-start w-full space-y-5">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-fit">
                  <Button
                    className="rounded-full bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-bold text-sm sm:text-base px-8 py-3.5 h-12 shadow-lg shadow-emerald-600/25 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer border-none"
                    onClick={handleAuthAction}
                  >
                    <span>{data?.primary_button?.text || "Start Free Trial"}</span>
                    <ArrowRight size={16} />
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="rounded-full border border-slate-200/90 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-900 font-bold text-sm sm:text-base px-6 sm:px-7 py-3.5 h-12 shadow-xs transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer group"
                    onClick={() => window.open("https://support.anantkamalsoftwarelabs.com/schedule", "_blank")}
                  >
                    <span>Contact Sales</span>
                    <ArrowUpRight size={15} className="text-slate-400 group-hover:text-slate-900 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </Button>
                </div>

                {/* Trustpilot Review Collector */}
                <div className="flex justify-center sm:justify-start items-center w-full sm:w-[220px]">
                  <TrustpilotReviewCollector className="w-[220px]" />
                </div>
              </div>

            </ScrollReveal>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Home;
