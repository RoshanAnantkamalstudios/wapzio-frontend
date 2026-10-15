/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/src/constants";
import { cn } from "@/src/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/src/elements/ui/dropdown-menu";
import { ChevronDown, CircleOff, MessageSquareText, Pencil, Workflow } from "lucide-react";

/**
 * The Automation column on the Campaigns table.
 *
 * Which flow (or reply material) answers the people this campaign's ads
 * bring in, and one click to change it: the ad's own editor opens on step
 * 3, where that field lives. Before this the way there was campaign → View
 * Ad Sets → View Ads → edit, which nobody found.
 *
 * A campaign with several ads lists them; one with none says so.
 */

interface AdSummary {
  _id: string;
  name: string;
  status?: string;
  ad_set_id: string;
  ad_set_name?: string;
  automation: { type_name: "workflow" | "reply_material" | "none"; id: string | null; name: string | null };
}

const AutomationLabel: React.FC<{ automation: AdSummary["automation"]; className?: string }> = ({ automation, className }) => {
  const { t } = useTranslation();
  if (automation.type_name === "workflow") {
    return (
      <span className={cn("inline-flex items-center gap-1.5 min-w-0", className)}>
        <Workflow size={13} className="shrink-0 text-primary" />
        <span className="truncate font-semibold text-slate-700 dark:text-slate-200">{automation.name}</span>
      </span>
    );
  }
  if (automation.type_name === "reply_material") {
    return (
      <span className={cn("inline-flex items-center gap-1.5 min-w-0", className)}>
        <MessageSquareText size={13} className="shrink-0 text-blue-600" />
        <span className="truncate font-semibold text-slate-700 dark:text-slate-200">{automation.name}</span>
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-1.5 min-w-0 text-slate-400", className)}>
      <CircleOff size={13} className="shrink-0" />
      <span className="truncate">{t("no_automation", "No automation")}</span>
    </span>
  );
};

export const CampaignAutomationCell: React.FC<{ item: any }> = ({ item }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const ads: AdSummary[] = Array.isArray(item?.ads_summary) ? item.ads_summary : [];
  const openAd = (ad: AdSummary) => router.push(`${ROUTES.FacebookAccount}/wizard?id=${ad._id}&type=AD`);

  if (ads.length === 0) {
    return (
      <div className="flex flex-col gap-0.5">
        <span className="text-xs text-slate-400">{t("no_ad_yet", "No ad yet")}</span>
        <button
          type="button"
          onClick={() => router.push(`${ROUTES.FacebookAccount}/adsets/${item._id}`)}
          className="text-left text-[11px] font-bold text-blue-600 hover:underline"
        >
          {t("add_an_ad", "Add an ad")}
        </button>
      </div>
    );
  }

  if (ads.length === 1) {
    const ad = ads[0];
    return (
      <button
        type="button"
        onClick={() => openAd(ad)}
        title={t("change_automation_hint", "Opens this ad's settings, where the automation is chosen.")}
        className="group flex flex-col gap-0.5 text-left max-w-[220px] rounded-lg -mx-2 px-2 py-1 hover:bg-slate-50 dark:hover:bg-(--table-hover) transition-colors"
      >
        <AutomationLabel automation={ad.automation} className="text-xs" />
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 group-hover:underline">
          <Pencil size={11} /> {t("change_automation", "Change automation")}
        </span>
      </button>
    );
  }

  const automated = ads.filter((a) => a.automation.type_name !== "none").length;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="group flex flex-col gap-0.5 text-left max-w-[220px] rounded-lg -mx-2 px-2 py-1 hover:bg-slate-50 dark:hover:bg-(--table-hover) transition-colors"
        >
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            {t("ads_count_automated", "{{count}} ads · {{automated}} automated", { count: ads.length, automated })}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 group-hover:underline">
            <Pencil size={11} /> {t("change_automation", "Change automation")} <ChevronDown size={11} />
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72 dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
        <DropdownMenuLabel className="text-[11px] uppercase tracking-wide text-slate-400">
          {t("pick_ad_to_edit", "Which ad to change")}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {ads.map((ad) => (
          <DropdownMenuItem key={ad._id} onClick={() => openAd(ad)} className="flex flex-col items-start gap-0.5 cursor-pointer dark:hover:bg-(--table-hover)">
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate max-w-full">{ad.name}</span>
            <AutomationLabel automation={ad.automation} className="text-[11px]" />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default CampaignAutomationCell;
