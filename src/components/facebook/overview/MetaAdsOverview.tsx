/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/navigation";
import CountUp from "react-countup";
import { Button } from "@/src/elements/ui/button";
import { Card } from "@/src/elements/ui/card";
import { Skeleton } from "@/src/elements/ui/skeleton";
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
import { adCurrencySymbol } from "@/src/utils/currencyValue";
import { OBJECTIVES } from "@/src/data/facebook";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import {
  useGetFacebookAdAccountsQuery,
  useGetFbAdsOverviewQuery,
  useUpdateFbAdCampaignStatusMutation,
} from "@/src/redux/api/facebookApi";
import Can from "@/src/components/shared/Can";
import { AdMetaStatusBadge, AdMetaStatusModal, MetaStatusLevel } from "@/src/components/facebook/ads/AdMetaStatus";
import AiCampaignDialog from "@/src/components/facebook/wizard/AiCampaignDialog";
import { AlertTriangle, ArrowRight, CheckCircle2, Megaphone, Pause, Play, Plus, RefreshCcw, Sparkles, Target, Users, Wallet } from "lucide-react";

/**
 * Meta Ads overview — one screen per ad account.
 *
 * Four cards, the delivery numbers behind them, what needs attention, and
 * the campaigns with spend, Meta's own results and the leads Wapzio received.
 * Spend, impressions, reach, clicks and results are Meta's numbers; leads are
 * what Wapzio received (form leads and WhatsApp chats started from an ad),
 * which is what a tenant can check against their inbox. The backend asks Meta
 * on every read, so the Refresh button is a real refresh. With no account
 * chosen the backend picks the one with campaigns, so the screen opens on
 * something to look at.
 *
 * Nothing on this screen is a constant: every number, every note under a
 * card and every filter count comes from the response.
 *
 * Cards follow the Insights dashboard's look, so the two screens read as one.
 */

type Period = "7" | "30" | "90" | "all";
type StateKey = "running" | "waiting" | "blocked" | "off";

const objectiveLabel = (value?: string) =>
  OBJECTIVES.find((o) => o.value === value)?.label ||
  (value ? value.replace(/^OUTCOME_/, "").toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) : "—");
const count = (value: number | null | undefined) => new Intl.NumberFormat("en-IN").format(Number(value || 0));
const pct = (value: number | null | undefined) => (value == null ? "—" : `${Number(value).toFixed(2)}%`);

export const MetaAdsOverview: React.FC = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const [accountId, setAccountId] = useState<string>("");
  const [days, setDays] = useState<Period>("30");
  const [stateFilter, setStateFilter] = useState<StateKey | "all">("all");
  const [statusItem, setStatusItem] = useState<{ item: any; level: MetaStatusLevel } | null>(null);
  // A campaign about to be switched on. Turning one on starts Meta charging
  // the ad account, so it is never one unconfirmed click.
  const [switchOn, setSwitchOn] = useState<any | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [updateStatus] = useUpdateFbAdCampaignStatusMutation();

  const { data: accountsResult, isLoading: isLoadingAccounts } = useGetFacebookAdAccountsQuery({ page: 1, limit: 100 });
  const accounts: any[] = useMemo(() => (Array.isArray(accountsResult?.data) ? accountsResult.data : []), [accountsResult]);

  const { data, isLoading, isFetching, isError, error, refetch } = useGetFbAdsOverviewQuery({ ad_account_id: accountId || undefined, days });
  const overview = data?.data;
  // The account on screen: the one chosen, else the one the backend picked.
  const activeAccountId: string = accountId || overview?.account?.ad_account_id || "";
  const currency = overview?.account?.currency || accounts.find((a) => a.ad_account_id === activeAccountId)?.currency || "INR";
  const symbol = adCurrencySymbol(currency);
  const cards = overview?.cards;
  const byState = cards?.by_state || { running: 0, waiting: 0, blocked: 0, off: 0 };
  const campaigns: any[] = useMemo(() => overview?.campaigns || [], [overview]);
  const attention: any[] = overview?.attention || [];
  const noAccounts = !isLoadingAccounts && accounts.length === 0 && (error as any)?.status === 404;

  const money = (value: number | null | undefined) => (value == null ? "—" : `${symbol}${Number(value).toFixed(2)}`);

  const periodLabel: Record<Period, string> = {
    "7": t("last_7_days", "Last 7 days"),
    "30": t("last_30_days", "Last 30 days"),
    "90": t("last_90_days", "Last 90 days"),
    all: t("all_time", "All time"),
  };

  const stateLabel: Record<StateKey, string> = {
    running: t("state_running", "Running"),
    waiting: t("state_in_review", "In review"),
    blocked: t("state_needs_attention", "Needs attention"),
    off: t("state_off", "Off"),
  };

  const visibleCampaigns = useMemo(
    () => (stateFilter === "all" ? campaigns : campaigns.filter((c) => c.state === stateFilter)),
    [campaigns, stateFilter]
  );

  // The line under the Active campaigns card: what the other campaigns are
  // doing, in the same words as the chips, and only the states that exist.
  const stateParts = (["running", "waiting", "blocked", "off"] as StateKey[])
    .filter((key) => Number(byState[key] || 0) > 0)
    .map((key) => `${count(byState[key])} ${stateLabel[key].toLowerCase()}`);
  const deliveryNote = stateParts.length > 0 ? stateParts.join(" · ") : t("no_campaigns_yet", "No campaigns yet");

  const openItem = (item: any) => {
    if (item.level === "campaign") router.push(`${ROUTES.FacebookAccount}/adsets/${item.campaign_id}`);
    else router.push(`${ROUTES.FacebookAccount}/ads/${item.ad_set_id}`);
  };
  const createCampaign = () => router.push(`${ROUTES.FacebookAccount}/wizard${activeAccountId ? `?accountId=${activeAccountId}` : ""}`);
  const [aiOpen, setAiOpen] = useState(false);

  // Switching a campaign sends the change to Meta for the campaign, its ad
  // sets and its ads — Meta keeps the three apart, and a campaign switched on
  // over paused ad sets delivers nothing.
  const setCampaignStatus = async (campaign: any, status: "ACTIVE" | "PAUSED") => {
    setBusyId(String(campaign._id));
    try {
      const response: any = await updateStatus({ id: String(campaign._id), status }).unwrap();
      toast.success(response?.message || t("status_updated_success", "Campaign status updated successfully"));
      setSwitchOn(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.error || err?.data?.message || t("status_update_failed", "Failed to update status"));
    } finally {
      setBusyId(null);
    }
  };
  const changeDays = (value: Period) => {
    setDays(value);
    setStateFilter("all");
  };

  const stats = [
    {
      label: t("active_campaigns", "Active campaigns"),
      value: cards?.active_campaigns || 0,
      note: `${t("of_total_campaigns", "of {{count}} campaigns", { count: cards?.total_campaigns || 0 })} · ${deliveryNote}`,
      icon: Megaphone,
      color: "text-primary",
      bg: "bg-primary",
      lightBg: "bg-primary/10",
    },
    {
      label: t("amount_spent", "Amount spent"),
      value: cards?.spend || 0,
      prefix: symbol,
      decimals: 2,
      note: `${count(cards?.impressions)} ${t("impressions", "impressions")} · ${count(cards?.clicks)} ${String(t("clicks", "clicks")).toLowerCase()} · ${periodLabel[days]}`,
      icon: Wallet,
      color: "text-blue-600",
      bg: "bg-blue-600",
      lightBg: "bg-blue-50 dark:bg-blue-500/10",
    },
    {
      label: t("leads_received", "Leads received"),
      value: cards?.leads || 0,
      note: t("leads_breakdown", "{{form}} form · {{chat}} WhatsApp", { form: cards?.form_leads || 0, chat: cards?.chat_leads || 0 }),
      icon: Users,
      color: "text-violet-600",
      bg: "bg-violet-600",
      lightBg: "bg-violet-50 dark:bg-violet-500/10",
    },
    {
      label: t("cost_per_lead", "Cost per lead"),
      value: cards?.cost_per_lead ?? null,
      prefix: symbol,
      decimals: 2,
      note: t("overview_leads_note", "Spend divided by leads Wapzio received."),
      icon: Target,
      color: "text-rose-600",
      bg: "bg-rose-600",
      lightBg: "bg-rose-50 dark:bg-rose-500/10",
    },
  ];

  // The second strip: Meta's delivery numbers behind the spend card. Every
  // one of these is read from Meta for the chosen period; a dash means Meta
  // reported nothing, never a zero we invented.
  const delivery = [
    { label: t("impressions", "Impressions"), value: count(cards?.impressions), hint: t("impressions_hint", "Times the ads were shown") },
    { label: t("reach", "Reach"), value: count(cards?.reach_sum), hint: t("reach_hint", "People reached, added up per campaign") },
    { label: t("clicks", "Clicks"), value: count(cards?.clicks), hint: t("clicks_hint", "All clicks Meta counted") },
    { label: t("ctr", "CTR"), value: pct(cards?.ctr), hint: t("ctr_hint", "Clicks for every 100 times shown") },
    { label: t("cpc", "Cost per click"), value: cards?.cpc == null ? "—" : money(cards.cpc), hint: t("cpc_hint", "Spend divided by clicks") },
    { label: t("cpm", "Cost per 1,000"), value: cards?.cpm == null ? "—" : money(cards.cpm), hint: t("cpm_hint", "Spend for every 1,000 times shown") },
    { label: t("meta_results", "Meta results"), value: count(cards?.results), hint: t("meta_results_hint", "What Meta counted for each campaign's objective") },
    {
      label: t("cost_per_result", "Cost per result"),
      value: cards?.cost_per_result == null ? "—" : money(cards.cost_per_result),
      hint: t("cost_per_result_hint", "Spend divided by Meta's results"),
    },
  ];

  const chips: { key: StateKey | "all"; label: string; n: number }[] = [
    { key: "all", label: t("all_campaigns", "All campaigns"), n: campaigns.length },
    ...(["running", "waiting", "blocked", "off"] as StateKey[]).map((key) => ({ key, label: stateLabel[key], n: Number(byState[key] || 0) })),
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t("meta_ads_overview", "Overview")}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t("overview_subtitle", "What is running, what it cost, what came back — for one ad account.")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-full sm:w-[260px]">
            <Select value={activeAccountId} onValueChange={setAccountId} disabled={isLoadingAccounts || accounts.length === 0}>
              <SelectTrigger className="h-12 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) font-semibold">
                <SelectValue placeholder={isLoadingAccounts ? t("loading_accounts", "Loading accounts...") : t("select_ad_account", "Select an ad account")} />
              </SelectTrigger>
              <SelectContent className="dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)">
                {accounts.map((a) => (
                  <SelectItem key={a.ad_account_id} value={a.ad_account_id} className="dark:hover:bg-(--table-hover) text-sm">
                    {a.name} · {a.currency}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex h-12 rounded-lg border border-slate-200 dark:border-(--card-border-color) overflow-hidden bg-white dark:bg-(--page-body-bg)">
            {(["7", "30", "90", "all"] as Period[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => changeDays(d)}
                className={cn(
                  "px-3 sm:px-4 text-xs font-bold transition-colors whitespace-nowrap",
                  days === d ? "bg-primary text-white" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-(--table-hover)"
                )}
              >
                {d === "all" ? periodLabel.all : d === "7" ? t("days_7", "7 days") : d === "30" ? t("days_30", "30 days") : t("days_90", "90 days")}
              </button>
            ))}
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => refetch()}
            disabled={isFetching}
            className="font-bold h-12 px-5 rounded-lg border-slate-200 dark:border-(--card-border-color) hover:bg-slate-50 dark:hover:bg-(--table-hover) transition-all active:scale-95 flex items-center gap-2 shadow-sm"
          >
            <RefreshCcw size={18} className={isFetching ? "animate-spin" : ""} />
            {t("refresh", "Refresh")}
          </Button>
          <Can permission="create.facebook_ads">
            {/* Answer a few questions instead of filling four steps. The plan
                opens in the same wizard, pre-filled and editable — see
                AiCampaignDialog. */}
            <Button
              type="button"
              variant="outline"
              onClick={() => setAiOpen(true)}
              disabled={!activeAccountId}
              className="h-12 px-5 rounded-lg font-bold border-primary/40 text-primary hover:bg-primary/10 hover:text-primary flex items-center gap-2 disabled:opacity-50"
            >
              <Sparkles size={18} />
              {t("build_with_ai", "Build with AI")}
            </Button>
            <Button
              type="button"
              onClick={createCampaign}
              className="bg-primary text-white font-bold h-12 px-6 rounded-lg shadow-md transition-all active:scale-95 flex items-center gap-2"
            >
              <Plus size={18} />
              {t("create_campaign", "Create Campaign")}
            </Button>
          </Can>
        </div>
      </div>

      {noAccounts ? (
        <Card className="p-8 text-center border-slate-100 dark:bg-(--card-color) dark:border-(--card-border-color) shadow-sm">
          <p className="text-sm text-slate-500">
            {t("overview_no_accounts", "No ad account connected yet. Connect Facebook and press Sync Ads under Campaigns first.")}
          </p>
        </Card>
      ) : isError ? (
        <div className="flex items-start gap-2 p-4 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/40 text-sm text-red-700 dark:text-red-300">
          <AlertTriangle size={16} className="shrink-0 mt-0.5" />
          <span>{(error as any)?.data?.error || t("overview_failed", "Could not build the overview from Meta.")}</span>
        </div>
      ) : null}

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
        {stats.map((stat, i) => (
          <Card
            key={i}
            className="sm:p-6 p-4 border-slate-100 dark:bg-(--card-color) dark:border-(--card-border-color) shadow hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden"
          >
            <div className={`absolute -top-6 -right-6 w-24 h-24 rounded-full blur-2xl opacity-15 transition-all duration-500 group-hover:opacity-25 ${stat.bg}`} />
            <div className="relative z-10 flex items-start gap-4">
              <div className={`p-3 rounded-lg ${stat.lightBg} ${stat.color} transition-colors shrink-0 group-hover:scale-110 duration-300`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">{stat.label}</span>
                {isLoading ? (
                  <Skeleton className="h-7 w-20 mt-1" />
                ) : (
                  <span className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white truncate">
                    {stat.value === null ? (
                      "—"
                    ) : (
                      <>
                        {stat.prefix}
                        <CountUp end={Number(stat.value)} duration={1.2} decimals={stat.decimals ?? 0} separator="," />
                      </>
                    )}
                  </span>
                )}
                <span className="text-[11px] text-slate-400 mt-0.5 truncate" title={isLoading ? "" : stat.note}>
                  {isLoading ? "" : stat.note}
                </span>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Delivery — Meta's numbers behind the cards */}
      <Card className="p-0 overflow-hidden border-slate-100 dark:bg-(--card-color) dark:border-(--card-border-color) shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-b border-slate-100 dark:border-(--card-border-color)">
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200">{t("delivery_from_meta", "Delivery")}</h2>
          <span className="text-[11px] text-slate-400">
            {t("delivery_source", "Meta's own numbers for")} {periodLabel[days].toLowerCase()}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 divide-x divide-y xl:divide-y-0 divide-slate-100 dark:divide-(--card-border-color)">
          {delivery.map((item) => (
            <div key={item.label} className="px-4 py-3.5 min-w-0" title={item.hint}>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">{item.label}</p>
              {isLoading ? (
                <Skeleton className="h-5 w-14 mt-1.5" />
              ) : (
                <p className="text-base font-bold text-slate-800 dark:text-slate-100 truncate mt-0.5">{item.value}</p>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Needs attention */}
      {!isLoading && !isError && (
        attention.length > 0 ? (
          <div className="rounded-lg border border-amber-200 dark:border-amber-900/50 bg-amber-50/60 dark:bg-amber-950/20 p-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 flex items-center gap-2">
              <AlertTriangle size={14} /> {t("needs_attention", "Needs attention")}
            </p>
            {attention.map((item) => (
              <div key={`${item.level}:${item._id}`} className="flex flex-wrap items-center gap-3 text-sm">
                <AdMetaStatusBadge summary={item.review_summary} onClick={() => setStatusItem({ item, level: item.level })} />
                <span className="font-bold text-slate-800 dark:text-slate-100 truncate max-w-xs">{item.name}</span>
                <span className="text-[10px] uppercase tracking-wider text-slate-400">
                  {item.level === "adset" ? t("level_ad_set", "Ad set") : item.level === "ad" ? t("level_ad", "Ad") : t("level_campaign", "Campaign")}
                </span>
                <button type="button" onClick={() => openItem(item)} className="inline-flex items-center gap-1 text-xs font-bold text-blue-600">
                  {t("open_item", "Open")} <ArrowRight size={12} />
                </button>
              </div>
            ))}
          </div>
        ) : campaigns.length > 0 ? (
          <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/10 text-primary text-xs font-bold">
            <CheckCircle2 size={14} /> {t("all_clear", "Nothing needs attention")}
          </div>
        ) : null
      )}

      {/* Campaigns */}
      <Card className="p-0 overflow-hidden border-slate-100 dark:bg-(--card-color) dark:border-(--card-border-color) shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-100 dark:border-(--card-border-color)">
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200">{t("overview_campaigns", "Campaigns")}</h2>
            {!isLoading && campaigns.length > 0 && (
              <p className="text-[11px] text-slate-400 mt-0.5">
                {t("campaigns_structure", "{{campaigns}} campaigns · {{adSets}} ad sets · {{ads}} ads", {
                  campaigns: campaigns.length,
                  adSets: cards?.ad_sets || 0,
                  ads: cards?.ads || 0,
                })}
              </p>
            )}
          </div>
          <span className="text-[11px] text-slate-400">
            {overview?.synced_at ? `${t("last_checked", "Last checked")}: ${formatDateTime(overview.synced_at)}` : ""}
          </span>
        </div>

        {/* State filter — counts come from the response, so a chip can never
            disagree with the badge on the row. */}
        {!isLoading && campaigns.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 px-5 py-3 border-b border-slate-100 dark:border-(--card-border-color) bg-slate-50/60 dark:bg-(--page-body-bg)">
            {chips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => setStateFilter(chip.key)}
                disabled={chip.n === 0 && chip.key !== "all"}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors border",
                  stateFilter === chip.key
                    ? "bg-primary text-white border-primary"
                    : "bg-white dark:bg-(--card-color) text-slate-500 border-slate-200 dark:border-(--card-border-color) hover:bg-slate-100 dark:hover:bg-(--table-hover)",
                  chip.n === 0 && chip.key !== "all" ? "opacity-40 cursor-not-allowed" : ""
                )}
              >
                {chip.label} <span className={cn("ml-1", stateFilter === chip.key ? "text-white/80" : "text-slate-400")}>{count(chip.n)}</span>
              </button>
            ))}
            {Number(byState.running || 0) === 0 && (
              <span className="text-[11px] text-slate-500 dark:text-slate-400 ml-1">
                {t("nothing_running_hint", "Nothing is running — Meta has every campaign stopped. Use Turn on to start one.")}
              </span>
            )}
          </div>
        )}

        {isLoading ? (
          <div className="p-5 space-y-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}
          </div>
        ) : campaigns.length === 0 ? (
          <div className="px-5 py-12 text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-full bg-slate-100 dark:bg-(--page-body-bg) flex items-center justify-center text-slate-400">
              <Megaphone size={22} />
            </div>
            <p className="text-sm text-slate-500">{t("no_campaigns_overview", "No campaigns on this ad account yet.")}</p>
            <Can permission="create.facebook_ads">
              <Button type="button" onClick={createCampaign} className="bg-primary text-white font-bold h-11 px-6 rounded-lg gap-2">
                <Plus size={16} /> {t("create_campaign", "Create Campaign")}
              </Button>
            </Can>
          </div>
        ) : visibleCampaigns.length === 0 ? (
          <div className="px-5 py-12 text-center space-y-3">
            <p className="text-sm text-slate-500">{t("no_campaigns_in_state", "No campaign is in this state right now.")}</p>
            <Button type="button" variant="outline" onClick={() => setStateFilter("all")} className="h-10 px-5 rounded-lg font-bold">
              {t("show_all_campaigns", "Show all campaigns")}
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto table-custom-scrollbar">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-(--card-border-color) bg-slate-50/60 dark:bg-(--page-body-bg)">
                  <th className="px-5 py-3 font-bold">{t("campaign_name", "Campaign")}</th>
                  <th className="px-3 py-3 font-bold">{t("meta_status", "Meta status")}</th>
                  <th className="px-3 py-3 font-bold text-right">{t("budget", "Budget")}</th>
                  <th className="px-3 py-3 font-bold text-right">{t("spend", "Spend")}</th>
                  <th className="px-3 py-3 font-bold text-right">{t("results", "Results")}</th>
                  <th className="px-3 py-3 font-bold text-right">{t("leads", "Leads")}</th>
                  <th className="px-3 py-3 font-bold text-right">{t("cost_per_lead", "Cost per lead")}</th>
                  <th className="px-3 py-3 font-bold text-right">{t("clicks", "Clicks")}</th>
                  <th className="px-3 py-3 font-bold text-right">{t("impressions", "Impressions")}</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {visibleCampaigns.map((c) => (
                  <tr
                    key={c._id}
                    onClick={() => router.push(`${ROUTES.FacebookAccount}/adsets/${c._id}`)}
                    className="border-b last:border-b-0 border-slate-100 dark:border-(--card-border-color) hover:bg-slate-50 dark:hover:bg-(--table-hover) cursor-pointer"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-slate-800 dark:text-slate-100">{c.name}</p>
                      <p className="text-[11px] text-slate-400">
                        {objectiveLabel(c.objective)}
                        {" · "}
                        {t("structure_short", "{{adSets}} ad sets · {{ads}} ads", { adSets: c.ad_sets || 0, ads: c.ads || 0 })}
                      </p>
                    </td>
                    <td className="px-3 py-3.5">
                      <AdMetaStatusBadge summary={c.review_summary} onClick={() => setStatusItem({ item: c, level: "campaign" })} />
                    </td>
                    <td className="px-3 py-3.5 text-right whitespace-nowrap">
                      {c.daily_budget > 0 ? (
                        <span className="text-slate-700 dark:text-slate-200">{money(c.daily_budget)}<span className="text-[10px] text-slate-400">/{t("day", "day")}</span></span>
                      ) : c.lifetime_budget ? (
                        <span className="text-slate-700 dark:text-slate-200">{money(c.lifetime_budget)}<span className="text-[10px] text-slate-400"> {t("total", "total")}</span></span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                      {c.is_cbo && <span className="block text-[10px] text-slate-400">{t("cbo_short", "Campaign budget")}</span>}
                    </td>
                    <td className="px-3 py-3.5 text-right font-bold text-slate-800 dark:text-slate-100">{money(c.spend)}</td>
                    <td className="px-3 py-3.5 text-right">
                      <span className="font-bold text-slate-800 dark:text-slate-100">{count(c.results)}</span>
                      <span className="block text-[10px] text-slate-400 whitespace-nowrap">{c.result_label}</span>
                      {c.cost_per_result != null && (
                        <span className="block text-[10px] text-slate-400 whitespace-nowrap">{money(c.cost_per_result)} {t("each", "each")}</span>
                      )}
                    </td>
                    <td className="px-3 py-3.5 text-right">
                      <span className="font-bold text-slate-800 dark:text-slate-100">{count(c.leads)}</span>
                      {c.leads > 0 && <span className="block text-[10px] text-slate-400">{c.form_leads} {t("form_leads_short", "form")} · {c.chat_leads} WhatsApp</span>}
                      {c.leads > 0 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`${ROUTES.MetaAdsLeads}?campaign_id=${c._id}&ad_account_id=${activeAccountId}`);
                          }}
                          className="block ml-auto mt-0.5 text-[10px] font-bold text-blue-600 hover:underline whitespace-nowrap"
                        >
                          {t("view_leads", "View leads")}
                        </button>
                      )}
                    </td>
                    <td className="px-3 py-3.5 text-right">{c.cost_per_lead != null ? money(c.cost_per_lead) : "—"}</td>
                    <td className="px-3 py-3.5 text-right">
                      <span className="text-slate-700 dark:text-slate-200">{count(c.clicks)}</span>
                      <span className="block text-[10px] text-slate-400 whitespace-nowrap">{pct(c.ctr)} {t("ctr", "CTR")}</span>
                    </td>
                    <td className="px-3 py-3.5 text-right">
                      <span className="text-slate-700 dark:text-slate-200">{count(c.impressions)}</span>
                      <span className="block text-[10px] text-slate-400 whitespace-nowrap">{count(c.reach)} {t("reach", "reach")}</span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex flex-col items-end gap-1.5">
                        <Can permission="update.facebook_ads">
                          <button
                            type="button"
                            disabled={busyId === String(c._id)}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (c.state === "running") setCampaignStatus(c, "PAUSED");
                              else setSwitchOn(c);
                            }}
                            className={cn(
                              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-colors whitespace-nowrap disabled:opacity-50",
                              c.state === "running"
                                ? "border-slate-200 dark:border-(--card-border-color) text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-(--table-hover)"
                                : "border-primary/30 text-primary hover:bg-primary/10"
                            )}
                          >
                            {c.state === "running" ? <><Pause size={12} /> {t("pause_campaign", "Pause")}</> : <><Play size={12} /> {t("turn_on_campaign", "Turn on")}</>}
                          </button>
                        </Can>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 whitespace-nowrap">{t("view_ad_sets", "View Ad Sets")} <ArrowRight size={12} /></span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Turning a campaign on spends money, so it is confirmed with the
          budget in front of the client, in their own currency. */}
      <Dialog open={!!switchOn} onOpenChange={(open) => !open && setSwitchOn(null)}>
        <DialogContent className="sm:max-w-md!">
          <DialogHeader>
            <DialogTitle>{t("turn_campaign_on_title", "Turn this campaign on?")}</DialogTitle>
          </DialogHeader>
          {switchOn && (
            <div className="space-y-4">
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{switchOn.name}</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {t(
                  "turn_campaign_on_body",
                  "Meta starts showing this campaign and charging your ad account. Its {{adSets}} ad sets and {{ads}} ads are switched on with it; ads Meta has not reviewed yet go to review first.",
                  { adSets: switchOn.ad_sets || 0, ads: switchOn.ads || 0 }
                )}
              </p>
              <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) px-3 py-2 text-sm">
                <span className="text-slate-500">{t("budget", "Budget")}: </span>
                <span className="font-bold text-slate-800 dark:text-slate-100">
                  {switchOn.daily_budget > 0
                    ? `${money(switchOn.daily_budget)} / ${t("day", "day")}`
                    : switchOn.lifetime_budget
                      ? `${money(switchOn.lifetime_budget)} ${t("total", "total")}`
                      : t("budget_on_ad_sets", "set on the ad sets")}
                </span>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" className="h-10 px-5 rounded-lg font-bold" onClick={() => setSwitchOn(null)}>
                  {t("cancel", "Cancel")}
                </Button>
                <Button
                  type="button"
                  disabled={busyId === String(switchOn._id)}
                  onClick={() => setCampaignStatus(switchOn, "ACTIVE")}
                  className="bg-primary text-white h-10 px-5 rounded-lg font-bold gap-2"
                >
                  <Play size={14} /> {t("turn_on_campaign", "Turn on")}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AdMetaStatusModal item={statusItem?.item || null} level={statusItem?.level || "campaign"} onClose={() => setStatusItem(null)} />

      {/* Mounted only while open, so each run starts on an empty brief. */}
      {aiOpen ? (
        <AiCampaignDialog
          open={aiOpen}
          onClose={() => setAiOpen(false)}
          adAccountId={activeAccountId}
          defaults={{ business_name: accounts.find((a) => a.ad_account_id === activeAccountId)?.name || "" }}
        />
      ) : null}
    </div>
  );
};

export default MetaAdsOverview;
