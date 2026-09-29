/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import { Card, CardContent } from "@/src/elements/ui/card";
import { useConnectionMutation, useGetTokenHealthQuery } from "@/src/redux/api/whatsappApi";
import { useGetWorkspacesQuery } from "@/src/redux/api/workspaceApi";
import { useAppDispatch, useAppSelector } from "@/src/redux/hooks";
import { setWorkspace } from "@/src/redux/reducers/workspaceSlice";
import { useEmbeddedSignup } from "@/src/utils/hooks/useEmbeddedSignup";
import { AlertTriangle, ExternalLink, Link2, MessageCircle, Plug } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import ManualConnectionKeys from "./ManualConnectionKeys";
import PinVerificationModal from "./PinVerificationModal";
import TwoStepPinModal from "../waba/TwoStepPinModal";
import QRCodeConnection from "./QRCodeConnection";
import WabaSetupGuide from "./WabaSetupGuide";
import WebhookConfiguration from "./WebhookConfiguration";
import { cn } from "@/src/lib/utils";
import { ROUTES } from "@/src/constants";
import InfoModal from "../common/InfoModal";
import { useMetaFlowDownGate } from "../legal/MetaFlowDownGate";

const ConnectWABA = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");

  const [isLoading, setIsLoading] = useState(false);
  const [pinPhoneId, setPinPhoneId] = useState<string | null>(null);
  // Returned exactly once by the signup response — see TwoStepPinModal.
  const [newPin, setNewPin] = useState<string | null>(null);
  const [newPinNumber, setNewPinNumber] = useState<string | null>(null);
  const [connection] = useConnectionMutation();
  const { selectedWorkspace } = useAppSelector((state: any) => state.workspace);
  const { data: workspacesData, refetch: refetchWorkspaces } =
    useGetWorkspacesQuery();
  const dispatch = useAppDispatch();

  const latestWorkspace = workspacesData?.data?.find(
    (ws: any) => ws._id === selectedWorkspace?._id,
  );
  const isBaileys =
    (latestWorkspace?.waba_type || selectedWorkspace?.waba_type) === "baileys";
  const currentStatus =
    latestWorkspace?.connection_status || selectedWorkspace?.connection_status;
  const currentWabaId = latestWorkspace?.waba_id || selectedWorkspace?.waba_id;

  const { data: tokenHealthData } = useGetTokenHealthQuery();
  const invalidWaba = tokenHealthData?.data?.find(
    (w) =>
      w.token_status === "invalid" &&
      (!w.workspace_id || w.workspace_id === selectedWorkspace?._id),
  );

  const { setting } = useAppSelector((state: any) => state.setting);
  const connectionMethods = setting?.connection_method || [
    "manual",
    "qr_scan",
    "embedded_signup",
  ];
  const showEmbedded = connectionMethods.includes("embedded_signup");
  const showManual = connectionMethods.includes("manual");
  const showQR = connectionMethods.includes("qr_scan");

  const isConnected = isBaileys
    ? !!currentWabaId && currentStatus === "connected"
    : !!currentWabaId;
  const [activeTab, setActiveTab] = useState<"manual" | "qrcode">("manual");

  useEffect(() => {
    if (tabParam === "manual" && showManual) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActiveTab("manual");
    } else if (tabParam === "qrcode" && showQR) {
      setActiveTab("qrcode");
    } else {
      setActiveTab(showManual ? "manual" : "qrcode");
    }
  }, [tabParam, showManual, showQR]);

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
            const currentWs = updatedWorkspaces.data.find(
              (ws: any) => ws._id === selectedWorkspace?._id,
            );
            if (currentWs) {
              dispatch(setWorkspace(currentWs));
            }
          }
          if (response.data?.registration?.status === "pin_required") {
            setPinPhoneId(response.data.phone_id);
          }
          if (response.data?.two_step_pin) {
            setNewPin(response.data.two_step_pin);
            setNewPinNumber(response.data.display_phone_number || null);
          }
        }
      } catch (error: any) {
        // This instance claims signups whose Apply modal was already closed, so a
        // rejection here used to vanish into an unhandled promise — the tenant saw
        // Meta say "connected" and Wapzio say nothing. Surface the backend's message
        // (ownership refusals explain what to do next) and keep it up long enough to read.
        toast.error(
          error?.data?.message || error?.data?.error || t("failed_to_connect_waba", "Failed to connect WhatsApp Business Account"),
          { duration: 15000 },
        );
      } finally {
        setIsLoading(false);
      }
    },
    [connection, selectedWorkspace, refetchWorkspaces, dispatch, t],
  );

  // Priority 1 — the Apply modal (priority 2) wins the claim when both are mounted;
  // this instance is the safety net that catches a signup whose modal was closed.
  const { startSignup, fbReady } = useEmbeddedSignup(handleFinish);
  const flowDown = useMetaFlowDownGate();
  const guardedStartSignup = useCallback(
    () => flowDown.requireAcknowledgement(startSignup, "waba_connection_page:embedded_signup"),
    [flowDown, startSignup]
  );

  const manualSectionRef = useRef<HTMLDivElement>(null);

  // Reconnect action adapts to setup: embedded → Meta popup; manual/QR → scroll to credentials form
  // (a manual customer has no Meta app, so launching FB.login would just error).
  const handleReconnect = useCallback(() => {
    if (showEmbedded && fbReady) {
      guardedStartSignup();
      return;
    }
    if (showManual) setActiveTab("manual");
    manualSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [showEmbedded, fbReady, guardedStartSignup, showManual]);

  return (
    <div className="p-4 sm:p-8 max-w-350! mx-auto space-y-6 sm:space-y-10 animate-in fade-in duration-500">
      <div className="flex items-center gap-3">
        <div className="p-2 border border-(--light-border) rounded-lg bg-(--light-primary) dark:bg-(--card-color) dark:border-(--card-border-color)">
          <Plug className="text-primary" size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-primary">
            {t("waba_connection")}
          </h1>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
            {t("connect_waba_desc")}
          </p>
        </div>
      </div>

      {invalidWaba && (
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-900 animate-in fade-in duration-300">
          <div className="flex items-start gap-3 flex-1">
            <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={22} />
            <div>
              <p className="font-bold text-red-700 dark:text-red-400 text-sm">
                {t("token_expired_title")}
              </p>
              <p className="text-xs text-red-600 dark:text-red-300 mt-0.5">
                {t("token_expired_desc")}
                {invalidWaba.token_error ? ` (${invalidWaba.token_error})` : ""}
              </p>
            </div>
          </div>
          <Button
            onClick={handleReconnect}
            disabled={isLoading}
            className="shrink-0 h-10 px-4 font-semibold bg-red-600 hover:bg-red-700 text-white"
          >
            <Link2 className="mr-2" size={16} />
            {isLoading ? t("connecting") : t("reconnect_whatsapp")}
          </Button>
        </div>
      )}

      <div className="space-y-10">
        {/* Connection Forms */}
        <div className="space-y-8">
          <div
            className={cn(
              "grid gap-6",
              showEmbedded ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1",
            )}
          >
            {showEmbedded && (
              <Card className="border-gray-100 dark:bg-(--card-color) dark:border-(--card-border-color) shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
                <CardContent className="sm:p-6 p-4">
                  <div className="flex justify-between items-start mb-6">
                    <div className="w-12 h-12 rounded-lg bg-green-50 dark:bg-(--dark-sidebar) flex items-center justify-center text-primary shadow-inner">
                      <MessageCircle size={28} />
                    </div>
                    <div className="flex gap-2">
                      {isConnected ? (
                        <Badge
                          variant="success"
                          className="px-2.5 py-1 gap-1.5 flex items-center bg-green-50 dark:bg-(--page-body-bg) dark:border-(--card-border-color) dark:hover:bg-(--table-hover) text-primary border-green-100"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                          {t("connected")}
                        </Badge>
                      ) : (
                        <Badge
                          variant="secondary"
                          className="px-2.5 py-1 gap-1.5 dark:bg-(--dark-body) flex items-center"
                        >
                          {t("not_connected")}
                        </Badge>
                      )}
                      <InfoModal
                        dataKey="waba_integration"
                        iconSize={22}
                        className="text-gray-400 hover:text-primary"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 mb-8">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-gray-300">
                      {t("whatsapp_business")}
                    </h3>
                    <p className="text-gray-500 text-sm leading-relaxed line-clamp-2 dark:text-gray-400">
                      {t("whatsapp_business_desc")}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      variant="outline"
                      className="w-full h-11 font-semibold border-gray-200 hover:bg-gray-50 hover:text-gray-900 dark:border-none dark:hover:text-amber-50"
                      onClickCapture={() =>
                        router.push(ROUTES.WABAPhoneNumbers)
                      }
                      disabled={!isConnected}
                    >
                      <ExternalLink className="mr-2" size={16} />
                      {t("manage")}
                    </Button>
                    <Button
                      className="w-full h-11 font-semibold shadow-lg dark:text-amber-50 shadow-primary/20"
                      onClick={guardedStartSignup}
                      disabled={!fbReady || !!isConnected || isLoading}
                    >
                      <Link2 className="mr-2" size={16} />
                      {isLoading
                        ? t("connecting")
                        : isConnected
                          ? t("connected")
                          : t("connect")}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <WebhookConfiguration />
          </div>

          {(showManual || showQR) && (
            <div
              ref={manualSectionRef}
              className="bg-white dark:bg-(--card-color) border border-gray-100 dark:border-(--card-border-color) rounded-lg overflow-hidden shadow-sm"
            >
              {showManual && showQR && (
                <div className="flex [@media(max-width:395px)]:flex-col border-b border-gray-100 dark:border-(--card-border-color)">
                  <Button
                    onClick={() => setActiveTab("manual")}
                    className={cn(
                      "flex-1 h-[unset]! rounded-none! py-4! text-sm! font-bold! transition-all border-b-2",
                      activeTab === "manual"
                        ? "text-primary! border-primary! bg-primary/5!"
                        : "text-gray-400! bg-[unset]! border-transparent! hover:text-gray-600! dark:hover:text-gray-200!",
                    )}
                  >
                    {t("manual_cloud_api")}
                  </Button>
                  <Button
                    onClick={() => setActiveTab("qrcode")}
                    className={cn(
                      "flex-1 h-[unset]! rounded-none! py-4! text-sm! font-bold! transition-all border-b-2",
                      activeTab === "qrcode"
                        ? "text-primary! border-primary! bg-primary/5!"
                        : "text-gray-400! bg-[unset]! border-transparent! hover:text-gray-600! dark:hover:text-gray-200!",
                    )}
                  >
                    {t("connect_via_qr")}
                  </Button>
                </div>
              )}

              <div className="p-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
                {activeTab === "manual" && showManual ? (
                  <ManualConnectionKeys isDisabled={!!isConnected} />
                ) : showQR ? (
                  <QRCodeConnection isDisabled={!!isConnected} />
                ) : null}
              </div>
            </div>
          )}
        </div>

        {/* Setup Guide at the bottom */}
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          <WabaSetupGuide isConnected={!!isConnected} />
        </div>
      </div>

      <PinVerificationModal
        isOpen={!!pinPhoneId}
        onClose={() => setPinPhoneId(null)}
        phoneId={pinPhoneId || ""}
        onSuccess={() => refetchWorkspaces()}
      />

      <TwoStepPinModal pin={newPin} phoneNumber={newPinNumber} onClose={() => setNewPin(null)} />

      {flowDown.modal}
    </div>
  );
};

export default ConnectWABA;
