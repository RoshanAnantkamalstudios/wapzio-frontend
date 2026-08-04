/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { useOnboardingSteps } from "@/src/hooks/useOnboardingSteps";
import { cn } from "@/src/lib/utils";
import { useAppSelector } from "@/src/redux/hooks";
import { BadgeCheck, Check, Copy, ExternalLink, FileText, Hourglass, IdCard, PlayCircle, RefreshCw, ShieldAlert, ShieldCheck, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

const META_BUSINESS_SETTINGS_URL = "https://business.facebook.com/settings/info";
const META_SECURITY_CENTER_URL = "https://business.facebook.com/settings/security";
const META_VERIFICATION_DOCS_URL = "https://www.facebook.com/business/help/159334372093366";

/**
 * Step 2 body: the tutorial video plus a walkthrough of Meta Business verification —
 * where the Business ID lives (it's in the Business Suite URL), and what to submit.
 */
const BusinessVerificationGuide = () => {
  const { t } = useTranslation();
  const { setting } = useAppSelector((state: any) => state.setting);
  const [copied, setCopied] = useState(false);
  const [playBVVideo, setPlayBVVideo] = useState(false);

  const { verificationStatus, businessId, businessName, verificationMessage, isVerificationChecking, refetchVerification } = useOnboardingSteps();

  // Dedicated verification video when the admin set one, else the general onboarding video.
  const videoUrl = setting?.business_verification_video_url || setting?.onboarding_video_url;

  const copyBusinessId = async () => {
    if (!businessId) return;
    try {
      await navigator.clipboard.writeText(businessId);
      setCopied(true);
      toast.success(t("copied", "Copied!"));
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t("copy_failed", "Copy failed — select the ID and copy manually."));
    }
  };

  const statusMeta = {
    verified: { label: t("bv_status_verified", "Verified"), icon: <ShieldCheck size={14} />, cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30" },
    pending: { label: t("bv_status_pending", "Under review"), icon: <Hourglass size={14} />, cls: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300 border-amber-200 dark:border-amber-500/30" },
    not_verified: { label: t("bv_status_not_verified", "Not verified"), icon: <ShieldAlert size={14} />, cls: "bg-slate-100 text-slate-600 dark:bg-slate-700/50 dark:text-slate-300 border-slate-200 dark:border-slate-600" },
    failed: { label: t("bv_status_failed", "Rejected"), icon: <TriangleAlert size={14} />, cls: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300 border-red-200 dark:border-red-500/30" },
    unknown: { label: t("bv_status_unknown", "Status unknown"), icon: <ShieldAlert size={14} />, cls: "bg-slate-100 text-slate-600 dark:bg-slate-700/50 dark:text-slate-300 border-slate-200 dark:border-slate-600" },
  }[verificationStatus];

  const howToSteps = [
    {
      title: t("bv_how_1_title", "Open Meta Business Settings"),
      desc: t("bv_how_1_desc", "Sign in with the Facebook account you used for signup, then open Business Settings → Business Info."),
      action: { label: t("bv_how_1_action", "Open Business Settings"), url: META_BUSINESS_SETTINGS_URL },
    },
    {
      title: t("bv_how_2_title", "Copy your Business ID from the URL"),
      desc: t("bv_how_2_desc", "Look at the browser address bar. The number after business_id= is your Business ID — copy it."),
      code: "business.facebook.com/settings/info?business_id=1234567890",
      highlight: "1234567890",
    },
    {
      title: t("bv_how_3_title", "Go to Security Centre → Start Verification"),
      desc: t("bv_how_3_desc", "In Business Settings open Security Centre and click Start Verification for your business."),
      action: { label: t("bv_how_3_action", "Open Security Centre"), url: META_SECURITY_CENTER_URL },
    },
    {
      title: t("bv_how_4_title", "Submit business details & documents"),
      desc: t("bv_how_4_desc", "Enter your legal business name, address and phone exactly as on your documents (GST certificate, incorporation certificate, utility bill), then upload proof."),
      action: { label: t("bv_how_4_action", "Accepted documents"), url: META_VERIFICATION_DOCS_URL },
    },
    {
      title: t("bv_how_5_title", "Wait for Meta's review, then refresh here"),
      desc: t("bv_how_5_desc", "Review usually takes minutes to a few business days. Come back and hit Check status — this step turns green automatically once Meta approves."),
    },
  ];

  return (
    <div className="mt-4 space-y-4">
      {/* Live status + recheck */}
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold", statusMeta.cls)}>
          {statusMeta.icon}
          {statusMeta.label}
        </span>
        <Button
          onClick={() => refetchVerification()}
          disabled={isVerificationChecking}
          variant="outline"
          className="h-8 px-3 text-[11px] font-bold rounded-lg gap-1.5"
        >
          <RefreshCw size={13} className={cn(isVerificationChecking && "animate-spin")} />
          {isVerificationChecking ? t("bv_checking", "Checking...") : t("bv_check_status", "Check status")}
        </Button>
        {verificationMessage && <span className="text-[11px] text-slate-400 dark:text-slate-500">{verificationMessage}</span>}
      </div>

      {/* Tutorial video */}
      <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-(--card-border-color) bg-black aspect-video">
        {videoUrl ? (
          <iframe
            src={videoUrl}
            title={t("bv_video_title", "How to complete business verification")}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="w-full h-full relative group bg-black flex items-center justify-center">
            {!playBVVideo ? (
              <>
                <img 
                  src="https://img.youtube.com/vi/G7vJfzM_Giw/maxresdefault.jpg" 
                  alt="Business Verification Guide Thumbnail" 
                  className="w-full h-full absolute top-0 left-0 object-cover cursor-pointer opacity-70 transition-opacity group-hover:opacity-90"
                  onClick={() => setPlayBVVideo(true)}
                />
                <button 
                  onClick={() => setPlayBVVideo(true)}
                  className="absolute z-10 w-16 h-16 sm:w-20 sm:h-20 bg-red-600 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(220,38,38,0.6)] transition-transform hover:scale-110 focus:outline-none"
                >
                  <div className="w-0 h-0 border-t-[10px] sm:border-t-[14px] border-t-transparent border-l-[18px] sm:border-l-[24px] border-l-white border-b-[10px] sm:border-b-[14px] border-b-transparent ml-2"></div>
                </button>
              </>
            ) : (
              <iframe
                className="w-full h-full absolute top-0 left-0 border-none outline-none"
                src="https://www.youtube.com/embed/G7vJfzM_Giw?autoplay=1&mute=0&rel=0&modestbranding=1"
                title={t("bv_video_title", "How to complete business verification")}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              ></iframe>
            )}
          </div>
        )}
      </div>
      <p className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
        <PlayCircle size={13} className="text-primary shrink-0" />
        {t("bv_video_caption", "Watch the full walkthrough, then follow the steps below.")}
      </p>

      {/* Your Business ID */}
      <div className="rounded-xl border border-primary/20 bg-primary/5 dark:bg-primary/10 p-4">
        <div className="flex items-start gap-3">
          <div className="shrink-0 w-9 h-9 rounded-lg bg-primary/15 text-primary flex items-center justify-center">
            <IdCard size={18} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-black uppercase tracking-wider text-primary">{t("bv_your_business_id", "Your Business ID")}</p>
            {businessId ? (
              <>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <code className="text-sm font-bold font-mono text-slate-800 dark:text-white break-all">{businessId}</code>
                  <Button onClick={copyBusinessId} variant="outline" className="h-7 px-2 text-[11px] font-bold rounded-md gap-1">
                    {copied ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                    {copied ? t("copied", "Copied!") : t("copy", "Copy")}
                  </Button>
                </div>
                {businessName && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{businessName}</p>}
              </>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {t("bv_no_business_id", "Not available yet — finish step 1, or read it from the Business Suite URL as shown below.")}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* How to verify */}
      <div className="rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-slate-50/60 dark:bg-(--page-body-bg)/40 p-4">
        <div className="flex items-center gap-2 mb-3">
          <BadgeCheck size={16} className="text-primary" />
          <h5 className="text-sm font-bold text-slate-800 dark:text-white">{t("bv_how_title", "How to complete business verification")}</h5>
        </div>

        <ol className="space-y-3">
          {howToSteps.map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="shrink-0 mt-0.5 w-6 h-6 rounded-full bg-primary/10 text-primary text-[11px] font-black flex items-center justify-center">{i + 1}</span>
              <div className="flex-1 min-w-0 space-y-1.5">
                <p className="text-xs font-bold text-slate-800 dark:text-white">{step.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{step.desc}</p>

                {step.code && (
                  <div className="rounded-lg bg-slate-900 dark:bg-black/60 px-3 py-2 overflow-x-auto">
                    <code className="text-[11px] font-mono text-slate-300 whitespace-nowrap">
                      {step.code.split(step.highlight!)[0]}
                      <span className="text-emerald-400 font-bold bg-emerald-400/15 px-1 rounded">{step.highlight}</span>
                    </code>
                  </div>
                )}

                {step.action && (
                  <a
                    href={step.action.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold text-primary hover:underline"
                  >
                    {step.action.label}
                    <ExternalLink size={11} />
                  </a>
                )}
              </div>
            </li>
          ))}
        </ol>

        <div className="flex items-start gap-2 mt-4 pt-3 border-t border-slate-200 dark:border-(--card-border-color)">
          <FileText size={14} className="text-amber-500 shrink-0 mt-0.5" />
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            {t("bv_tip", "Tip: the business name, address and phone number you submit must match your documents exactly — mismatches are the most common reason Meta rejects verification.")}
          </p>
        </div>
      </div>
    </div>
  );
};

export default BusinessVerificationGuide;
