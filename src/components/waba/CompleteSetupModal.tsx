/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import { Dialog, DialogContent } from "@/src/elements/ui/dialog";
import { Button } from "@/src/elements/ui/button";
import { CheckCircle2, CircleDot, Facebook, Rocket, Sparkles, X } from "lucide-react";

interface CompleteSetupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onContinueFacebook: () => void;
}

export default function CompleteSetupModal({ open, onOpenChange, onContinueFacebook }: CompleteSetupModalProps) {
  const handleFacebookClick = () => {
    onOpenChange(false);
    onContinueFacebook();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden rounded-3xl border-none shadow-2xl bg-white dark:bg-(--card-color)">
        {/* Header with Rocket Icon */}
        <div className="bg-linear-to-br from-primary via-primary/95 to-primary py-8 px-6 flex items-center justify-center relative">
          <div className="w-18 h-18 bg-white/20 backdrop-blur-md rounded-2xl border border-white/30 flex items-center justify-center shadow-lg">
            <Rocket size={38} className="text-white" strokeWidth={1.75} />
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 text-center space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-300 text-xs font-bold border border-amber-200 dark:border-amber-700/50">
              <Sparkles size={13} />
              Setup Required to Unlock Trial
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight pt-1">
              Complete Setup Process First
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed max-w-sm mx-auto">
              Please apply for WhatsApp Business API and connect your number to activate your{" "}
              <span className="font-bold text-primary">7-Day Free Trial</span>.
            </p>
          </div>

          {/* Checklist Preview */}
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 rounded-2xl p-4 text-start space-y-2.5">
            <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <CircleDot size={16} className="text-primary shrink-0" />
              <span>Step 1: Apply for WhatsApp Business API</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-400 dark:text-slate-500">
              <CheckCircle2 size={16} className="shrink-0" />
              <span>Step 2: Connect your WhatsApp number</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-400 dark:text-slate-500">
              <CheckCircle2 size={16} className="shrink-0" />
              <span>Step 3: Send your first message</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5">
            <Button
              onClick={handleFacebookClick}
              className="w-full h-12 bg-[#1877F2] hover:bg-[#166FE5] text-white font-bold text-sm rounded-xl shadow-lg active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Facebook size={18} />
              Continue With Facebook (Step 1)
            </Button>
            <Button
              onClick={() => onOpenChange(false)}
              className="w-full h-10 bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 font-semibold text-xs rounded-xl"
            >
              I&apos;ll do this later
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
