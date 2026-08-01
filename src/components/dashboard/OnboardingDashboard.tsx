/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import ApplyWabaModal from "@/src/components/waba/ApplyWabaModal";
import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import { useAppSelector } from "@/src/redux/hooks";
import { getUrlWithBasePath } from "@/src/utils";
import { ArrowRight, Bot, CheckCircle2, Clock, LayoutTemplate, Lock, MessageSquare, PlayCircle, Rocket, ShieldCheck, ShoppingBag, Sparkles, Users, Zap } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useOnboardingSteps } from "@/src/hooks/useOnboardingSteps";
import { useTrialStatus } from "@/src/hooks/useTrialStatus";
import { cn } from "@/src/lib/utils";
import FreeTrialCompleteModal from "@/src/components/waba/FreeTrialCompleteModal";
import SetupStepper from "./SetupStepper";

const OnboardingDashboard = () => {
  const { t } = useTranslation();
  const router = useRouter();

  const [applyOpen, setApplyOpen] = useState(false);
  const [playIntro, setPlayIntro] = useState(false);
  const [playWalkthrough, setPlayWalkthrough] = useState(false);

  const { user } = useAppSelector((state) => state.auth);
  const { setting } = useAppSelector((state: any) => state.setting);
  const videoUrl = setting?.onboarding_video_url;

  const trialStatus = useTrialStatus();
  const { isTrialExpired, hasPaid, formattedTimeLeft } = trialStatus;
  const { steps, completedCount, totalSteps, progress } = useOnboardingSteps();
  const applyDone = !!steps[0]?.done;
  // Expired-trial modal opens off derived state (no effect), and stays closed once dismissed.
  const [trialModalDismissed, setTrialModalDismissed] = useState(false);
  const trialCompleteModalOpen = isTrialExpired && !hasPaid && !trialModalDismissed;

  const firstName = user?.name?.split(" ")[0] || t("partner");

  const openApply = () => setApplyOpen(true);
  const goMigrate = () => router.push(`${ROUTES.WABAConnection}?tab=manual`);

  // Step definitions + live state now live in SetupStepper / useOnboardingSteps.

  // "Show available things in our platform" — feature showcase.
  const features = [
    { title: t("broadcast_campaigns", "Broadcast Campaigns"), desc: t("onb_feat_broadcast", "Reach thousands with bulk WhatsApp campaigns."), icon: <Rocket size={20} />, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-500/10", path: ROUTES.MessageCampaigns },
    { title: t("automation_builder", "Automation Builder"), desc: t("onb_feat_automation", "Design no-code chatbot flows and auto-replies."), icon: <Bot size={20} />, color: "text-violet-500", bg: "bg-violet-50 dark:bg-violet-500/10", path: ROUTES.BotFlow },
    { title: t("message_templates", "Message Templates"), desc: t("onb_feat_templates", "Create and manage approved WhatsApp templates."), icon: <LayoutTemplate size={20} />, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-500/10", path: ROUTES.MessageTemplates },
    { title: t("live_chat", "Live Chat"), desc: t("onb_feat_livechat", "Handle customer conversations from one shared inbox."), icon: <MessageSquare size={20} />, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-500/10", path: ROUTES.WAChat },
    { title: t("agents_label", "Agents"), desc: t("onb_feat_agents", "Add teammates and route chats to the right agent."), icon: <Users size={20} />, color: "text-pink-500", bg: "bg-pink-50 dark:bg-pink-500/10", path: ROUTES.Agents },
    { title: t("catalog", "Catalog"), desc: t("onb_feat_catalog", "Sell products and take orders right inside WhatsApp."), icon: <ShoppingBag size={20} />, color: "text-cyan-500", bg: "bg-cyan-50 dark:bg-cyan-500/10", path: ROUTES.Catalogues },
  ];

  return (
    <div className="p-4 pt-0! sm:p-8 space-y-6 bg-(--page-body-bg) min-h-screen dark:bg-(--dark-body)">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-primary via-primary/95 to-primary p-6 sm:p-8 text-white shadow-2xl shadow-primary/30">
        <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full -mr-24 -mt-24 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-56 h-56 bg-emerald-300/20 rounded-full -mb-24 blur-3xl" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 backdrop-blur-md">
              <span className={cn("w-2 h-2 rounded-full animate-pulse", applyDone ? "bg-emerald-300" : "bg-amber-300")} />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">
                {applyDone ? t("onb_status_setup", "API Connected · Setup in progress") : t("onb_status_pending", "API Status · Pending")}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold leading-tight flex flex-wrap items-center gap-x-2 text-white">
              <span className="whitespace-nowrap">{t("onb_welcome", "Hey")}</span>
              <span className="capitalize">{firstName},</span>
              <span className="whitespace-nowrap">{t("onb_welcome_to", "welcome to Wapzio!")}</span>
              <Image src={getUrlWithBasePath("/assets/images/greeting.gif")} alt="greeting" width={40} height={40} className="w-8 h-8 sm:w-10 sm:h-10 object-contain" unoptimized />
            </h2>
            <p className="text-sm sm:text-base text-white/90 font-medium leading-relaxed">
              {applyDone
                ? t("onb_hero_desc_setup", "Your WhatsApp Business API is connected. Finish the remaining setup steps below to unlock your full dashboard.")
                : t("onb_hero_desc", "You're one step away from powering your business on the official WhatsApp Business API. Apply now to unlock broadcasts, automation, live chat and more.")}
            </p>
            {!applyDone && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button onClick={openApply} className="h-11 px-5 bg-white text-primary hover:bg-white/90 font-bold text-sm rounded-lg shadow-lg active:scale-95">
                  <Rocket size={16} className="mr-2" />
                  {t("onb_apply_cta", "Apply for WhatsApp Business API")}
                </Button>
                <Button onClick={goMigrate} className="h-11 px-5 bg-white/15 hover:bg-white/25 border border-white/25 text-white font-bold text-sm rounded-lg backdrop-blur-md active:scale-95">
                  {t("apply_waba_migrate", "Migrate from another vendor")}
                </Button>
              </div>
            )}
          </div>
          <div className="hidden lg:flex flex-col items-center justify-center shrink-0 gap-3">
            <Rocket size={100} className="text-white/80 animate-bounce" strokeWidth={1.25} />
            {/* Live Trial Countdown Badge directly under rocket icon */}
            <div
              onClick={applyDone ? () => router.push(ROUTES.BillingPlans) : openApply}
              className={cn(
                "cursor-pointer group relative overflow-hidden flex items-center gap-2 px-4 py-2 rounded-xl backdrop-blur-md border shadow-xl transition-all hover:scale-105 active:scale-95",
                isTrialExpired && !hasPaid
                  ? "bg-red-500/30 border-red-400/50 text-red-100"
                  : hasPaid
                  ? "bg-emerald-400/30 border-emerald-300/50 text-emerald-100"
                  : "bg-white/20 border-white/40 text-white"
              )}
              title="Click to view subscription & payment options"
            >
              <div className="flex items-center gap-1.5 font-bold text-xs">
                {hasPaid ? (
                  <>
                    <ShieldCheck size={16} className="text-emerald-300" />
                    <span>PAID UNLIMITED PLAN</span>
                  </>
                ) : isTrialExpired ? (
                  <>
                    <Lock size={16} className="text-red-300 animate-pulse" />
                    <span>TRIAL EXPIRED — UPGRADE</span>
                  </>
                ) : (
                  <>
                    <Clock size={16} className="text-amber-300 animate-spin-slow" />
                    <span className="font-mono text-amber-200">Trial: {formattedTimeLeft}</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Setup checklist + Start Engagement CTA */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch">
        {/* Setup stepper — live progress + step 4 trial / plan actions */}
        <SetupStepper className="lg:col-span-3" />

        {/* Start WhatsApp Engagement CTA */}
        <div className="lg:col-span-2 relative overflow-hidden rounded-2xl bg-linear-to-br from-slate-900 to-slate-800 dark:from-(--card-color) dark:to-(--card-color) border border-slate-800 dark:border-(--card-border-color) shadow-lg p-6 flex flex-col justify-between">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/20 rounded-full blur-3xl" />
          <div className="relative z-10 space-y-3">
            <div className="inline-flex p-2.5 rounded-xl bg-primary/15 text-primary">
              <Sparkles size={22} />
            </div>
            <h3 className="text-xl font-bold text-white leading-snug">
              {applyDone ? t("onb_finish_title", "Finish your setup to go live") : t("onb_engage_title", "Start WhatsApp Engagement for your Business")}
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              {applyDone
                ? t("onb_finish_desc", "Your WhatsApp number is connected. Complete business verification, the compliance agreement and plan activation to unlock the full dashboard.")
                : t("onb_engage_desc", "Apply for the WhatsApp Business API to start using Wapzio for your business. Choose one of the options to begin.")}
            </p>
          </div>

          <div className="relative z-10 w-full my-auto py-6">
            <div className="w-full rounded-xl overflow-hidden aspect-video border border-slate-700/50 bg-black relative shadow-inner flex items-center justify-center group">
              {!playIntro ? (
                <>
                  <img 
                    src="https://img.youtube.com/vi/5eyEaq6Q0eA/maxresdefault.jpg" 
                    alt="Wapzio Intro Thumbnail" 
                    className="w-full h-full absolute top-0 left-0 object-cover cursor-pointer opacity-70 transition-opacity group-hover:opacity-90"
                    onClick={() => setPlayIntro(true)}
                  />
                  <button 
                    onClick={() => setPlayIntro(true)}
                    className="absolute z-10 w-16 h-16 sm:w-20 sm:h-20 bg-red-600 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(220,38,38,0.6)] transition-transform hover:scale-110 focus:outline-none"
                  >
                    <div className="w-0 h-0 border-t-[10px] sm:border-t-[14px] border-t-transparent border-l-[18px] sm:border-l-[24px] border-l-white border-b-[10px] sm:border-b-[14px] border-b-transparent ml-2"></div>
                  </button>
                </>
              ) : (
                <iframe
                  className="w-full h-full absolute top-0 left-0 border-none outline-none"
                  src="https://www.youtube.com/embed/5eyEaq6Q0eA?autoplay=1&mute=0&rel=0&modestbranding=1"
                  title="Wapzio Intro"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                ></iframe>
              )}
            </div>
          </div>

          {applyDone ? (
            <div className="relative z-10 space-y-3 pt-5">
              <div className="flex items-center justify-between text-sm font-bold text-white">
                <span>{t("onb_setup_progress", "Setup progress")}</span>
                <span className="text-primary">{progress}%</span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
              <p className="text-xs text-slate-400">
                {t("onb_progress_count", "{{done}} of {{total}} completed", { done: completedCount, total: totalSteps })}
              </p>
            </div>
          ) : (
            <div className="relative z-10 flex flex-col gap-3 pt-5">
              <Button onClick={openApply} className="w-full h-11 bg-primary hover:bg-primary/90 text-white font-bold text-sm rounded-lg shadow-lg shadow-primary/20 active:scale-95">
                <MessageSquare size={16} className="mr-2" />
                {t("onb_apply_free", "Apply for WhatsApp Business API")}
              </Button>
              <Button onClick={goMigrate} className="w-full h-11 bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold text-sm rounded-lg active:scale-95">
                <ArrowRight size={16} className="mr-2" />
                {t("onb_migrate", "Migrate from Another Vendor")}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Feature highlights */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Zap size={18} className="text-primary" />
          <h3 className="text-lg font-bold text-slate-800 dark:text-white tracking-wide">{t("onb_features_title", "Everything you get with Wapzio")}</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <button key={i} onClick={() => router.push(f.path)} className="group text-left rtl:text-right flex items-start gap-4 p-5 rounded-2xl bg-white dark:bg-(--card-color) border border-slate-100 dark:border-(--card-border-color) shadow-sm hover:shadow-md hover:border-primary/30 transition-all active:scale-[0.99]">
              <div className={`shrink-0 w-11 h-11 rounded-xl flex items-center justify-center ${f.bg} ${f.color} group-hover:scale-110 transition-transform`}>{f.icon}</div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-1">
                  {f.title}
                  <ArrowRight size={13} className="text-slate-300 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed line-clamp-2">{f.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Platform walkthrough / tutorial */}
      <div className="rounded-2xl bg-white dark:bg-(--card-color) border border-slate-100 dark:border-(--card-border-color) shadow-sm p-6">
        <div className="flex items-center gap-2 mb-4">
          <PlayCircle size={18} className="text-primary" />
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">{t("onb_walkthrough_title", "Platform Walkthrough")}</h3>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2">
            {videoUrl ? (
              <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-(--card-border-color) aspect-video">
                <iframe src={videoUrl} title={t("onb_walkthrough_title", "Platform Walkthrough")} className="w-full h-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
              </div>
            ) : (
              <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-(--card-border-color) aspect-video relative bg-black flex items-center justify-center group">
                {!playWalkthrough ? (
                  <>
                    <img 
                      src="https://img.youtube.com/vi/xgd4VXCtvpM/maxresdefault.jpg" 
                      alt="Wapzio Walkthrough Thumbnail" 
                      className="w-full h-full absolute top-0 left-0 object-cover cursor-pointer opacity-70 transition-opacity group-hover:opacity-90"
                      onClick={() => setPlayWalkthrough(true)}
                    />
                    <button 
                      onClick={() => setPlayWalkthrough(true)}
                      className="absolute z-10 w-16 h-16 sm:w-20 sm:h-20 bg-red-600 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(220,38,38,0.6)] transition-transform hover:scale-110 focus:outline-none"
                    >
                      <div className="w-0 h-0 border-t-[10px] sm:border-t-[14px] border-t-transparent border-l-[18px] sm:border-l-[24px] border-l-white border-b-[10px] sm:border-b-[14px] border-b-transparent ml-2"></div>
                    </button>
                  </>
                ) : (
                  <iframe
                    className="w-full h-full absolute top-0 left-0 border-none outline-none"
                    src="https://www.youtube.com/embed/xgd4VXCtvpM?autoplay=1&mute=0&rel=0&modestbranding=1"
                    title={t("onb_walkthrough_title", "Platform Walkthrough")}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  ></iframe>
                )}
              </div>
            )}
          </div>
          <div className="space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{t("onb_walkthrough_desc", "New to WhatsApp Business API? Watch how to get set up and explore what Wapzio can do for your business.")}</p>
            <div className="space-y-2">
              {[
                { label: t("onb_guide_apply", "How to apply for WhatsApp Business API"), icon: <CheckCircle2 size={15} className="text-primary" /> },
                { label: t("onb_guide_templates", "Create your first message template"), icon: <CheckCircle2 size={15} className="text-primary" /> },
                { label: t("onb_guide_campaign", "Launch a broadcast campaign"), icon: <CheckCircle2 size={15} className="text-primary" /> },
              ].map((g, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                  {g.icon}
                  <span>{g.label}</span>
                </div>
              ))}
            </div>
            {!applyDone && (
              <Button onClick={openApply} className="w-full h-10 mt-1 bg-primary hover:bg-primary/90 text-white font-bold text-sm rounded-lg active:scale-95">
                {t("onb_get_started", "Get Started")}
              </Button>
            )}
          </div>
        </div>
      </div>

      <ApplyWabaModal open={applyOpen} onOpenChange={setApplyOpen} />
      <FreeTrialCompleteModal open={trialCompleteModalOpen} onOpenChange={(open) => !open && setTrialModalDismissed(true)} />
    </div>
  );
};

export default OnboardingDashboard;
