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
  blocked: "text-red-500",
};

const ApiStatusBadge = () => {
  const { t } = useTranslation();
  const router = useRouter();

  const { status } = useWabaConnection();
  const [modalOpen, setModalOpen] = useState(false);

  const statusLabel =
    status === "pending"
      ? t("api_status_pending", "PENDING")
      : status === "expired"
        ? t("api_status_expired", "EXPIRED")
        : status === "blocked"
          ? t("api_status_blocked", "BLOCKED")
          : t("api_status_live", "LIVE");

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
          <div className="relative inline-block ml-6">
            <Button
              onClick={() => setModalOpen(true)}
              className="relative overflow-hidden h-10 px-6 text-sm font-extrabold tracking-wide text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-lg ring-2 ring-offset-2 ring-emerald-500 apply-now-boomerang-shine"
            >
              {/* Shining sweep beam */}
              <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/60 to-transparent -translate-x-full animate-shimmer-sweep pointer-events-none" />
              <span className="relative z-10">{t("apply_now", "Apply Now")}</span>
            </Button>
            <style>{`
              .apply-now-boomerang-shine {
                animation: boomerang-pop 2.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
              }
              @keyframes boomerang-pop {
                0%, 100% {
                  transform: scale(1) translateY(0);
                  box-shadow: 0 4px 10px rgba(16, 185, 129, 0.25);
                }
                50% {
                  transform: scale(1.10) translateY(-4px);
                  box-shadow: 0 16px 30px rgba(16, 185, 129, 0.5), 0 0 20px rgba(16, 185, 129, 0.7);
                }
              }
              .animate-shimmer-sweep {
                animation: shimmer-sweep 2.4s ease-in-out infinite;
              }
              @keyframes shimmer-sweep {
                0% {
                  transform: translateX(-150%) skewX(-25deg);
                }
                40%, 100% {
                  transform: translateX(150%) skewX(-25deg);
                }
              }
            `}</style>
          </div>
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
