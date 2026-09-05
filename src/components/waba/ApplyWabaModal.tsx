/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import PinVerificationModal from "@/src/components/connect-waba/PinVerificationModal";
import TwoStepPinModal from "@/src/components/waba/TwoStepPinModal";
import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { useConnectionMutation } from "@/src/redux/api/whatsappApi";
import { useGetWorkspacesQuery } from "@/src/redux/api/workspaceApi";
import { useAppDispatch, useAppSelector } from "@/src/redux/hooks";
import { setWorkspace } from "@/src/redux/reducers/workspaceSlice";
import { useEmbeddedSignup, type OnboardingPath } from "@/src/utils/hooks/useEmbeddedSignup";
import { useMetaFlowDownGate } from "@/src/components/legal/MetaFlowDownGate";
import { ArrowRightLeft, CheckCircle2, Facebook, PlayCircle, Rocket, Smartphone, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import confetti from "canvas-confetti";

interface ApplyWabaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * "Apply for WhatsApp Business API" modal — the Continue-With-Facebook flow.
 * Shared by the header Apply Now badge and the onboarding dashboard CTAs so
 * there is a single embedded-signup entry point.
 */
const ApplyWabaModal = ({ open, onOpenChange }: ApplyWabaModalProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { selectedWorkspace } = useAppSelector((state: any) => state.workspace);
  const { setting } = useAppSelector((state: any) => state.setting);

  const [isLoading, setIsLoading] = useState(false);
  const [pinPhoneId, setPinPhoneId] = useState<string | null>(null);
  // Returned exactly once by the signup response — see TwoStepPinModal.
  const [newPin, setNewPin] = useState<string | null>(null);
  const [newPinNumber, setNewPinNumber] = useState<string | null>(null);
  const [playWabaVideo, setPlayWabaVideo] = useState(false);
  // Onboarding path — 'coexistence' is the default and produces the exact pre-existing
  // flow. 'migrate' omits featureType so Meta shows its BSP-transfer flow.
  const [onboardingPath, setOnboardingPath] = useState<OnboardingPath>("coexistence");

  const [connection] = useConnectionMutation();
  const { refetch: refetchWorkspaces } = useGetWorkspacesQuery();

  const connectionMethods = setting?.connection_method || ["manual", "qr_scan", "embedded_signup"];
  const showEmbedded = connectionMethods.includes("embedded_signup");
  const videoUrl = setting?.onboarding_video_url;

  const handleFinish = useCallback(
    async (code: string, signupData: any) => {
      try {
        setIsLoading(true);
        const response: any = await connection({
          code,
          signupData,
          workspace_id: selectedWorkspace?._id,
        }).unwrap();

        if (response.success) {
          const { data: updatedWorkspaces } = await refetchWorkspaces();
          if (updatedWorkspaces?.data) {
            const currentWs = updatedWorkspaces.data.find((ws: any) => ws._id === selectedWorkspace?._id);
            if (currentWs) {
              dispatch(setWorkspace(currentWs));
            }
          }

          // Trigger confetti effect on step 1 completion
          confetti({
            particleCount: 200,
            spread: 120,
            origin: { y: 0.6 },
            zIndex: 9999,
            colors: ["#6366f1", "#8b5cf6", "#ec4899", "#f59e0b", "#059669"],
          });

          onOpenChange(false);
          if (response.data?.registration?.status === "pin_required") {
            setPinPhoneId(response.data.phone_id);
          }
          if (response.data?.two_step_pin) {
            setNewPin(response.data.two_step_pin);
            setNewPinNumber(response.data.display_phone_number || null);
          }
        }
      } finally {
        setIsLoading(false);
      }
    },
    [connection, selectedWorkspace, refetchWorkspaces, dispatch, onOpenChange]
  );

  // Priority 2: when this modal AND the connect page underneath both have the hook
  // mounted, the modal (which launched the popup) claims the finished signup.
  const { startSignup, fbReady, signupInFlight } = useEmbeddedSignup(handleFinish, onboardingPath, 2);
  const flowDown = useMetaFlowDownGate();

  const handleContinueWithFacebook = useCallback(() => {
    if (showEmbedded && fbReady) {
      flowDown.requireAcknowledgement(startSignup, "apply_waba_modal:embedded_signup");
      return;
    }
    // Embedded signup unavailable (SDK not ready / method disabled) → connection page.
    onOpenChange(false);
    router.push(ROUTES.WABAConnection);
  }, [showEmbedded, fbReady, startSignup, router, onOpenChange, flowDown]);

  const handleMigrate = useCallback(() => {
    onOpenChange(false);
    router.push(`${ROUTES.WABAConnection}?tab=manual`);
  }, [router, onOpenChange]);

  return (
    <>
      {/* While the Meta popup is open, closing this dialog unmounts the launch context —
          block every dismissal path (overlay click, ESC, X) until the flow resolves. */}
      <Dialog
        open={open}
        onOpenChange={(o) => {
          if (!o && (signupInFlight || isLoading)) return;
          if (!o) onOpenChange(false);
        }}
      >
        <DialogContent
          className="sm:max-w-lg! max-w-[calc(100%-2rem)]! gap-0! p-0! border-none bg-white dark:bg-(--card-color) rounded-2xl overflow-hidden"
          onInteractOutside={(e) => {
            if (signupInFlight || isLoading) e.preventDefault();
          }}
          onEscapeKeyDown={(e) => {
            if (signupInFlight || isLoading) e.preventDefault();
          }}
        >
          <DialogHeader className="sm:p-6 p-4 pb-0!">
            <DialogTitle className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Rocket className="text-primary animate-bounce" size={24} />
              {t("apply_waba_title", "Apply for WhatsApp Business API")}
            </DialogTitle>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {t("apply_waba_desc", "Connect your business to the official WhatsApp Business API and start engaging customers at scale.")}
            </p>
          </DialogHeader>

          <div className="sm:p-6 p-4 space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-gray-400">{t("apply_waba_path_title", "How do you want to connect?")}</p>
              {([
                {
                  value: "coexistence" as OnboardingPath,
                  icon: <Smartphone size={18} />,
                  label: t("apply_waba_path_coexistence", "Connect my WhatsApp Business App"),
                  desc: t("apply_waba_path_coexistence_desc", "You currently use the WhatsApp Business app on your phone."),
                },
                {
                  value: "new" as OnboardingPath,
                  icon: <Sparkles size={18} />,
                  label: t("apply_waba_path_new", "Set up a new number"),
                  desc: t("apply_waba_path_new_desc", "You want a fresh number on the WhatsApp Business API."),
                },
                {
                  value: "migrate" as OnboardingPath,
                  icon: <ArrowRightLeft size={18} />,
                  label: t("apply_waba_path_migrate", "Move my number from another provider"),
                  desc: t("apply_waba_path_migrate_desc", "Your number is live with AiSensy, WATI, Interakt or similar. Two-step verification must be disabled there first."),
                },
              ]).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setOnboardingPath(opt.value)}
                  className={`w-full text-left rounded-xl border p-3 flex items-start gap-3 transition-colors ${
                    onboardingPath === opt.value
                      ? "border-primary bg-primary/5 dark:bg-primary/10"
                      : "border-slate-200 dark:border-(--card-border-color) bg-slate-50 dark:bg-(--dark-sidebar) hover:border-slate-300"
                  }`}
                >
                  <span className={`mt-0.5 shrink-0 ${onboardingPath === opt.value ? "text-primary" : "text-slate-400"}`}>{opt.icon}</span>
                  <span>
                    <span className="block text-sm font-semibold text-slate-800 dark:text-white">{opt.label}</span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">{opt.desc}</span>
                  </span>
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-slate-50 dark:bg-(--dark-sidebar) p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-gray-400 mb-2">{t("apply_waba_requirements", "Requirements to apply")}</p>
              <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-gray-300">
                <CheckCircle2 className="text-primary shrink-0" size={18} />
                {t("apply_waba_requirement_1", "A Registered Business & Working Website")}
              </div>
            </div>

              <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-(--card-border-color) aspect-video bg-black flex items-center justify-center relative group">
                {!playWabaVideo ? (
                  <>
                    <img 
                      src="https://img.youtube.com/vi/0CEs3KOfBGU/maxresdefault.jpg" 
                      alt="WhatsApp Business API tutorial Thumbnail" 
                      className="w-full h-full absolute top-0 left-0 object-cover cursor-pointer opacity-70 transition-opacity group-hover:opacity-90"
                      onClick={() => setPlayWabaVideo(true)}
                    />
                    <button 
                      onClick={() => setPlayWabaVideo(true)}
                      className="absolute z-10 w-16 h-16 sm:w-20 sm:h-20 bg-red-600 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(220,38,38,0.6)] transition-transform hover:scale-110 focus:outline-none"
                    >
                      <div className="w-0 h-0 border-t-[10px] sm:border-t-[14px] border-t-transparent border-l-[18px] sm:border-l-[24px] border-l-white border-b-[10px] sm:border-b-[14px] border-b-transparent ml-2"></div>
                    </button>
                  </>
                ) : (
                  <iframe
                    className="w-full h-full absolute top-0 left-0 border-none outline-none"
                    src="https://www.youtube.com/embed/0CEs3KOfBGU?autoplay=1&mute=0&rel=0&modestbranding=1"
                    title="WhatsApp Business API tutorial"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  ></iframe>
                )}
              </div>
          </div>

          <div className="bg-slate-50 dark:bg-(--card-color) p-4 border-t border-slate-100 dark:border-(--card-border-color)">
            {signupInFlight && (
              <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold mb-3 text-center">
                {t("apply_waba_keep_open", "Complete the Facebook window — keep this dialog open until it finishes.")}
              </p>
            )}
            <div className="flex flex-col sm:flex-row justify-end gap-3">
              <Button variant="outline" onClick={handleMigrate} className="px-4 py-2 text-sm font-bold" disabled={isLoading || signupInFlight}>
                {t("apply_waba_manual", "Use manual API credentials")}
              </Button>
              <Button onClick={handleContinueWithFacebook} disabled={isLoading || signupInFlight} className="px-4 py-2 text-sm font-bold text-white bg-[#1877F2]! hover:bg-[#166FE5]!">
                <Facebook className="mr-2" size={16} />
                {isLoading
                  ? t("connecting", "Connecting...")
                  : signupInFlight
                    ? t("apply_waba_waiting", "Waiting for Facebook...")
                    : t("continue_with_facebook", "Continue With Facebook")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <PinVerificationModal isOpen={!!pinPhoneId} onClose={() => setPinPhoneId(null)} phoneId={pinPhoneId || ""} onSuccess={() => refetchWorkspaces()} />

      <TwoStepPinModal pin={newPin} phoneNumber={newPinNumber} onClose={() => setNewPin(null)} />

      {flowDown.modal}
    </>
  );
};

export default ApplyWabaModal;
