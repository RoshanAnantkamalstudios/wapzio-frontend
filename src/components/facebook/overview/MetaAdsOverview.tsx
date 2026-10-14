/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/navigation";
import { Button } from "@/src/elements/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/elements/ui/select";
import { cn } from "@/src/lib/utils";
import { ROUTES } from "@/src/constants";
import { formatDateTime } from "@/src/utils";
import { useGetFacebookAdAccountsQuery, useGetFbAdsOverviewQuery } from "@/src/redux/api/facebookApi";
import Can from "@/src/components/shared/Can";
import { AdMetaStatusBadge, AdMetaStatusModal, MetaStatusLevel } from "@/src/components/facebook/ads/AdMetaStatus";
import { AlertTriangle, ArrowRight, CheckCircle2, Loader2, Megaphone, Plus, RefreshCcw, Target, Users, Wallet } from "lucide-react";

/**
 * Meta Ads overview — one screen per ad account.
 *
 * Four cards, what needs attention, and the campaigns with spend and leads.
 * Spend and clicks are Meta's numbers; leads are what Wapzio received (form
 * leads and WhatsApp chats started from an ad), which is what a tenant can
 * check against their inbox. The backend asks Meta on every read, so the
 * Refresh button is a real refresh.
 */

const money = (value: number | null | undefined, currency?: string | null) => {
  const n = Number(value || 0);
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: currency || "INR", maximumFractionDigits: 2 }).format(n);
  } catch {
    return `${currency || ""} ${n.toFixed(2)}`.trim();
  }
};
const count = (value: number | null | undefined) => new Intl.NumberFormat("en-IN").format(Number(value || 0));

export const MetaAdsOverview: React.FC = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const [accountId, setAccountId] = useState<string>("");
  const [days, setDays] = useState<number>(30);
  const [statusItem, setStatusItem] = useState<{ item: any; level: MetaStatusLevel } | null>(null);

  const { data: accountsResult, isLoading: isLoadingAccounts } = useGetFacebookAdAccountsQuery({ page: 1, limit: 100 });
  const accounts: any[] = useMemo(() => (Array.isArray(accountsResult?.data) ? accountsResult.data : []), [accountsResult]);

  // The first account that can advertise, until the client picks another.
  // Derived rather than set in an effect, so the first render already has it.
  const defaultAccountId = useMemo(() => {
    const usable = accounts.find((a) => a.can_advertise !== false) || accounts[0];
    return usable?.ad_account_id || "";
  }, [accounts]);
  const activeAccountId = accountId || defaultAccountId;

  const { data, isLoading, isFetching, isError, error, refetch } = useGetFbAdsOverviewQuery(
    { ad_account_id: activeAccountId, days },
    { skip: !activeAccountId },
  );
  const overview = data?.data;
  const currency = overview?.account?.currency || accounts.find((a) => a.ad_account_id === activeAccountId)?.currency || "INR";
  const cards = overview?.cards;
  const campaigns: any[] = overview?.campaigns || [];
  const attention: any[] = overview?.attention || [];

  const openItem = (item: any) => {
    if (item.level === "campaign") router.push(`${ROUTES.FacebookAccount}/adsets/${item.campaign_id}`);
    else if (item.level === "adset") router.push(`${ROUTES.FacebookAccount}/ads/${item.ad_set_id}`);
    else router.push(`${ROUTES.FacebookAccount}/ads/${item.ad_set_id}`);
  };

  const cardClass = "rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5 shadow-sm";
  const cardLabel = "text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2";
  const cardValue = "text-2xl font-black text-slate-900 dark:text-white mt-2 tabular-nums";
  const cardNote = "text-[11px] text-slate-400 mt-1";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t("meta_ads_overview", "Overview")}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t("overview_subtitle", "What is running, what it cost, what came back — for one ad account.")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Select value={activeAccountId} onValueChange={setAccountId} disabled={isLoadingAccounts || accounts.length === 0}>
            <SelectTrigger className="h-11 min-w-[220px] bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
              <SelectValue placeholder={isLoadingAccounts ? t("loading_accounts", "Loading accounts…") : t("select_ad_account", "Select an ad account")} />
            </SelectTrigger>
            <SelectContent className="dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
              {accounts.map((a) => (
                <SelectItem key={a.ad_account_id} value={a.ad_account_id} className="dark:hover:bg-(--table-hover) text-sm">
                  {a.name} · {a.currency}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex rounded-lg border border-slate-200 dark:border-(--card-border-color) overflow-hidden">
            {[7, 30].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                className={cn("h-11 px-4 text-xs font-bold transition-colors", days === d ? "bg-primary text-white" : "bg-white dark:bg-(--page-body-bg) text-slate-500 hover:bg-slate-50 dark:hover:bg-(--table-hover)")}
              >
                {d === 7 ? t("last_7_days", "Last 7 days") : t("last_30_days", "Last 30 days")}
              </button>
            ))}
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => refetch()}
            disabled={!activeAccountId || isFetching}
            className="h-11 px-4 rounded-lg font-bold border-slate-200 dark:border-(--card-border-color) gap-2"
          >
            <RefreshCcw size={16} className={isFetching ? "animate-spin" : ""} />
            {t("refresh", "Refresh")}
          </Button>
          <Can permission="create.facebook_ads">
            <Button
              type="button"
              onClick={() => router.push(`${ROUTES.FacebookAccount}/wizard?accountId=${activeAccountId}`)}
              disabled={!activeAccountId}
              className="h-11 px-5 rounded-lg font-bold bg-primary text-white hover:bg-primary/90 gap-2"
            >
              <Plus size={16} />
              {t("create_campaign", "Create Campaign")}
            </Button>
          </Can>
        </div>
      </div>

      {!isLoadingAccounts && accounts.length === 0 && (
        <div className={cn(cardClass, "text-sm text-slate-500")}>
          {t("overview_no_accounts", "No ad account connected yet. Connect Facebook and press Sync Ads under Click To WhatsApp Ads first.")}
        </div>
      )}

      {isError && (
        <div className="flex items-start gap-2 p-4 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/40 text-sm text-red-700 dark:text-red-300">
          <AlertTriangle size={16} className="shrink-0 mt-0.5" />
          <span>{(error as any)?.data?.error || t("overview_failed", "Could not build the overview from Meta.")}</span>
        </div>
      )}

      {/* Cards */}
      {activeAccountId && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className={cardClass}>
            <p className={cardLabel}><Megaphone size={14} className="text-primary" /> {t("active_campaigns", "Active campaigns")}</p>
            <p className={cardValue}>{isLoading ? "—" : count(cards?.active_campaigns)}</p>
            <p className={cardNote}>{isLoading ? "" : t("of_total_campaigns", "of {{count}} campaigns", { count: cards?.total_campaigns || 0 })}</p>
          </div>
          <div className={cardClass}>
            <p className={cardLabel}><Wallet size={14} className="text-primary" /> {t("amount_spent", "Amount spent")}</p>
            <p className={cardValue}>{isLoading ? "—" : money(cards?.spend, currency)}</p>
            <p className={cardNote}>{isLoading ? "" : `${count(cards?.impressions)} ${t("impressions", "impressions")} · ${count(cards?.clicks)} ${t("clicks", "clicks")}`}</p>
          </div>
          <div className={cardClass}>
            <p className={cardLabel}><Users size={14} className="text-primary" /> {t("leads_received", "Leads received")}</p>
            <p className={cardValue}>{isLoading ? "—" : count(cards?.leads)}</p>
            <p className={cardNote}>{isLoading ? "" : t("leads_breakdown", "{{form}} form · {{chat}} WhatsApp", { form: cards?.form_leads || 0, chat: cards?.chat_leads || 0 })}</p>
          </div>
          <div className={cardClass}>
            <p className={cardLabel}><Target size={14} className="text-primary" /> {t("cost_per_lead", "Cost per lead")}</p>
            <p className={cardValue}>{isLoading ? "—" : cards?.cost_per_lead != null ? money(cards.cost_per_lead, currency) : "—"}</p>
            <p className={cardNote}>{isLoading ? "" : t("overview_leads_note", "Spend divided by leads Wapzio received.")}</p>
          </div>
        </div>
      )}

      {/* Needs attention */}
      {activeAccountId && !isLoading && (
        attention.length > 0 ? (
          <div className="rounded-lg border border-amber-200 dark:border-amber-900/50 bg-amber-50/60 dark:bg-amber-950/20 p-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 flex items-center gap-2">
              <AlertTriangle size={14} /> {t("needs_attention", "Needs attention")}
            </p>
            {attention.map((item) => (
              <div key={`${item.level}:${item._id}`} className="flex flex-wrap items-center gap-3 text-sm">
                <AdMetaStatusBadge summary={item.review_summary} onClick={() => setStatusItem({ item, level: item.level })} />
                <span className="font-bold text-slate-800 dark:text-slate-100 truncate max-w-xs">{item.name}</span>
                <span className="text-[10px] uppercase tracking-wider text-slate-400">{item.level === "adset" ? t("level_ad_set", "Ad set") : item.level === "ad" ? t("level_ad", "Ad") : t("level_campaign", "Campaign")}</span>
                <button type="button" onClick={() => openItem(item)} className="inline-flex items-center gap-1 text-xs font-bold text-blue-600">
                  {t("open_item", "Open")} <ArrowRight size={12} />
                </button>
              </div>
            ))}
          </div>
        ) : campaigns.length > 0 ? (
          <p className="inline-flex items-center gap-2 text-xs font-bold text-primary"><CheckCircle2 size={14} /> {t("all_clear", "Nothing needs attention")}</p>
        ) : null
      )}

      {/* Campaigns */}
      {activeAccountId && (
        <div className={cn(cardClass, "p-0 overflow-hidden")}>
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-(--card-border-color)">
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200">{t("overview_campaigns", "Campaigns")}</h2>
            <span className="text-[11px] text-slate-400">
              {overview?.synced_at ? `${t("last_checked", "Last checked")}: ${formatDateTime(overview.synced_at)}` : ""}
            </span>
          </div>
          {isLoading ? (
            <div className="flex items-center justify-center py-12 text-slate-400"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
          ) : campaigns.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-slate-500">
              {t("no_campaigns_overview", "No campaigns on this ad account yet.")}
            </div>
          ) : (
            <div className="overflow-x-auto table-custom-scrollbar">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-(--card-border-color)">
                    <th className="px-5 py-3 font-bold">{t("campaign_name", "Campaign")}</th>
                    <th className="px-3 py-3 font-bold">{t("meta_status", "Meta status")}</th>
                    <th className="px-3 py-3 font-bold text-right">{t("spend", "Spend")}</th>
                    <th className="px-3 py-3 font-bold text-right">{t("leads", "Leads")}</th>
                    <th className="px-3 py-3 font-bold text-right">{t("cost_per_lead", "Cost per lead")}</th>
                    <th className="px-3 py-3 font-bold text-right">{t("clicks", "Clicks")}</th>
                    <th className="px-5 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {campaigns.map((c) => (
                    <tr
                      key={c._id}
                      onClick={() => router.push(`${ROUTES.FacebookAccount}/adsets/${c._id}`)}
                      className="border-b last:border-b-0 border-slate-50 dark:border-(--card-border-color) hover:bg-slate-50 dark:hover:bg-(--table-hover) cursor-pointer"
                    >
                      <td className="px-5 py-3">
                        <p className="font-bold text-slate-800 dark:text-slate-100">{c.name}</p>
                        <p className="text-[10px] uppercase tracking-wider text-slate-400">{c.objective}</p>
                      </td>
                      <td className="px-3 py-3">
                        <AdMetaStatusBadge summary={c.review_summary} onClick={() => setStatusItem({ item: c, level: "campaign" })} />
                      </td>
                      <td className="px-3 py-3 text-right font-bold tabular-nums">{money(c.spend, currency)}</td>
                      <td className="px-3 py-3 text-right tabular-nums">
                        {count(c.leads)}
                        {c.leads > 0 && <span className="block text-[10px] text-slate-400">{c.form_leads} {t("form_leads_short", "form")} · {c.chat_leads} WhatsApp</span>}
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums">{c.cost_per_lead != null ? money(c.cost_per_lead, currency) : "—"}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{count(c.clicks)}</td>
                      <td className="px-5 py-3 text-right">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-600">{t("view_ad_sets", "View Ad Sets")} <ArrowRight size={12} /></span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <AdMetaStatusModal item={statusItem?.item || null} level={statusItem?.level || "campaign"} onClose={() => setStatusItem(null)} />
    </div>
  );
};

export default MetaAdsOverview;
