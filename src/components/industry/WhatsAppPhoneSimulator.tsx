"use client";

import React, { useState, useEffect, useRef } from "react";
import { Check, CheckCheck, Phone, Video, MoreVertical, ChevronLeft, Mic, Camera, Paperclip, Smile, X, Play, RotateCcw } from "lucide-react";

export interface InteractiveListOption {
  id: string;
  title: string;
  subtitle?: string;
  price?: string;
}

export interface InteractiveStep {
  stepIndex: number;
  triggerKeyword?: string;
  botMessage: {
    greeting?: string;
    text: string;
    footerText?: string;
    listButtonText: string;
  };
  listModal: {
    title: string;
    options: InteractiveListOption[];
  };
}

export interface PhoneSimulatorFlow {
  triggerKeyword: string;
  businessName: string;
  businessAvatar: string;
  verifiedBadge?: boolean;
  steps: InteractiveStep[];
  finalSummary: {
    title: string;
    subtitle: string;
    details: Array<{ label: string; value: string }>;
    totalAmount: string;
    actionButtonText: string;
    confirmationText: string;
  };
}

interface MessageHistoryItem {
  id: string;
  sender: "user" | "bot";
  text?: string;
  subtitle?: string;
  time: string;
  isListPrompt?: boolean;
  stepIndex?: number;
  listButtonText?: string;
  isFinalCard?: boolean;
  isConfirmed?: boolean;
}

export default function WhatsAppPhoneSimulator({ flow }: { flow: PhoneSimulatorFlow }) {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isSheetOpen, setIsSheetOpen] = useState<boolean>(false);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [messages, setMessages] = useState<MessageHistoryItem[]>([]);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  const [clockTime, setClockTime] = useState<string>("11:00");
  const [msgTime, setMsgTime] = useState<string>("11:00 am");

  // Keep real-time clock updated every second
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const hours = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, "0");
      const h12 = hours % 12 || 12;
      const ampm = hours >= 12 ? "pm" : "am";
      setClockTime(`${h12}:${minutes}`);
      setMsgTime(`${h12}:${minutes} ${ampm}`);
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  // Initialize with trigger message + first bot greeting
  const resetFlow = (autoStart = true) => {
    setIsPlaying(autoStart);
    setIsSheetOpen(false);
    setSelectedOptionId(null);
    setIsTyping(false);
    setCurrentStep(0);
    setIsCompleted(false);

    const now = new Date();
    const hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const h12 = hours % 12 || 12;
    const ampm = hours >= 12 ? "pm" : "am";
    const currentFormatted = `${h12}:${minutes} ${ampm}`;

    const firstStep = flow.steps[0];
    setMessages([
      {
        id: "msg-trigger",
        sender: "user",
        text: flow.triggerKeyword,
        time: currentFormatted,
      },
      {
        id: "msg-bot-0",
        sender: "bot",
        text: firstStep.botMessage.text,
        subtitle: firstStep.botMessage.greeting,
        time: currentFormatted,
        isListPrompt: true,
        stepIndex: 0,
        listButtonText: firstStep.botMessage.listButtonText,
      },
    ]);
  };

  useEffect(() => {
    resetFlow(true);
  }, [flow]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, isSheetOpen]);

  // Handle user selecting an option from list bottom sheet
  const handleSelectOption = (option: InteractiveListOption) => {
    setSelectedOptionId(option.id);

    setTimeout(() => {
      setIsSheetOpen(false);
      setSelectedOptionId(null);

      // Add user selection bubble
      const userMsg: MessageHistoryItem = {
        id: `user-sel-${Date.now()}`,
        sender: "user",
        text: option.title,
        subtitle: option.subtitle || (option.price ? `₹${option.price}` : undefined),
        time: "10:58 am",
      };

      setMessages((prev) => [...prev, userMsg]);
      setIsTyping(true);

      const nextStepIdx = currentStep + 1;

      setTimeout(() => {
        setIsTyping(false);

        if (nextStepIdx < flow.steps.length) {
          const nextStep = flow.steps[nextStepIdx];
          setCurrentStep(nextStepIdx);

          setMessages((prev) => [
            ...prev,
            {
              id: `bot-step-${nextStepIdx}-${Date.now()}`,
              sender: "bot",
              text: nextStep.botMessage.text,
              subtitle: nextStep.botMessage.greeting,
              time: "10:58 am",
              isListPrompt: true,
              stepIndex: nextStepIdx,
              listButtonText: nextStep.botMessage.listButtonText,
            },
          ]);
        } else {
          // Final Order Confirmation Card & Payment
          setIsCompleted(true);
          setMessages((prev) => [
            ...prev,
            {
              id: `bot-final-card-${Date.now()}`,
              sender: "bot",
              isFinalCard: true,
              time: "10:59 am",
            },
            {
              id: `bot-confirmed-${Date.now()}`,
              sender: "bot",
              isConfirmed: true,
              text: flow.finalSummary.confirmationText,
              time: "10:59 am",
            },
          ]);
        }
      }, 700);
    }, 350);
  };

  // Auto-play feature to demonstrate the full video flow with seamless loop
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying && !isCompleted) {
      if (!isSheetOpen && !isTyping) {
        timer = setTimeout(() => {
          setIsSheetOpen(true);
        }, 900);
      } else if (isSheetOpen && !isTyping) {
        const currentStepObj = flow.steps[currentStep];
        if (currentStepObj && currentStepObj.listModal.options.length > 0) {
          const firstOpt = currentStepObj.listModal.options[0];
          timer = setTimeout(() => {
            handleSelectOption(firstOpt);
          }, 1100);
        }
      }
    } else if (isPlaying && isCompleted) {
      // Loop: restart the flow after 4.5 seconds
      timer = setTimeout(() => {
        resetFlow(true);
      }, 4500);
    }
    return () => clearTimeout(timer);
  }, [isPlaying, isSheetOpen, isTyping, currentStep, isCompleted]);

  const activeStepObj = flow.steps[currentStep] || flow.steps[0];

  return (
    <div className="flex flex-col items-center w-full">
      {/* Authentic iPhone 16 Chassis with Hardware Buttons */}
      <div className="relative w-full max-w-[340px] sm:max-w-[360px] aspect-[9/16] max-h-[580px] rounded-[52px] bg-[#1a1a1e] p-[7px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8),0_0_30px_rgba(16,185,129,0.15)] border-[2.5px] border-[#2c2c30] ring-1 ring-white/20 select-none">
        
        {/* Left Hardware Buttons (Action Button & Volume Rockers) */}
        <div className="absolute -left-[5px] top-[90px] w-[3px] h-6 bg-[#3a3a40] rounded-l-xs border-l border-white/20" />
        <div className="absolute -left-[5px] top-[128px] w-[3px] h-11 bg-[#3a3a40] rounded-l-xs border-l border-white/20" />
        <div className="absolute -left-[5px] top-[182px] w-[3px] h-11 bg-[#3a3a40] rounded-l-xs border-l border-white/20" />

        {/* Right Hardware Buttons (Side Power Button & iPhone 16 Camera Control Button) */}
        <div className="absolute -right-[5px] top-[135px] w-[3px] h-14 bg-[#3a3a40] rounded-r-xs border-r border-white/20" />
        <div className="absolute -right-[5px] top-[235px] w-[3px] h-16 bg-[#25252a] rounded-r-xs border-r border-[#40404a]" title="iPhone 16 Camera Control" />

        {/* Phone Screen Container with iPhone Ultra-Thin Uniform Bezel */}
        <div className="relative w-full h-full bg-[#EFEAE2] rounded-[45px] overflow-hidden flex flex-col justify-between shadow-inner">
          
          {/* Top Status Bar (Real-time Clock, Dynamic Island, 5G, Battery) */}
          <div className="bg-[#005D4B] text-white px-5 pt-2.5 pb-1 flex items-center justify-between text-[11px] font-semibold tracking-tight z-20">
            {/* Left Status Time */}
            <span className="tabular-nums font-bold tracking-tight text-[11.5px] pl-1">{clockTime}</span>
            
            {/* Real iPhone 16 Dynamic Island */}
            <div className="w-[98px] h-[25px] bg-black rounded-full flex items-center justify-between px-2.5 shadow-md">
              {/* True Camera Lens */}
              <div className="w-2.5 h-2.5 rounded-full bg-[#0a0f1d] border border-slate-800 flex items-center justify-center relative">
                <div className="w-1 h-1 rounded-full bg-blue-950/90" />
              </div>
              {/* FaceID / Proximity Sensor */}
              <div className="w-2 h-2 rounded-full bg-[#0d0d0d]" />
            </div>

            {/* Right Status Indicators (Cellular, 5G, Battery) */}
            <div className="flex items-center gap-1.5 text-[9.5px] pr-1">
              {/* Cellular Bars SVG */}
              <div className="flex items-end gap-[1.5px] h-2.5">
                <div className="w-[2.5px] h-1 bg-white rounded-2xs" />
                <div className="w-[2.5px] h-1.5 bg-white rounded-2xs" />
                <div className="w-[2.5px] h-2 bg-white rounded-2xs" />
                <div className="w-[2.5px] h-2.5 bg-white rounded-2xs" />
              </div>
              <span className="font-bold text-[9px]">5G</span>
              {/* Battery Icon */}
              <div className="flex items-center">
                <div className="w-4.5 h-2.5 rounded-[3px] border border-white/90 p-[1px] flex items-center">
                  <div className="w-full h-full bg-white rounded-[1.5px]" />
                </div>
                <div className="w-[1.5px] h-1 bg-white/90 rounded-r-[1px] -ml-[0.5px]" />
              </div>
            </div>
          </div>

          {/* WhatsApp Brand Header */}
          <div className="bg-[#005D4B] text-white px-2.5 py-2 flex items-center justify-between shadow-md z-20 border-b border-[#004d3e]">
            <div className="flex items-center gap-1.5">
              <ChevronLeft className="w-4 h-4 -ml-1 text-emerald-100 cursor-pointer" />
              <div className="relative">
                <div className="w-8 h-8 rounded-full bg-white/20 border border-white/30 flex items-center justify-center text-sm font-bold overflow-hidden shadow-sm">
                  {flow.businessAvatar}
                </div>
              </div>
              <div className="leading-tight">
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold tracking-tight text-white">{flow.businessName}</span>
                  <span className="w-3.5 h-3.5 rounded-full bg-emerald-400 text-[#005D4B] flex items-center justify-center text-[9px] font-black">
                    ✓
                  </span>
                </div>
                <div className="text-[9.5px] text-emerald-200/90 flex items-center gap-1 font-medium">
                  {isTyping ? (
                    <span className="text-emerald-100 font-semibold animate-pulse">typing...</span>
                  ) : (
                    <span>Verified Official Account</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-emerald-100">
              <Video className="w-3.5 h-3.5 cursor-pointer hover:text-white" />
              <Phone className="w-3 h-3 cursor-pointer hover:text-white" />
              <MoreVertical className="w-3.5 h-3.5 cursor-pointer hover:text-white" />
            </div>
          </div>

          {/* WhatsApp Chat Messages Stream */}
          <div
            ref={chatScrollRef}
            className="flex-1 p-2.5 overflow-y-auto space-y-2 bg-[#EFEAE2] text-xs select-none [&::-webkit-scrollbar]:hidden [scrollbar-width:none] [-ms-overflow-style:none]"
            style={{
              backgroundImage: `radial-gradient(#d1c7b7 0.75px, transparent 0.75px)`,
              backgroundSize: "16px 16px",
            }}
          >
            {/* Date Pill: TODAY */}
            <div className="text-center my-1.5">
              <span className="bg-white/80 backdrop-blur-xs text-slate-600 text-[10px] font-bold px-3 py-0.5 rounded-md shadow-xs uppercase tracking-wider">
                TODAY
              </span>
            </div>

            {/* Render Message History */}
            {messages.map((msg) => {
              if (msg.sender === "user") {
                return (
                  <div key={msg.id} className="flex justify-end animate-in fade-in slide-in-from-bottom-1 duration-200">
                    <div className="bg-[#DCF8C6] text-slate-900 px-3 py-2 rounded-2xl rounded-tr-none max-w-[85%] shadow-sm border border-emerald-200/60">
                      <p className="font-semibold text-xs leading-snug">{msg.text}</p>
                      {msg.subtitle && (
                        <p className="text-[10px] text-slate-600 mt-0.5">{msg.subtitle}</p>
                      )}
                      <div className="flex items-center justify-end gap-1 text-[9px] text-slate-500 mt-0.5">
                        <span>{msg.time}</span>
                        <CheckCheck className="w-3 h-3 text-blue-500" />
                      </div>
                    </div>
                  </div>
                );
              }

              if (msg.isFinalCard) {
                return (
                  <div key={msg.id} className="flex justify-start animate-in fade-in duration-300">
                    <div className="bg-white text-slate-900 p-3.5 rounded-2xl rounded-tl-none max-w-[92%] shadow-md border border-slate-200/80">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-1.5 mb-2">
                        <span className="font-bold text-xs text-slate-900">{flow.finalSummary.title}</span>
                        <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded">Verified</span>
                      </div>
                      <p className="text-[10.5px] text-slate-600 font-medium mb-2">{flow.finalSummary.subtitle}</p>
                      
                      <div className="bg-slate-50 rounded-lg p-2 space-y-1 mb-2.5 text-[10px]">
                        {flow.finalSummary.details.map((d, i) => (
                          <div key={i} className="flex items-center justify-between text-slate-600">
                            <span>{d.label}:</span>
                            <span className="font-semibold text-slate-800">{d.value}</span>
                          </div>
                        ))}
                        <div className="pt-1.5 border-t border-slate-200 flex items-center justify-between font-bold text-xs text-emerald-700">
                          <span>Total Amount:</span>
                          <span>{flow.finalSummary.totalAmount}</span>
                        </div>
                      </div>

                      <button className="w-full py-2 px-3 bg-[#00A884] hover:bg-[#008f70] text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-sm transition-colors">
                        <Check className="w-3.5 h-3.5" />
                        <span>{flow.finalSummary.actionButtonText}</span>
                      </button>

                      <div className="text-[9px] text-slate-400 text-right mt-1.5">{msg.time}</div>
                    </div>
                  </div>
                );
              }

              if (msg.isConfirmed) {
                return (
                  <div key={msg.id} className="flex justify-start animate-in fade-in duration-300">
                    <div className="bg-emerald-50 border border-emerald-300 text-emerald-950 p-3 rounded-2xl rounded-tl-none max-w-[92%] shadow-sm">
                      <div className="text-[11px] font-semibold leading-relaxed">
                        {msg.text}
                      </div>
                      <div className="text-[9px] text-emerald-700 font-bold text-right mt-1">{msg.time} • Live Sync</div>
                    </div>
                  </div>
                );
              }

              // Bot Message with Interactive List Button
              return (
                <div key={msg.id} className="flex justify-start animate-in fade-in slide-in-from-bottom-1 duration-200">
                  <div className="bg-white text-slate-900 p-3 rounded-2xl rounded-tl-none max-w-[92%] shadow-sm border border-slate-200/80">
                    {msg.subtitle && (
                      <p className="font-bold text-[#005D4B] text-xs mb-1">{msg.subtitle}</p>
                    )}
                    <p className="text-[11px] text-slate-800 leading-snug whitespace-pre-line">{msg.text}</p>
                    
                    {msg.isListPrompt && (
                      <div className="mt-2.5 pt-2 border-t border-slate-100">
                        <p className="text-[10px] text-slate-400 italic mb-2">
                          Send {flow.triggerKeyword} anytime to return to this menu
                        </p>
                        
                        {/* The Signature WhatsApp Interactive List Message Button */}
                        <button
                          onClick={() => setIsSheetOpen(true)}
                          className="w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-[#00A884] font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer active:scale-95"
                        >
                          <span className="text-sm font-bold">☰</span>
                          <span>{msg.listButtonText || "Select an option"}</span>
                        </button>
                      </div>
                    )}

                    <div className="text-[9px] text-slate-400 text-right mt-1.5">{msg.time}</div>
                  </div>
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white text-slate-500 px-3.5 py-2 rounded-2xl rounded-tl-none shadow-xs border border-slate-200 flex items-center gap-1.5 text-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}
          </div>

          {/* Interactive Bottom Sheet (Solid Opaque Backdrop & High Contrast Card) */}
          {isSheetOpen && activeStepObj && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-xs z-30 flex flex-col justify-end transition-opacity duration-200 animate-in fade-in">
              <div className="bg-white rounded-t-[30px] max-h-[80%] p-4 shadow-2xl border-t border-slate-200 flex flex-col justify-between animate-in slide-in-from-bottom-6 duration-300 relative z-40">
                
                {/* Modal Title & Close Button */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <span className="font-extrabold text-xs text-slate-900">{activeStepObj.listModal.title}</span>
                  <button
                    onClick={() => setIsSheetOpen(false)}
                    className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Radio Options List */}
                <div className="overflow-y-auto py-2 space-y-2 max-h-[220px] [&::-webkit-scrollbar]:hidden [scrollbar-width:none] [-ms-overflow-style:none]">
                  {activeStepObj.listModal.options.map((opt) => {
                    const isSelected = selectedOptionId === opt.id;
                    return (
                      <div
                        key={opt.id}
                        onClick={() => handleSelectOption(opt)}
                        className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all bg-white ${
                          isSelected
                            ? "bg-emerald-50/90 border-emerald-500 shadow-sm text-emerald-950"
                            : "hover:bg-slate-50 border-slate-200 text-slate-800"
                        }`}
                      >
                        <div className="leading-tight">
                          <div className="font-bold text-xs text-slate-900">{opt.title}</div>
                          {opt.subtitle && (
                            <div className="text-[10.5px] text-slate-500 mt-0.5">{opt.subtitle}</div>
                          )}
                          {opt.price && (
                            <div className="text-[10.5px] font-semibold text-emerald-700 mt-0.5">₹{opt.price}</div>
                          )}
                        </div>

                        {/* WhatsApp Native Radio Dot */}
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors shrink-0 ml-2 ${
                            isSelected ? "border-emerald-600 bg-emerald-600" : "border-slate-300 bg-white"
                          }`}
                        >
                          {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="text-center pt-2 text-[10px] text-slate-400">
                  Tap any item to select and proceed
                </div>
              </div>
            </div>
          )}

          {/* WhatsApp Bottom Input Bar & iOS Home Indicator */}
          <div className="bg-[#F0F2F5] px-2 pt-2 pb-1.5 flex flex-col border-t border-slate-200/80 z-20">
            <div className="flex items-center gap-1.5">
              <div className="flex-1 bg-white rounded-full px-3 py-1.5 flex items-center gap-2 border border-slate-200 shadow-xs">
                <Smile className="w-4 h-4 text-slate-400 cursor-pointer" />
                <span className="text-[11px] text-slate-400 flex-1">Message</span>
                <Paperclip className="w-4 h-4 text-slate-400 cursor-pointer" />
                <Camera className="w-4 h-4 text-slate-400 cursor-pointer" />
              </div>
              <div className="w-8 h-8 rounded-full bg-[#00A884] flex items-center justify-center text-white shadow-sm cursor-pointer hover:bg-[#008f70]">
                <Mic className="w-4 h-4" />
              </div>
            </div>
            {/* iPhone 16 Bottom Home Indicator Bar */}
            <div className="w-28 h-1 bg-slate-800/80 rounded-full mx-auto mt-2 mb-0.5" />
          </div>

        </div>
      </div>
    </div>
  );
}
