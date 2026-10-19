/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useRouter, useSearchParams } from "next/navigation";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import { Button } from "@/src/elements/ui/button";
import { Card } from "@/src/elements/ui/card";
import { Badge } from "@/src/elements/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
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
import { OBJECTIVES } from "@/src/data/facebook";
import { useGetFacebookAdAccountsQuery, useGetFbCampaignLeadsQuery } from "@/src/redux/api/facebookApi";
import { DataTable } from "@/src/shared/DataTable";
import { Column } from "@/src/types/shared";
import {
  AlertTriangle,
  ClipboardList,
  Download,
  Eye,
  Inbox,
  Info,
  MessageCircle,
  RefreshCcw,
  Users,
} from "lucide-react";

/**
 * Leads by campaign — every lead an ad account's campaigns produced, in one
 * list, whichever way it arrived: an instant-form submission or a WhatsApp
 * chat started from a Click-to-WhatsApp ad. Pick a campaign, a period and a
 * source; open the chat or the answers; export the lot as CSV.
 *
 * Opened from the Overview with ?campaign_id= the campaign is pre-selected.
 */

type Source = "all" | "form" | "whatsapp";
type Period = "7" | "30" | "90" | "all";

interface LeadRow {
  id: string;
  source: "form" | "whatsapp";
  received_at: string | null;
  name: string;
  phone: string;
  email: string;
  campaign_id: string | null;
  campaign_name: string;
  ad_set_name: string;
  ad_id: string | null;
  ad_name: string;
  contact_id: string | null;
  status: string;
  error_message: string | null;
  form_name: string;
  lead_gen_id: string | null;
  answers: { label: string; value: string }[];
  headline: string | null;
}

const STATUS_META: Record<string, { label: string; className: string }> = {
  chat: { label: "Chat started", className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-400" },
  created: { label: "Contact created", className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-400" },
  mapped: { label: "Mapped", className: "bg-blue-500/10 text-blue-600 border-blue-500/20 dark:bg-blue-500/20 dark:text-blue-400" },
  pending: { label: "Waiting for mapping", className: "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:bg-amber-500/20 dark:text-amber-400" },
  failed: { label: "Failed", className: "bg-red-500/10 text-red-600 border-red-500/20 dark:bg-red-500/20 dark:text-red-400" },
};

const objectiveLabel = (value?: string | null) =>
  OBJECTIVES.find((o) => o.value === value)?.label || "";

const count = (value: number | null | undefined) => new Intl.NumberFormat("en-IN").format(Number(value || 0));

export const MetaAdsLeads: React.FC = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const workspaceId = useSelector((state: any) => state?.workspace?.selectedWorkspace?._id) as string | undefined;

  // Lazy, so a link from the Overview opens on its campaign without an effect.
  const [accountId, setAccountId] = useState<string>(() => searchParams.get("ad_account_id") || "");
  const [campaignId, setCampaignId] = useState<string>(() => searchParams.get("campaign_id") || "");
  const [days, setDays] = useState<Period>("30");
  const [source, setSource] = useState<Source>("all");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [openLead, setOpenLead] = useState<LeadRow | null>(null);
  const [exporting, setExporting] = useState(false);

  const { data: accountsResult, isLoading: isLoadingAccounts } = useGetFacebookAdAccountsQuery({ page: 1, limit: 100 });
  const accounts: any[] = useMemo(() => (Array.isArray(accountsResult?.data) ? accountsResult.data : []), [accountsResult]);

  const queryArgs = {
    ad_account_id: accountId || undefined,
    campaign_id: campaignId || undefined,
    days,
    source,
    page,
    limit,
  };
  const { data, isLoading, isFetching, isError, error, refetch } = useGetFbCampaignLeadsQuery(queryArgs);
  const result = data?.data;
  const rows: LeadRow[] = useMemo(() => (result?.rows as LeadRow[]) || [], [result]);
  const campaigns: any[] = result?.campaigns || [];
  const totals = result?.totals;
  const total = result?.pagination?.totalItems ?? 0;
  const activeAccountId: string = accountId || result?.account?.ad_account_id || "";
  const noAccounts = !isLoadingAccounts && accounts.length === 0 && (error as any)?.status === 404;
  const activeCampaign = campaigns.find((c) => c._id === campaignId) || null;

  const changeAccount = (value: string) => {
    setAccountId(value);
    setCampaignId("");
    setPage(1);
  };
  const changeCampaign = (value: string) => {
    setCampaignId(value === "all" ? "" : value);
    setPage(1);
  };
  const changeDays = (value: Period) => {
    setDays(value);
    setPage(1);
  };
  const changeSource = (value: Source) => {
    setSource(value);
    setPage(1);
  };

  const openChat = (row: LeadRow) => {
    if (row.contact_id) router.push(`${ROUTES.WAChat}?contact_id=${row.contact_id}`);
  };

  // The CSV goes through the same proxy as the table, with the same filters
  // and no paging. Fetched rather than linked so the workspace header travels
  // with it and a refused download shows a message instead of a blank tab.
  const exportCsv = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams();
      if (activeAccountId) params.set("ad_account_id", activeAccountId);
      if (campaignId) params.set("campaign_id", campaignId);
      params.set("days", days);
      params.set("source", source);
      params.set("format", "csv");
      const response = await fetch(`/api/facebook-ads/leads?${params.toString()}`, {
        headers: workspaceId ? { "x-workspace-id": workspaceId } : {},
      });
      if (!response.ok) {
        let message = t("export_failed", "Could not export the leads.");
        try {
          const body = await response.json();
          message = body?.error || body?.message || message;
        } catch {
          /* not JSON */
        }
        throw new Error(message);
      }
      const disposition = response.headers.get("content-disposition") || "";
      const match = /filename="([^"]+)"/.exec(disposition);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = match?.[1] || "meta-ads-leads.csv";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e: any) {
      toast.error(e?.message || t("export_failed", "Could not export the leads."));
    } finally {
      setExporting(false);
    }
  };

  const columns: Column<LeadRow>[] = [
    {
      header: t("received", "Received"),
      cell: (row) => (
        <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
          {row.received_at ? formatDateTime(row.received_at) : "—"}
        </span>
      ),
    },
    {
      header: t("lead", "Lead"),
      cell: (row) => (
        <div className="min-w-0">
          <p className="font-semibold text-slate-800 dark:text-slate-100 truncate max-w-[220px]">{row.name || "—"}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {row.phone || row.email || "—"}
            {row.phone && row.email ? ` · ${row.email}` : ""}
          </p>
        </div>
      ),
    },
    {
      header: t("source", "Source"),
      cell: (row) =>
        row.source === "form" ? (
          <span className="inline-flex items-center gap-1.5 rounded-md bg-violet-50 dark:bg-violet-500/10 px-2 py-1 text-[11px] font-bold text-violet-700 dark:text-violet-300 whitespace-nowrap">
            <ClipboardList size={12} /> {t("instant_form", "Instant form")}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 dark:bg-emerald-500/10 px-2 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 whitespace-nowrap">
            <MessageCircle size={12} /> WhatsApp
          </span>
        ),
    },
    {
      header: t("campaign_name", "Campaign"),
      cell: (row) => (
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate max-w-[240px]">
            {row.campaign_name || t("campaign_not_in_wapzio", "Built in Ads Manager")}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[240px]">
            {[row.ad_set_name, row.ad_name || row.headline].filter(Boolean).join(" · ") || (row.ad_id ? `${t("ad", "Ad")} ${row.ad_id}` : "")}
          </p>
        </div>
      ),
    },
    {
      header: t("status", "Status"),
      cell: (row) => {
        const meta = STATUS_META[row.status] || STATUS_META.pending;
        return (
          <div className="flex items-center gap-1.5">
            <Badge className={`w-fit px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide whitespace-nowrap ${meta.className}`}>{meta.label}</Badge>
            {row.status === "failed" && row.error_message && (
              <span title={row.error_message} className="flex items-center text-red-500">
                <Info size={13} className="shrink-0" />
              </span>
            )}
          </div>
        );
      },
    },
    {
      header: t("actions", "Actions"),
      className: "text-right",
      cell: (row) => (
        <div className="flex justify-end gap-1">
          {row.source === "form" && (
            <Button
              variant="outline"
              size="sm"
              title={t("view_answers", "View answers")}
              className="w-9 h-9 border-none text-primary hover:text-primary hover:bg-primary/10 rounded-lg dark:hover:bg-primary/20 transition-all shadow-xs"
              onClick={() => setOpenLead(row)}
            >
              <Eye size={16} />
            </Button>
          )}
          {row.contact_id && (
            <Button
              variant="outline"
              size="sm"
              title={t("open_chat", "Open chat")}
              className="w-9 h-9 border-none text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-lg transition-all shadow-xs"
              onClick={() => openChat(row)}
            >
              <MessageCircle size={16} />
            </Button>
          )}
        </div>
      ),
    },
  ];

  const periodLabel: Record<Period, string> = {
    "7": t("last_7_days", "Last 7 days"),
    "30": t("last_30_days", "Last 30 days"),
    "90": t("last_90_days", "Last 90 days"),
    all: t("all_time", "All time"),
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t("meta_ads_leads", "Leads by campaign")}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {t("leads_by_campaign_subtitle", "Every lead your campaigns produced — form submissions and WhatsApp chats — by campaign.")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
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
          <Button
            type="button"
            onClick={exportCsv}
            disabled={exporting || isLoading || total === 0}
            className="bg-primary text-white font-bold h-12 px-6 rounded-lg shadow-md transition-all active:scale-95 flex items-center gap-2"
          >
            <Download size={18} className={exporting ? "animate-bounce" : ""} />
            {t("export_csv", "Export CSV")}
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-full sm:w-[240px]">
          <Select value={activeAccountId} onValueChange={changeAccount} disabled={isLoadingAccounts || accounts.length === 0}>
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
        <div className="w-full sm:w-[300px]">
          <Select value={campaignId || "all"} onValueChange={changeCampaign} disabled={isLoading || campaigns.length === 0}>
            <SelectTrigger className="h-12 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) font-semibold">
              <SelectValue placeholder={t("all_campaigns", "All campaigns")} />
            </SelectTrigger>
            <SelectContent className="dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color) max-h-80">
              <SelectItem value="all" className="dark:hover:bg-(--table-hover) text-sm">
                {t("all_campaigns", "All campaigns")}
              </SelectItem>
              {campaigns.map((c) => (
                <SelectItem key={c._id} value={c._id} className="dark:hover:bg-(--table-hover) text-sm">
                  <span className="flex items-center gap-2">
                    <span className="truncate max-w-[200px]">{c.name}</span>
                    <span className="text-[10px] font-bold text-slate-400">{count(c.leads)}</span>
                  </span>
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
              className={cn("px-3 sm:px-4 text-xs font-bold transition-colors whitespace-nowrap", days === d ? "bg-primary text-white" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-(--table-hover)")}
            >
              {d === "all" ? periodLabel.all : d === "7" ? t("days_7", "7 days") : d === "30" ? t("days_30", "30 days") : t("days_90", "90 days")}
            </button>
          ))}
        </div>
        <div className="flex h-12 rounded-lg border border-slate-200 dark:border-(--card-border-color) overflow-hidden bg-white dark:bg-(--page-body-bg)">
          {(["all", "form", "whatsapp"] as Source[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => changeSource(s)}
              className={cn("px-3 sm:px-4 text-xs font-bold transition-colors whitespace-nowrap inline-flex items-center gap-1.5", source === s ? "bg-primary text-white" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-(--table-hover)")}
            >
              {s === "all" ? t("all_sources", "All") : s === "form" ? <><ClipboardList size={13} /> {t("form_leads_short_label", "Form")}</> : <><MessageCircle size={13} /> WhatsApp</>}
            </button>
          ))}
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
          <span>{(error as any)?.data?.error || t("leads_failed", "Could not list the leads.")}</span>
        </div>
      ) : null}

      {/* Table */}
      <Card className="p-0 overflow-hidden border-slate-100 dark:bg-(--card-color) dark:border-(--card-border-color) shadow-sm">
        {/* Summary — every cell is counted from the rows behind this filter,
            so the strip always describes exactly what the table shows. */}
        <div className="flex items-center gap-3 px-5 pt-4 pb-3">
          <div className="p-2.5 rounded-lg bg-violet-50 dark:bg-violet-500/10 text-violet-600">
            <Users size={18} />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[11px] uppercase tracking-wide text-slate-400">{t("leads_received", "Leads received")}</span>
            <span className="text-lg font-bold text-slate-800 dark:text-slate-100">{isLoading ? "…" : count(totals?.leads)}</span>
          </div>
          <div className="ml-auto text-right min-w-0">
            <span className="block text-[11px] uppercase tracking-wide text-slate-400">{periodLabel[days]}</span>
            <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 truncate max-w-[280px]">
              {activeCampaign
                ? `${activeCampaign.name}${objectiveLabel(activeCampaign.objective) ? ` · ${objectiveLabel(activeCampaign.objective)}` : ""}`
                : t("all_campaigns_on_account", "All campaigns on this ad account")}
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 divide-x divide-y xl:divide-y-0 divide-slate-100 dark:divide-(--card-border-color) border-y border-slate-100 dark:border-(--card-border-color)">
          {[
            { label: t("instant_form", "Instant form"), value: count(totals?.form_leads), tone: "" },
            { label: "WhatsApp", value: count(totals?.chat_leads), tone: "" },
            { label: t("contacts_created", "Contacts created"), value: count(totals?.contacts), tone: "" },
            {
              label: t("needs_mapping", "Waiting for mapping"),
              value: count(totals?.pending),
              tone: Number(totals?.pending || 0) > 0 ? "text-amber-600 dark:text-amber-400" : "",
            },
            { label: t("failed", "Failed"), value: count(totals?.failed), tone: Number(totals?.failed || 0) > 0 ? "text-red-600 dark:text-red-400" : "" },
            { label: t("campaigns_with_leads", "Campaigns with leads"), value: count(totals?.campaigns), tone: "" },
            { label: t("last_lead", "Last lead"), value: totals?.last_lead_at ? formatDateTime(totals.last_lead_at) : "—", tone: "" },
          ].map((cell) => (
            <div key={cell.label} className="px-4 py-3 min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">{cell.label}</p>
              <p className={cn("text-sm font-bold text-slate-800 dark:text-slate-100 truncate mt-0.5", cell.tone)}>{isLoading ? "…" : cell.value}</p>
            </div>
          ))}
        </div>

        {!isLoading && Number(totals?.failed || 0) > 0 && (
          <p className="px-5 py-2.5 text-xs text-red-700 dark:text-red-400 bg-red-50/60 dark:bg-red-500/5 border-b border-red-100 dark:border-red-500/20">
            {t("leads_failed_hint", "Some leads could not be turned into contacts. Open the answers to see the reason, then check the form's field mapping.")}{" "}
            <button type="button" onClick={() => router.push(ROUTES.FacebookLead)} className="font-bold underline">
              {t("open_lead_forms", "Lead Generation Forms")}
            </button>
          </p>
        )}

        {result?.capped && (
          <p className="px-5 py-2.5 text-xs text-amber-700 dark:text-amber-400 bg-amber-50/60 dark:bg-amber-500/5 border-b border-amber-100 dark:border-amber-500/20">
            {t("leads_capped", "Only the most recent 5,000 leads of each kind are shown. Narrow the period to see older ones.")}
          </p>
        )}

        {!isLoading && total === 0 ? (
          <div className="px-5 py-14 text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-full bg-slate-100 dark:bg-(--page-body-bg) flex items-center justify-center text-slate-400">
              <Inbox size={22} />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                {campaignId
                  ? t("no_leads_campaign_period", "This campaign produced no leads in this period.")
                  : t("no_leads_title", "No leads in this period yet.")}
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {t(
                  "no_leads_explainer",
                  "A lead lands here two ways: someone submits an instant form on your ad, or someone starts a WhatsApp chat from a Click-to-WhatsApp ad. Widen the period, or check that a campaign is running."
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {days !== "all" && (
                <Button type="button" variant="outline" onClick={() => changeDays("all")} className="h-10 px-5 rounded-lg font-bold">
                  {t("show_all_time", "Show all time")}
                </Button>
              )}
              <Button type="button" variant="outline" onClick={() => router.push(ROUTES.MetaAdsOverview)} className="h-10 px-5 rounded-lg font-bold">
                {t("open_overview", "Open Overview")}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.push(ROUTES.FacebookLead)} className="h-10 px-5 rounded-lg font-bold">
                {t("open_lead_forms", "Lead Generation Forms")}
              </Button>
            </div>
          </div>
        ) : (
          <DataTable
            data={rows}
            columns={columns}
            isLoading={isLoading}
            isFetching={isFetching}
            totalCount={total}
            page={page}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={(newLimit: number) => {
              setLimit(newLimit);
              setPage(1);
            }}
            getRowId={(item: LeadRow) => `${item.source}:${item.id}`}
            emptyMessage={t("no_leads_period", "No leads in this period. Leads appear here as soon as an ad brings a form submission or a WhatsApp chat.")}
            className="border-none shadow-none rounded-none"
            actionPermission={["view.facebook_ads"]}
          />
        )}
      </Card>

      <Dialog open={!!openLead} onOpenChange={(open) => !open && setOpenLead(null)}>
        <DialogContent className="sm:max-w-lg!">
          <DialogHeader>
            <DialogTitle>{t("submitted_answers", "Submitted answers")}</DialogTitle>
          </DialogHeader>
          {openLead && (
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Badge className={`px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${(STATUS_META[openLead.status] || STATUS_META.pending).className}`}>
                  {(STATUS_META[openLead.status] || STATUS_META.pending).label}
                </Badge>
                {openLead.received_at && <span>{formatDateTime(openLead.received_at)}</span>}
                {openLead.form_name && <span>{openLead.form_name}</span>}
                {openLead.lead_gen_id && <span className="opacity-60">Lead ID {openLead.lead_gen_id}</span>}
              </div>
              {openLead.answers.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-8 text-center">
                  <Inbox size={26} className="text-slate-300 dark:text-slate-600" />
                  <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
                    {t("lead_no_answers", "Facebook sent this lead with no answers attached.")}
                  </p>
                </div>
              ) : (
                openLead.answers.map((field, index) => (
                  <div key={`${field.label}-${index}`} className="rounded-lg border border-slate-200 dark:border-(--card-border-color) px-3 py-2">
                    <div className="text-[11px] uppercase tracking-wide text-slate-500 dark:text-slate-400">{field.label}</div>
                    <div className="text-sm text-slate-800 dark:text-slate-100 break-words">{field.value || "—"}</div>
                  </div>
                ))
              )}
              {openLead.status === "failed" && openLead.error_message && (
                <div className="rounded-lg border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400">
                  {openLead.error_message}
                </div>
              )}
              {openLead.contact_id && (
                <Button type="button" variant="outline" className="w-full h-10 rounded-lg gap-2 font-semibold" onClick={() => openChat(openLead)}>
                  <MessageCircle size={15} /> {t("open_chat", "Open chat")}
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MetaAdsLeads;
