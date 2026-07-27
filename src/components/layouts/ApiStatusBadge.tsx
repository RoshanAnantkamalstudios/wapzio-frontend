/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import ApplyWabaModal from "@/src/components/waba/ApplyWabaModal";
import { ROUTES } from "@/src/constants";
import { Button } from "@/src/elements/ui/button";
import { useWabaConnection, type WabaApiStatus } from "@/src/hooks/useWabaConnection";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";

const STATUS_STYLES: Record<WabaApiStatus, string> = {
  pending: "text-red-500",
  live: "text-primary",
  expired: "text-red-500",
};

const ApiStatusBadge = () => {
  const { t } = useTranslation();
  const router = useRouter();

  const { status } = useWabaConnection();
  const [modalOpen, setModalOpen] = useState(false);

  const statusLabel =
    status === "pending" ? t("api_status_pending", "PENDING") : status === "expired" ? t("api_status_expired", "EXPIRED") : t("api_status_live", "LIVE");

  return (
    <>
      <div className="hidden min-[1025px]:flex items-center gap-2 shrink-0">
        <span className="text-[13px] font-medium text-slate-600 dark:text-gray-400 whitespace-nowrap">
          {t("api_status_label", "WhatsApp Business API Status")} :{" "}
          <span className={`font-bold ${STATUS_STYLES[status]}`}>
            {statusLabel}
            {status === "pending" && (
              <span className="inline-flex items-center gap-[5px] ml-2 align-middle">
                <span style={{
                  display: 'inline-block',
                  width: '9px',
                  height: '9px',
                  borderRadius: '50%',
                  backgroundColor: '#ef4444',
                  animation: 'pending-dot 1.2s ease-in-out infinite',
                  animationDelay: '0s'
                }} />
                <span style={{
                  display: 'inline-block',
                  width: '9px',
                  height: '9px',
                  borderRadius: '50%',
                  backgroundColor: '#ef4444',
                  animation: 'pending-dot 1.2s ease-in-out infinite',
                  animationDelay: '0.2s'
                }} />
                <span style={{
                  display: 'inline-block',
                  width: '9px',
                  height: '9px',
                  borderRadius: '50%',
                  backgroundColor: '#ef4444',
                  animation: 'pending-dot 1.2s ease-in-out infinite',
                  animationDelay: '0.4s'
                }} />
                <style>{`
                  @keyframes pending-dot {
                    0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
                    40% { transform: scale(1); opacity: 1; }
                  }
                `}</style>
              </span>
            )}
          </span>
        </span>

        {status === "pending" && (
          <Button onClick={() => setModalOpen(true)} className="ml-6 h-10 px-5 text-sm font-bold text-white bg-primary hover:bg-green-700 rounded-lg shadow-md ring-2 ring-offset-2 ring-primary animate-premium-pop">
            {t("apply_now", "Apply Now")}
          </Button>
        )}

        {status === "expired" && (
          <Button onClick={() => router.push(ROUTES.WABAConnection)} className="h-8 px-3 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm">
            {t("reconnect_whatsapp", "Reconnect")}
          </Button>
        )}
      </div>

      <ApplyWabaModal open={modalOpen} onOpenChange={setModalOpen} />
    </>
  );
};

export default ApiStatusBadge;
