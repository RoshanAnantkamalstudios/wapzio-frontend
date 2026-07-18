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

      <ApplyWabaModal open={modalOpen} onOpenChange={setModalOpen} />
    </>
  );
};

export default ApiStatusBadge;
