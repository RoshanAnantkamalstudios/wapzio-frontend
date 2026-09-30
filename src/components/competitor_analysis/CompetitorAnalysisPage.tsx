"use client";

import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { ROUTES } from "@/src/constants";
import {
  CompetitorReport,
  useCreateCompetitorReportMutation,
  useDeleteCompetitorReportMutation,
  useGetCompetitorReportsQuery,
} from "@/src/redux/api/competitorAnalysisApi";
import CommonHeader from "@/src/shared/CommonHeader";
import { Loader2, Radar, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

const STATUS_STYLES: Record<CompetitorReport["status"], { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "Queued", variant: "outline" },
  scraping: { label: "Scraping", variant: "secondary" },
  analyzing: { label: "Analyzing", variant: "secondary" },
  completed: { label: "Ready", variant: "default" },
  failed: { label: "Failed", variant: "destructive" },
};

const IN_PROGRESS_STATUSES: CompetitorReport["status"][] = ["pending", "scraping", "analyzing"];

const CompetitorAnalysisPage = () => {
  const { t } = useTranslation();
  const router = useRouter();

  const [competitorName, setCompetitorName] = useState("");
  const [facebookPageUrl, setFacebookPageUrl] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");

  const { data, isLoading } = useGetCompetitorReportsQuery(undefined, {
    // Keeps the list moving while any report is still scraping/analyzing,
    // without polling forever once everything has settled.
    pollingInterval: 4000,
  });
  const [createReport, { isLoading: isCreating }] = useCreateCompetitorReportMutation();
  const [deleteReport] = useDeleteCompetitorReportMutation();

  const reports = data?.data?.reports || [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!competitorName || !facebookPageUrl) {
      toast.error(t("competitor_analysis_fill_required", "Enter a competitor name and their Facebook Page URL."));
      return;
    }

    try {
      const result = await createReport({
        competitor_name: competitorName,
        facebook_page_url: facebookPageUrl,
        website_url: websiteUrl || undefined,
      }).unwrap();
      toast.success(t("competitor_analysis_started", "Analysis started — this usually takes a minute or two."));
      setCompetitorName("");
      setFacebookPageUrl("");
      setWebsiteUrl("");
      if (result?.data?._id) {
        router.push(`${ROUTES.CompetitorAnalysis}/${result.data._id}`);
      }
    } catch (err: unknown) {
      const message =
        (err as { data?: { message?: string } })?.data?.message ||
        t("competitor_analysis_error", "Could not start the analysis.");
      toast.error(message);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteReport(id).unwrap();
      toast.success(t("competitor_analysis_deleted", "Report deleted."));
    } catch {
      toast.error(t("competitor_analysis_delete_error", "Could not delete the report."));
    }
  };

  return (
    <div className="sm:p-8 pt-0! p-4 space-y-8 bg-(--page-body-bg) dark:bg-(--dark-body)">
      <CommonHeader
        title={t("competitor_analysis_title", "Competitor Ads Intelligence")}
        description={t(
          "competitor_analysis_description",
          "Scan a competitor's Facebook Ads Library and get an evidence-based dashboard: real ad creatives, hooks, offers, CTAs and AI analysis."
        )}
      />

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-200 dark:border-(--card-border-color) p-6 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="space-y-1.5 flex flex-col">
            <Label>{t("competitor_analysis_name", "Competitor name")}</Label>
            <Input
              value={competitorName}
              onChange={(e) => setCompetitorName(e.target.value)}
              placeholder="e.g. AiSensy"
              className="h-11 bg-(--input-color) dark:bg-page-body border-(--input-border-color) p-3"
            />
          </div>

          <div className="space-y-1.5 flex flex-col">
            <Label>{t("competitor_analysis_fb_url", "Facebook Page URL")}</Label>
            <Input
              value={facebookPageUrl}
              onChange={(e) => setFacebookPageUrl(e.target.value)}
              placeholder="https://www.facebook.com/CompetitorPage"
              className="h-11 bg-(--input-color) dark:bg-page-body border-(--input-border-color) p-3"
            />
          </div>

          <div className="space-y-1.5 flex flex-col">
            <Label>{t("competitor_analysis_web_url_optional", "Website (optional)")}</Label>
            <Input
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://competitor.com"
              className="h-11 bg-(--input-color) dark:bg-page-body border-(--input-border-color) p-3"
            />
          </div>
        </div>

        <Button type="submit" disabled={isCreating} className="flex items-center gap-2">
          {isCreating ? <Loader2 size={16} className="animate-spin" /> : <Radar size={16} />}
          {t("competitor_analysis_run", "Analyze competitor")}
        </Button>
      </form>

      <div className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-200 dark:border-(--card-border-color)">
        <div className="p-6 pb-2">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {t("competitor_analysis_reports", "Reports")}
          </h3>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
          </div>
        ) : reports.length === 0 ? (
          <p className="px-6 pb-6 text-sm text-slate-500 dark:text-slate-400">
            {t("competitor_analysis_empty", "No reports yet — run your first analysis above.")}
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-(--card-border-color)">
            {reports.map((report) => {
              const status = STATUS_STYLES[report.status];
              return (
                <div
                  key={report._id}
                  className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-slate-50 dark:hover:bg-(--table-hover) transition-colors cursor-pointer"
                  onClick={() => router.push(`${ROUTES.CompetitorAnalysis}/${report._id}`)}
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-white truncate">{report.competitor_name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {report.facebook_page_url}
                      {report.status === "completed" && report.stats?.total_ads ? ` · ${report.stats.total_ads} ads` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <Badge variant={status.variant}>
                      {IN_PROGRESS_STATUSES.includes(report.status) && (
                        <Loader2 size={12} className="animate-spin mr-1" />
                      )}
                      {status.label}
                    </Badge>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(report._id);
                      }}
                      className="text-slate-400 hover:text-red-500 transition-colors"
                      aria-label={t("delete", "Delete")}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CompetitorAnalysisPage;
