"use client";

import { Button } from "@/src/elements/ui/button";
import { InstagramPlaygroundProps } from "@/src/types/channel";
import { AnimatePresence, motion } from "framer-motion";
import ScrollReveal from "@/src/components/landing/ScrollReveal";
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  Instagram,
  MessageCircle,
  RefreshCw,
  Send,
  ShoppingBag,
  Sparkles,
  Zap,
} from "lucide-react";
import { useState } from "react";

export default function InstagramPlayground({
  commentSection,
}: InstagramPlaygroundProps) {
  const keywords = Array.isArray(commentSection.keywords) && commentSection.keywords.length > 0
    ? commentSection.keywords
    : ["VOUCHER", "CATALOG", "PRICE", "DISCOUNT", "LINK"];
  
  const sandboxBullets = Array.isArray(commentSection.bullets)
    ? commentSection.bullets
    : [];

  const triggerKeyword = keywords[0] || "VOUCHER";

  const [playgroundKeyword, setPlaygroundKeyword] = useState(triggerKeyword);
  const [typedComment, setTypedComment] = useState("");
  const [isSimulating, setIsSimulating] = useState(false);
  const [simStep, setSimStep] = useState(0); // 0: Idle, 1: User Commented, 2: Bot Replied, 3: Private DM Sent!

  const handleSimulateFlow = () => {
    if (isSimulating) return;
    setIsSimulating(true);
    setSimStep(1);
    setTypedComment("");

    let currentText = "";
    const phrase = playgroundKeyword.trim() || "VOUCHER";
    let charIdx = 0;

    const typingTimer = setInterval(() => {
      if (charIdx < phrase.length) {
        currentText += phrase[charIdx];
        setTypedComment(currentText);
        charIdx++;
      } else {
        clearInterval(typingTimer);
        setTimeout(() => {
          setSimStep(2);
          setTimeout(() => {
            setSimStep(3);
            setIsSimulating(false);
          }, 1200);
        }, 1200);
      }
    }, 100);
  };

  const resetPlayground = () => {
    setSimStep(0);
    setTypedComment("");
    setIsSimulating(false);
  };

  const getDmResponseText = () => {
    if (sandboxBullets.length > 0) {
      return sandboxBullets[sandboxBullets.length - 1];
    }
    return `Hey there! 👋 Here is your exclusive 30% OFF discount code for today's drop: WAPZIO30. Click below to shop!`;
  };

  return (
    <section
      id="playground"
      className="relative py-16 sm:py-24 bg-gradient-to-b from-slate-50 via-white to-slate-50/80 border-y border-slate-200/70 overflow-hidden"
    >
      {/* Background Soft Glow Accents */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-gradient-to-r from-pink-400/10 via-purple-400/10 to-amber-400/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16">
        
        {/* Section Header */}
        <ScrollReveal variant="fade-up" duration={800}>
          <div className="text-center max-w-5xl mx-auto mb-12 sm:mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-white text-xs font-bold uppercase tracking-wider shadow-md shadow-pink-500/20 mb-4"
              style={{
                background: "linear-gradient(135deg, #F56040 0%, #E1306C 50%, #833AB4 100%)",
              }}
            >
              <Sparkles size={13} className="text-white" />
              <span>Live Interactive Demo</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-[42px] xl:text-[46px] font-black text-slate-950 tracking-tight leading-[1.15] mb-4">
              Test Our{" "}
              <span className="bg-gradient-to-r from-[#833AB4] via-[#E1306C] to-[#F56040] bg-clip-text text-transparent">
                Comment-to-DM Flow
              </span>{" "}
              Live
            </h2>

            <p className="text-base sm:text-lg text-slate-600 font-normal leading-relaxed max-w-3xl mx-auto">
              {commentSection.subtitle ||
                "Select or type a keyword below, hit simulate, and experience how Wapzio auto-replies to comments and triggers instant Instagram DMs in real time."}
            </p>
          </div>
        </ScrollReveal>

        {/* Interactive Workspace Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch bg-white rounded-3xl border border-slate-200/90 shadow-2xl shadow-slate-200/60 p-5 sm:p-8 lg:p-10">
          
          {/* ════════════════ LEFT COLUMN: CONFIGURATION & WORKFLOW ════════════════ */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6 sm:space-y-8">
            <ScrollReveal variant="fade-up" duration={800} delay={150} className="h-full flex flex-col justify-between space-y-6 sm:space-y-8">
            
            {/* Keyword Input Configuration */}
            <div className="bg-slate-50/80 rounded-2xl border border-slate-200/70 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 mb-3.5">
                <label className="text-base sm:text-lg font-black text-slate-900 tracking-tight flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-pink-500 text-white text-xs flex items-center justify-center font-bold">1</span>
                  Configure Trigger Keyword
                </label>
                <span className="text-xs sm:text-sm font-semibold text-slate-500">Case-insensitive</span>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                <div className="relative flex-1">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-black text-lg select-none">
                    #
                  </span>
                  <input
                    type="text"
                    disabled={isSimulating}
                    value={playgroundKeyword}
                    onChange={(e) => setPlaygroundKeyword(e.target.value.toUpperCase())}
                    placeholder="e.g. VOUCHER, LINK, CATALOG"
                    className="w-full bg-white border border-slate-200 focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 rounded-xl h-12 pl-9 pr-4 text-base font-bold text-slate-900 outline-none transition-all shadow-2xs"
                  />
                </div>

                <Button
                  onClick={handleSimulateFlow}
                  disabled={isSimulating || !playgroundKeyword.trim()}
                  className="rounded-xl text-white font-bold text-base px-7 h-12 shadow-lg shadow-pink-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] border-none flex items-center justify-center gap-2 cursor-pointer shrink-0 disabled:opacity-50"
                  style={{
                    background: "linear-gradient(135deg, #F56040 0%, #E1306C 50%, #833AB4 100%)",
                  }}
                >
                  <Zap size={18} className="fill-white" />
                  <span>{isSimulating ? "Simulating..." : "Simulate DM"}</span>
                  <ArrowRight size={16} />
                </Button>
              </div>

              {/* Quick Preset Keyword Badges */}
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <span className="text-sm font-bold text-slate-600 mr-1">Quick Select:</span>
                {keywords.map((kw: string) => {
                  const isActive = playgroundKeyword === kw;
                  return (
                    <button
                      key={kw}
                      disabled={isSimulating}
                      onClick={() => {
                        setPlaygroundKeyword(kw);
                        resetPlayground();
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                        isActive
                          ? "bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-sm shadow-pink-500/30 border border-transparent scale-105"
                          : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/90"
                      }`}
                    >
                      #{kw}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Step-by-Step Automation Pipeline */}
            <div className="bg-slate-50/60 rounded-2xl border border-slate-200/80 p-5 sm:p-7 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2.5">
                    <span className="relative flex h-3 w-3">
                      <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isSimulating ? "bg-pink-500" : "bg-emerald-500"}`} />
                      <span className={`relative inline-flex rounded-full h-3 w-3 ${isSimulating ? "bg-pink-500" : "bg-emerald-500"}`} />
                    </span>
                    <span className="text-sm sm:text-base font-black text-slate-900 uppercase tracking-wider">
                      {isSimulating ? "Simulation in progress" : simStep === 3 ? "Automation Completed" : "Workflow Pipeline"}
                    </span>
                  </div>
                  {simStep > 0 && (
                    <button
                      onClick={resetPlayground}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                    >
                      <RefreshCw size={13} />
                      <span>Reset</span>
                    </button>
                  )}
                </div>

                {/* Pipeline Steps List */}
                <div className="space-y-4 relative">
                  
                  {/* Step 1 */}
                  <div className={`p-4 sm:p-5 rounded-2xl border transition-all duration-300 flex items-start gap-4 ${
                    simStep >= 1 ? "bg-white border-pink-200 shadow-md shadow-pink-100/50" : "bg-white/70 border-slate-200/80 opacity-75"
                  }`}>
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black shrink-0 transition-colors ${
                      simStep >= 1 ? "bg-pink-500 text-white shadow-sm shadow-pink-500/30" : "bg-slate-100 text-slate-500"
                    }`}>
                      1
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm sm:text-base font-extrabold text-slate-900">User Comments on Post / Reel</span>
                        {simStep >= 1 && (
                          <span className="px-2.5 py-1 rounded-full bg-pink-50 text-pink-700 text-xs font-bold border border-pink-200/60">
                            Triggered
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium leading-relaxed">
                        Detects comment containing <strong className="text-pink-600 font-bold">&quot;{playgroundKeyword}&quot;</strong>
                      </p>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className={`p-4 sm:p-5 rounded-2xl border transition-all duration-300 flex items-start gap-4 ${
                    simStep >= 2 ? "bg-white border-purple-200 shadow-md shadow-purple-100/50" : "bg-white/70 border-slate-200/80 opacity-75"
                  }`}>
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black shrink-0 transition-colors ${
                      simStep >= 2 ? "bg-purple-600 text-white shadow-sm shadow-purple-600/30" : "bg-slate-100 text-slate-500"
                    }`}>
                      2
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm sm:text-base font-extrabold text-slate-900">Instant Public Reply & Like</span>
                        {simStep >= 2 && (
                          <span className="px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-bold border border-purple-200/60">
                            Replied
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium leading-relaxed">
                        Replies publicly: &quot;Check your DM inbox! Sent you the details 📥&quot;
                      </p>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className={`p-4 sm:p-5 rounded-2xl border transition-all duration-300 flex items-start gap-4 ${
                    simStep >= 3 ? "bg-white border-emerald-200 shadow-md shadow-emerald-100/50" : "bg-white/70 border-slate-200/80 opacity-75"
                  }`}>
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black shrink-0 transition-colors ${
                      simStep >= 3 ? "bg-emerald-600 text-white shadow-sm shadow-emerald-600/30" : "bg-slate-100 text-slate-500"
                    }`}>
                      3
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm sm:text-base font-extrabold text-slate-900">Direct Message with Link Delivered</span>
                        {simStep >= 3 && (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200/60 flex items-center gap-1">
                            <CheckCircle2 size={12} />
                            Delivered
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium leading-relaxed">
                        Private message with promo voucher and checkout link sent straight to DM.
                      </p>
                    </div>
                  </div>

                </div>
              </div>

              {simStep === 3 && (
                <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-xs sm:text-sm font-bold text-emerald-700 flex items-center gap-1.5">
                    <CheckCircle2 size={16} />
                    Entire workflow executed in under 2 seconds!
                  </span>
                  <button
                    onClick={handleSimulateFlow}
                    className="text-xs sm:text-sm font-extrabold text-pink-600 hover:text-pink-700 cursor-pointer underline"
                  >
                    Replay Demo
                  </button>
                </div>
              )}
            </div>
            </ScrollReveal>
          </div>

          {/* ════════════════ RIGHT COLUMN: REALISTIC INSTAGRAM PHONE MOCKUP ════════════════ */}
          <div
            className="lg:col-span-5 flex items-center justify-center rounded-[28px] sm:rounded-[36px] p-4 sm:p-6 lg:p-8 relative overflow-hidden shadow-2xl shadow-rose-950/20 border border-pink-400/30 ring-1 ring-white/20"
            style={{
              background:
                "linear-gradient(135deg, #4c1d95 0%, #831843 30%, #be123c 60%, #ea580c 100%)",
            }}
          >
            {/* Background Coordinate Grid Overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff12_1px,transparent_1px),linear-gradient(to_bottom,#ffffff12_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

            {/* Ambient Radial Glow */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-amber-400/25 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-44 h-44 bg-pink-500/25 rounded-full blur-xl pointer-events-none" />

            <ScrollReveal variant="scale-up" duration={850} delay={200} className="relative z-10 w-full flex items-center justify-center">
            {/* Phone Bezel */}
            <div className="w-[300px] sm:w-[320px] bg-slate-950 rounded-[44px] p-2.5 shadow-2xl shadow-slate-400/50 border-[4px] border-slate-800 relative">
              
              {/* Dynamic Island Notch */}
              <div className="absolute top-4 left-1/2 -translate-x-1/2 w-20 h-4 bg-slate-900 rounded-full z-30 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-slate-950/80 ml-auto mr-2.5" />
              </div>

              {/* Phone Inner Screen */}
              <div className="bg-white rounded-[36px] overflow-hidden flex flex-col h-[560px] relative text-slate-900">
                
                {/* Instagram App Header */}
                <div className="pt-6 pb-2.5 px-4 bg-white border-b border-slate-100 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600 p-[1.5px]">
                      <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                        <Instagram size={14} className="text-pink-600" />
                      </div>
                    </div>
                    <div>
                      <span className="block text-xs font-black text-slate-900 leading-none">wapzio_store</span>
                      <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1 mt-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Active now
                      </span>
                    </div>
                  </div>
                  <Instagram size={18} className="text-slate-700" />
                </div>

                {/* Main Screen Content Area */}
                <div className="flex-1 p-3.5 flex flex-col justify-between overflow-y-auto bg-slate-50/50">
                  
                  {/* Post Snippet Card */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-2.5 shadow-xs">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-5 h-5 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 text-white text-[8px] font-black flex items-center justify-center">
                        W
                      </div>
                      <span className="text-[11px] font-bold text-slate-900">wapzio_store</span>
                      <span className="text-[10px] text-slate-400 ml-auto">Sponsored</span>
                    </div>

                    <div className="relative w-full h-32 rounded-xl bg-gradient-to-br from-pink-100 via-purple-100 to-amber-100 overflow-hidden flex flex-col items-center justify-center p-3 text-center border border-pink-200/50">
                      <ShoppingBag size={28} className="text-pink-600 mb-1" />
                      <span className="text-xs font-black text-slate-900">NEW SUMMER DROP 🔥</span>
                      <span className="text-[10px] text-slate-600 mt-0.5 font-medium">Comment &quot;{playgroundKeyword}&quot; for 30% OFF!</span>
                    </div>

                    <div className="flex items-center justify-between pt-2 px-1 text-slate-700">
                      <div className="flex items-center gap-3">
                        <Heart size={14} className="text-rose-500 fill-rose-500" />
                        <MessageCircle size={14} className="text-slate-700" />
                        <Send size={14} className="text-slate-700" />
                      </div>
                      <span className="text-[10px] font-bold text-slate-500">1,248 likes</span>
                    </div>
                  </div>

                  {/* Comment Stream Area */}
                  <div className="space-y-2 my-auto">
                    {simStep === 0 && (
                      <div className="text-center py-4 px-2">
                        <div className="w-10 h-10 rounded-full bg-pink-50 text-pink-600 flex items-center justify-center mx-auto mb-2">
                          <MessageCircle size={18} />
                        </div>
                        <p className="text-xs font-bold text-slate-700">Ready to test!</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">Click &quot;Simulate DM&quot; to see comment automation in action.</p>
                      </div>
                    )}

                    {/* Customer Comment Bubble */}
                    {simStep >= 1 && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-start gap-2 bg-white p-2 rounded-xl border border-slate-200/70 shadow-2xs"
                      >
                        <div className="w-6 h-6 rounded-full bg-slate-800 text-white text-[9px] font-bold flex items-center justify-center shrink-0">
                          AK
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-extrabold text-slate-900">alex_k</span>
                            <span className="text-[9px] text-slate-400">Just now</span>
                          </div>
                          <p className="text-xs font-bold text-slate-800 mt-0.5">
                            {typedComment} <span className="text-pink-600">🔥</span>
                          </p>
                        </div>
                        <Heart size={12} className="text-slate-300 hover:text-rose-500 mt-1" />
                      </motion.div>
                    )}

                    {/* Wapzio Bot Public Reply */}
                    {simStep >= 2 && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-start gap-2 bg-pink-50/70 p-2 rounded-xl border border-pink-200/60 shadow-2xs ml-4"
                      >
                        <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-pink-500 to-purple-600 text-white text-[9px] font-bold flex items-center justify-center shrink-0">
                          W
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-extrabold text-slate-900">wapzio_store</span>
                            <span className="text-[9px] px-1 bg-pink-200/60 text-pink-800 rounded font-bold">Bot</span>
                          </div>
                          <p className="text-[11px] font-medium text-slate-700 mt-0.5">
                            @alex_k check your DM inbox! Sent you the discount code 📥✨
                          </p>
                        </div>
                        <Heart size={12} className="text-rose-500 fill-rose-500 mt-1" />
                      </motion.div>
                    )}
                  </div>

                  {/* Bottom DM Toast Popup */}
                  <AnimatePresence>
                    {simStep >= 3 && (
                      <motion.div
                        initial={{ opacity: 0, y: 40, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 40 }}
                        className="bg-white rounded-2xl border border-pink-200 p-3 shadow-xl shadow-pink-500/15"
                      >
                        <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                          <span className="text-[10px] font-black text-pink-600 flex items-center gap-1">
                            <Send size={10} />
                            Direct Message Sent
                          </span>
                          <span className="text-[9px] text-slate-400 font-semibold">1s ago</span>
                        </div>
                        <p className="text-[11px] text-slate-700 font-medium my-2 leading-relaxed">
                          {getDmResponseText()}
                        </p>
                        <div className="p-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white text-center text-xs font-black shadow-md cursor-pointer hover:opacity-95 transition-opacity">
                          CLAIM 30% OFF →
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                </div>
              </div>
            </div>
            </ScrollReveal>
          </div>

        </div>

      </div>
    </section>
  );
}

