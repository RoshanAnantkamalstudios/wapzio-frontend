"use client";

import React from "react";
import {
  ShieldCheck,
  Phone,
  MoreVertical,
  Search,
  CheckCheck,
  Sparkles,
  Bot,
  Zap,
  Send,
  Paperclip,
  Smile,
} from "lucide-react";

export default function WhatsAppHeroMockup() {
  return (
    <div className="w-full max-w-[384px] xl:max-w-[400px] rounded-2xl sm:rounded-3xl shadow-2xl shadow-emerald-950/15 border border-slate-200/90 bg-white overflow-hidden text-left font-sans select-none">
      
      {/* ── macOS Window Header Bar ── */}
      <div className="bg-slate-100/95 px-3.5 py-2 border-b border-slate-200/80 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F56] border border-[#E0443E]/50" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E] border border-[#DEA123]/50" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#27C93F] border border-[#1AAB29]/50" />
          <span className="hidden sm:inline-block ml-2 text-[11px] font-semibold text-slate-500">
            Wapzio Cloud API
          </span>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-100/80 border border-emerald-300/80 text-emerald-900 text-[10px] sm:text-[11px] font-bold shadow-2xs">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
          <span>Official Cloud API</span>
        </div>
      </div>

      {/* ── Official WhatsApp Chat Top Bar ── */}
      <div className="bg-[#075E54] text-white px-3.5 sm:px-4 py-2.5 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2.5">
          {/* Avatar with Online Status */}
          <div className="relative">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-emerald-600 to-teal-800 border-2 border-emerald-300/40 flex items-center justify-center font-black text-xs sm:text-sm text-white shadow-inner">
              WZ
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#25D366] border-2 border-[#075E54]" />
          </div>

          {/* Business Info */}
          <div>
            <div className="flex items-center gap-1.5">
              <h4 className="text-sm font-bold text-white tracking-wide">
                Wapzio
              </h4>
              <span className="w-3.5 h-3.5 rounded-full bg-[#25D366] flex items-center justify-center text-white text-[9px] font-black">
                ✓
              </span>
            </div>
            <p className="text-[10px] sm:text-[11px] text-emerald-100/90 font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#25D366] animate-pulse" />
              Official Business Account • Online
            </p>
          </div>
        </div>

        {/* Action Icons */}
        <div className="flex items-center gap-2 text-emerald-100">
          <button
            type="button"
            className="p-1 hover:bg-white/10 rounded-full transition-colors cursor-pointer"
            title="Search chat"
          >
            <Search size={15} />
          </button>
          <button
            type="button"
            className="p-1 hover:bg-white/10 rounded-full transition-colors cursor-pointer"
            title="Call"
          >
            <Phone size={15} />
          </button>
          <button
            type="button"
            className="p-1 hover:bg-white/10 rounded-full transition-colors cursor-pointer"
            title="Options"
          >
            <MoreVertical size={15} />
          </button>
        </div>
      </div>

      {/* ── WhatsApp Chat Wallpaper & Messages ── */}
      <div
        className="p-3 sm:p-4 space-y-2.5 flex flex-col justify-end"
        style={{
          backgroundColor: "#EFEAE2",
          backgroundImage:
            "radial-gradient(#00000008 1px, transparent 1px), radial-gradient(#00000008 1px, #EFEAE2 1px)",
          backgroundSize: "20px 20px",
          backgroundPosition: "0 0, 10px 10px",
        }}
      >
        {/* Date / Security Notice Pill */}
        <div className="flex justify-center">
          <span className="bg-white/90 backdrop-blur-xs text-slate-600 text-[10px] font-semibold px-2.5 py-0.5 rounded-md shadow-2xs border border-slate-200/60 flex items-center gap-1">
            🔒 End-to-end encrypted with Meta WhatsApp Cloud API
          </span>
        </div>

        {/* Message 1: Customer Inbound (Left Bubble) */}
        <div className="flex justify-start">
          <div className="max-w-[85%] sm:max-w-[78%] bg-white text-slate-800 rounded-xl rounded-tl-xs px-3 py-2 shadow-xs border border-slate-200/40 text-left">
            <p className="text-xs sm:text-[13px] leading-snug text-slate-800">
              Hi! Can we automate sales & support on WhatsApp?
            </p>
            <div className="flex justify-end items-center gap-1 mt-0.5 text-[9px] text-slate-400 font-medium">
              <span>10:32 AM</span>
            </div>
          </div>
        </div>

        {/* Message 2: Automated Bot Response (Right Bubble) */}
        <div className="flex justify-end">
          <div className="max-w-[90%] sm:max-w-[82%] bg-[#D9FDD3] text-slate-900 rounded-xl rounded-tr-xs px-3 py-2 shadow-xs border border-emerald-200/40 text-left">
            <div className="flex items-center gap-1 text-emerald-800 text-[10px] font-bold mb-0.5">
              <Bot size={12} className="text-emerald-700" />
              <span>Wapzio Auto-Assistant</span>
            </div>
            <p className="text-xs sm:text-[13px] leading-snug text-slate-900">
              Hello Alex! 👋 Yes! Connect your WhatsApp number to Meta Cloud API with shared team inbox & 24/7 AI bots.
            </p>
            <div className="flex justify-end items-center gap-1 mt-1 text-[9px] text-slate-500 font-medium">
              <span>10:32 AM</span>
              <CheckCheck size={12} className="text-[#53BDEB]" />
            </div>
          </div>
        </div>

        {/* Message 3: Rich Quick Action Card (Right Bubble) */}
        <div className="flex justify-end">
          <div className="w-full max-w-[90%] sm:max-w-[82%] bg-[#D9FDD3] text-slate-900 rounded-xl rounded-tr-xs overflow-hidden shadow-xs border border-emerald-200/60">
            <div className="p-2.5 bg-white/70 backdrop-blur-xs border-b border-emerald-100/90 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-emerald-600 text-white flex items-center justify-center text-xs font-black shrink-0">
                  <Zap size={13} />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-900 leading-tight">
                    WhatsApp Enterprise Suite
                  </h5>
                  <p className="text-[10px] text-slate-500">
                    Team Inbox &bull; AI Bot &bull; Broadcasts
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Action Button */}
            <div className="bg-[#E7FCE3]/90">
              <button
                type="button"
                className="w-full py-1.5 px-3 text-xs font-bold text-[#00A884] hover:bg-emerald-100/80 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles size={12} />
                <span>🚀 Launch Free Trial</span>
              </button>
            </div>

            <div className="flex justify-end items-center gap-1 px-2 py-0.5 text-[9px] text-slate-500 font-medium">
              <span>10:33 AM</span>
              <CheckCheck size={12} className="text-[#53BDEB]" />
            </div>
          </div>
        </div>
      </div>

      {/* ── WhatsApp Bottom Input Bar ── */}
      <div className="bg-[#F0F2F5] px-3 sm:px-3.5 py-2 border-t border-slate-200/80 flex items-center gap-2">
        <button
          type="button"
          className="text-slate-500 hover:text-slate-700 p-0.5 transition-colors cursor-pointer"
          title="Emojis"
        >
          <Smile size={18} />
        </button>
        <button
          type="button"
          className="text-slate-500 hover:text-slate-700 p-0.5 transition-colors cursor-pointer"
          title="Attach file"
        >
          <Paperclip size={16} />
        </button>
        <div className="flex-1 bg-white border border-slate-200/80 rounded-lg px-3 py-1 text-xs text-slate-400 font-normal">
          Type a message...
        </div>
        <div className="w-7 h-7 rounded-full bg-[#00A884] text-white flex items-center justify-center shadow-xs cursor-pointer hover:bg-[#075E54] transition-colors">
          <Send size={12} className="ml-0.5" />
        </div>
      </div>

    </div>
  );
}
