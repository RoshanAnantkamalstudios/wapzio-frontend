"use client";

import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/elements/ui/dialog";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/elements/ui/select";
import {
  CompetitorReport,
  useCreateCompetitorReportMutation,
  useDeleteCompetitorReportMutation,
  useGetCompetitorReportsQuery,
} from "@/src/redux/api/competitorAnalysisApi";
import CommonHeader from "@/src/shared/CommonHeader";
import { Loader2, Radar, Trash2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

const STATUS_STYLES: Record<CompetitorReport["status"], { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "Queued", variant: "outline" },
  scraping: { label: "Scraping", variant: "secondary" },
  summarizing: { label: "Summarizing", variant: "secondary" },
  completed: { label: "Ready", variant: "default" },
  failed: { label: "Failed", variant: "destructive" },
};

const IN_PROGRESS_STATUSES: CompetitorReport["status"][] = ["pending", "scraping", "summarizing"];

const CompetitorAnalysisPage = () => {
  const { t } = useTranslation();

  const [competitorName, setCompetitorName] = useState("");
  const [sourceType, setSourceType] = useState<"facebook_ads" | "website">("facebook_ads");
  const [sourceUrl, setSourceUrl] = useState("");
  const [activeReport, setActiveReport] = useState<CompetitorReport | null>(null);

  const { data, isLoading } = useGetCompetitorReportsQuery(undefined, {
    // Keeps the list moving while any report is still scraping/summarizing,
    // without polling forever once everything has settled.
    pollingInterval: 4000,
  });
  const [createReport, { isLoading: isCreating }] = useCreateCompetitorReportMutation();
  const [deleteReport] = useDeleteCompetitorReportMutation();

  const reports = data?.data?.reports || [];
  const hasInProgress = reports.some((r) => IN_PROGRESS_STATUSES.includes(r.status));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!competitorName || !sourceUrl) {
      toast.error(t("competitor_analysis_fill_required", "Enter a competitor name and URL."));
      return;
    }

    try {
      await createReport({
        competitor_name: competitorName,
        source_type: sourceType,
        source_url: sourceUrl,
      }).unwrap();
      toast.success(t("competitor_analysis_started", "Analysis started — this usually takes a minute or two."));
      setCompetitorName("");
      setSourceUrl("");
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
        title={t("competitor_analysis_title", "Competitor Analysis")}
        description={t(
          "competitor_analysis_description",
          "See what a competitor is running on Facebook Ads or their website, and get a plain-language summary with suggestions."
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
            <Label>{t("competitor_analysis_source", "Source")}</Label>
            <Select value={sourceType} onValueChange={(v) => setSourceType(v as "facebook_ads" | "website")}>
              <SelectTrigger className="h-11 w-full bg-(--input-color) dark:bg-page-body border-(--input-border-color)">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="facebook_ads">{t("competitor_analysis_source_fb", "Facebook Ads Library")}</SelectItem>
                <SelectItem value="website">{t("competitor_analysis_source_web", "Website")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5 flex flex-col">
            <Label>
              {sourceType === "facebook_ads"
                ? t("competitor_analysis_fb_url", "Facebook Page URL")
                : t("competitor_analysis_web_url", "Website URL")}
            </Label>
            <Input
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder={
                sourceType === "facebook_ads"
                  ? "https://www.facebook.com/CompetitorPage"
                  : "https://competitor.com/pricing"
              }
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
                  onClick={() => (report.status === "completed" || report.status === "failed") && setActiveReport(report)}
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-white truncate">{report.competitor_name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {report.source_type === "facebook_ads" ? "Facebook Ads" : "Website"} · {report.source_url}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <Badge variant={status.variant}>
                      {(report.status === "scraping" || report.status === "summarizing" || report.status === "pending") && (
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

      <Dialog open={!!activeReport} onOpenChange={(open) => !open && setActiveReport(null)}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{activeReport?.competitor_name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {activeReport?.status === "failed" ? (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-red-400 mb-1">
                  {t("competitor_analysis_error_label", "This run failed")}
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeReport?.error_message || t("competitor_analysis_no_error", "No error details were recorded.")}
                </p>
              </div>
            ) : (
              <>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">
                    {t("competitor_analysis_summary", "What they're doing")}
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activeReport?.summary || t("competitor_analysis_no_summary", "No summary available.")}
                  </p>
                </div>
                {activeReport?.suggestions && activeReport.suggestions.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">
                      {t("competitor_analysis_suggestions", "What you should do")}
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm text-slate-700 dark:text-slate-300">
                      {activeReport.suggestions.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CompetitorAnalysisPage;
