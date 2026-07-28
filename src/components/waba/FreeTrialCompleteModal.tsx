/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import { Dialog, DialogContent } from "@/src/elements/ui/dialog";
import { Button } from "@/src/elements/ui/button";
import { CreditCard, Rocket, ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/src/constants";

interface FreeTrialCompleteModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function FreeTrialCompleteModal({ open, onOpenChange }: FreeTrialCompleteModalProps) {
  const router = useRouter();

  const handleUpgrade = () => {
    onOpenChange(false);
    router.push(ROUTES.BillingPlans);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden rounded-3xl border-none shadow-2xl bg-white dark:bg-(--card-color)">
        {/* Top Header Banner with Rocket */}
        <div className="bg-emerald-600 dark:bg-emerald-700 py-8 px-6 flex items-center justify-center relative">
          <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-lg transform transition-transform hover:scale-105">
            <Rocket size={42} className="text-emerald-600" strokeWidth={1.75} />
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 text-center space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Free Trial Complete
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 font-medium leading-relaxed max-w-sm mx-auto">
              Your free trial has ended. To continue using all premium features of{" "}
              <span className="font-bold text-emerald-600 dark:text-emerald-400">Wapzio</span>, please choose a subscription plan.
            </p>
          </div>

          {/* Info Card */}
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 rounded-2xl p-4 flex items-start gap-3.5 text-start">
            <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 shrink-0 mt-0.5">
              <ShieldAlert size={22} />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-bold text-slate-800 dark:text-white">Full Access Restricted</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Unlock all features to grow your business.
              </p>
            </div>
          </div>

          {/* Upgrade CTA */}
          <Button
            onClick={handleUpgrade}
            className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base rounded-xl shadow-lg shadow-emerald-600/25 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <CreditCard size={18} />
            Upgrade to Premium
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
