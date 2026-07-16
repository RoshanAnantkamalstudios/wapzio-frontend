/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { useConnectionMutation, useGetTokenHealthQuery } from "@/src/redux/api/whatsappApi";
import { useGetWorkspacesQuery } from "@/src/redux/api/workspaceApi";
import { useAppDispatch, useAppSelector } from "@/src/redux/hooks";
import { setWorkspace } from "@/src/redux/reducers/workspaceSlice";
import { useEmbeddedSignup } from "@/src/utils/hooks/useEmbeddedSignup";
import { ROUTES } from "@/src/constants";
import { CheckCircle2, Facebook, PlayCircle, Rocket } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import PinVerificationModal from "@/src/components/connect-waba/PinVerificationModal";

type ApiStatus = "pending" | "live" | "expired";

const STATUS_STYLES: Record<ApiStatus, string> = {
  pending: "text-red-500",
  live: "text-primary",
  expired: "text-red-500",
};

const ApiStatusBadge = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { selectedWorkspace } = useAppSelector((state: any) => state.workspace);
  const { setting } = useAppSelector((state: any) => state.setting);

  const [modalOpen, setModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [pinPhoneId, setPinPhoneId] = useState<string | null>(null);

  const [connection] = useConnectionMutation();
  const { data: workspacesData, refetch: refetchWorkspaces } = useGetWorkspacesQuery();
  const { data: tokenHealthData } = useGetTokenHealthQuery();

  const latestWorkspace = workspacesData?.data?.find((ws: any) => ws._id === selectedWorkspace?._id);
  const wabaId = latestWorkspace?.waba_id || selectedWorkspace?.waba_id;
  const invalidWaba = tokenHealthData?.data?.find(
    (w) => w.token_status === "invalid" && (!w.workspace_id || w.workspace_id === selectedWorkspace?._id)
  );

  const status: ApiStatus = !wabaId ? "pending" : invalidWaba ? "expired" : "live";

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
          setModalOpen(false);
          if (response.data?.registration?.status === "pin_required") {
            setPinPhoneId(response.data.phone_id);
          }
        }
      } finally {
        setIsLoading(false);
      }
    },
    [connection, selectedWorkspace, refetchWorkspaces, dispatch]
  );

  const { startSignup, fbReady } = useEmbeddedSignup(handleFinish);

  const handleContinueWithFacebook = useCallback(() => {
    if (showEmbedded && fbReady) {
      startSignup();
      return;
    }
    // Embedded signup unavailable (SDK not ready / method disabled) → send to connection page
    setModalOpen(false);
    router.push(ROUTES.WABAConnection);
  }, [showEmbedded, fbReady, startSignup, router]);

  const handleMigrate = useCallback(() => {
    setModalOpen(false);
    router.push(`${ROUTES.WABAConnection}?tab=manual`);
  }, [router]);

  const statusLabel =
    status === "pending" ? t("api_status_pending", "PENDING") : status === "expired" ? t("api_status_expired", "EXPIRED") : t("api_status_live", "LIVE");

  return (
    <>
      <div className="hidden min-[1025px]:flex items-center gap-2 shrink-0">
        <span className="text-[13px] font-medium text-slate-600 dark:text-gray-400 whitespace-nowrap">
          {t("api_status_label", "WhatsApp Business API Status")} :{" "}
          <span className={`font-bold ${STATUS_STYLES[status]}`}>{statusLabel}</span>
        </span>

        {status === "pending" && (
          <Button onClick={() => setModalOpen(true)} className="h-8 px-3 text-xs font-bold text-white bg-primary hover:bg-green-700 rounded-lg shadow-sm">
            {t("apply_now", "Apply Now")}
          </Button>
        )}

        {status === "expired" && (
          <Button onClick={() => router.push(ROUTES.WABAConnection)} className="h-8 px-3 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm">
            {t("reconnect_whatsapp", "Reconnect")}
          </Button>
        )}
      </div>

      <Dialog open={modalOpen} onOpenChange={(open) => !open && setModalOpen(false)}>
        <DialogContent className="sm:max-w-lg! max-w-[calc(100%-2rem)]! gap-0! p-0! border-none bg-white dark:bg-(--card-color) rounded-2xl overflow-hidden">
          <DialogHeader className="sm:p-6 p-4 pb-0!">
            <DialogTitle className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Rocket className="text-primary" size={24} />
              {t("apply_waba_title", "Apply for WhatsApp Business API")}
            </DialogTitle>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {t("apply_waba_desc", "Connect your business to the official WhatsApp Business API and start engaging customers at scale.")}
            </p>
          </DialogHeader>

          <div className="sm:p-6 p-4 space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-slate-50 dark:bg-(--dark-sidebar) p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-gray-400 mb-2">
                {t("apply_waba_requirements", "Requirements to apply")}
              </p>
              <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-gray-300">
                <CheckCircle2 className="text-primary shrink-0" size={18} />
                {t("apply_waba_requirement_1", "A Registered Business & Working Website")}
              </div>
            </div>

            {videoUrl ? (
              <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-(--card-border-color) aspect-video">
                <iframe src={videoUrl} title="WhatsApp Business API tutorial" className="w-full h-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-(--card-border-color) bg-slate-50 dark:bg-(--dark-sidebar) aspect-video flex flex-col items-center justify-center gap-2 text-slate-400 dark:text-gray-500">
                <PlayCircle size={36} />
                <span className="text-xs font-medium">{t("apply_waba_video_soon", "Tutorial video coming soon")}</span>
              </div>
            )}
          </div>

          <div className="bg-slate-50 dark:bg-(--card-color) p-4 flex flex-col sm:flex-row justify-end gap-3 border-t border-slate-100 dark:border-(--card-border-color)">
            <Button variant="outline" onClick={handleMigrate} className="px-4 py-2 text-sm font-bold" disabled={isLoading}>
              {t("apply_waba_migrate", "Migrate from another vendor")}
            </Button>
            <Button onClick={handleContinueWithFacebook} disabled={isLoading} className="px-4 py-2 text-sm font-bold text-white bg-[#1877F2]! hover:bg-[#166FE5]!">
              <Facebook className="mr-2" size={16} />
              {isLoading ? t("connecting", "Connecting...") : t("continue_with_facebook", "Continue With Facebook")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <PinVerificationModal isOpen={!!pinPhoneId} onClose={() => setPinPhoneId(null)} phoneId={pinPhoneId || ""} onSuccess={() => refetchWorkspaces()} />
    </>
  );
};

export default ApiStatusBadge;
