"use client";

import ActionPlanTab from "@/src/components/competitor_analysis/detail/ActionPlanTab";
import AdLibraryTab from "@/src/components/competitor_analysis/detail/AdLibraryTab";
import AudienceAnalysisTab from "@/src/components/competitor_analysis/detail/AudienceAnalysisTab";
import CampaignTimelineTab from "@/src/components/competitor_analysis/detail/CampaignTimelineTab";
import CompetitiveIntelligenceTab from "@/src/components/competitor_analysis/detail/CompetitiveIntelligenceTab";
import CreativePatternTab from "@/src/components/competitor_analysis/detail/CreativePatternTab";
import CtaAnalysisTab from "@/src/components/competitor_analysis/detail/CtaAnalysisTab";
import HookAnalysisTab from "@/src/components/competitor_analysis/detail/HookAnalysisTab";
import LandingPageTab from "@/src/components/competitor_analysis/detail/LandingPageTab";
import OfferAnalysisTab from "@/src/components/competitor_analysis/detail/OfferAnalysisTab";
import OpportunitiesTab from "@/src/components/competitor_analysis/detail/OpportunitiesTab";
import OverviewTab from "@/src/components/competitor_analysis/detail/OverviewTab";
import RecommendedAdIdeasTab from "@/src/components/competitor_analysis/detail/RecommendedAdIdeasTab";
import { Button } from "@/src/elements/ui/button";
import { Tabs } from "@/src/elements/ui/tabs";
import {
  CompetitorReportStatus,
  useGetCompetitorAdsQuery,
  useGetCompetitorReportQuery,
  useReanalyzeCompetitorReportMutation,
} from "@/src/redux/api/competitorAnalysisApi";
import CommonHeader from "@/src/shared/CommonHeader";
import { exportToCSV } from "@/src/utils/exportUtils";
import {
  AlertCircle,
  BarChart3,
  Crown,
  Download,
  FileDown,
  History,
  LayoutGrid,
  Lightbulb,
  Link2,
  ListChecks,
  Loader2,
  MousePointerClick,
  Palette,
  Share2,
  Sparkles,
  Tag,
  Target,
  Users,
} from "lucide-react";
import { getSession } from "next-auth/react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

const IN_PROGRESS_STATUSES: CompetitorReportStatus[] = ["pending", "scraping", "analyzing"];

const TAB_ROWS = [
  [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "ad_library", label: "Ad Library", icon: LayoutGrid },
    { id: "hooks", label: "Hooks", icon: Lightbulb },
    { id: "offers", label: "Offers", icon: Tag },
    { id: "cta", label: "CTA", icon: MousePointerClick },
    { id: "audience", label: "Audience", icon: Users },
    { id: "creative_patterns", label: "Creative Patterns", icon: Palette },
  ],
  [
    { id: "campaign", label: "Campaign Timeline", icon: History },
    { id: "landing_pages", label: "Landing Pages", icon: Link2 },
    { id: "competitive_intelligence", label: "Competitive Intel", icon: Crown },
    { id: "opportunities", label: "Opportunities", icon: Target },
    { id: "recommendations", label: "Ad Ideas", icon: Sparkles },
    { id: "action_plan", label: "Action Plan", icon: ListChecks },
  ],
];

const CompetitorDetailPage = () => {
  const params = useParams();
  const id = params.id as string;
  const [activeTab, setActiveTab] = useState("overview");

  const { data: reportResult, isLoading: reportLoading } = useGetCompetitorReportQuery(id, {
    pollingInterval: 4000,
  });
  const { data: adsResult, isLoading: adsLoading } = useGetCompetitorAdsQuery(id, {
    pollingInterval: 4000,
  });
  const [reanalyze, { isLoading: isReanalyzing }] = useReanalyzeCompetitorReportMutation();

  const report = reportResult?.data;
  const ads = adsResult?.data?.ads || [];
  const inProgress = report ? IN_PROGRESS_STATUSES.includes(report.status) : false;

  const handleReanalyze = async () => {
    try {
      await reanalyze(id).unwrap();
      toast.success("Refreshing analysis — this can take a minute or two.");
    } catch (err: unknown) {
      const message = (err as { data?: { message?: string } })?.data?.message || "Could not start re-analysis.";
      toast.error(message);
    }
  };

  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const handleExportPdf = async () => {
    setIsExportingPdf(true);
    try {
      const session = await getSession();
      const base = process.env.NEXT_PUBLIC_API_BASE_URL || "/api";
      const res = await fetch(`${base}/competitor-analysis/${id}/pdf`, {
        headers: session?.accessToken ? { Authorization: `Bearer ${session.accessToken}` } : {},
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.message || "Could not generate the PDF.");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${(report?.competitor_name || "competitor").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-ads-intelligence-report.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success("PDF downloaded.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not export PDF.");
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleExportCsv = () => {
    if (ads.length === 0) {
      toast.error("No ads to export yet.");
      return;
    }
    const headers = ["Headline", "Format", "Status", "CTA", "Start Date", "Landing Page", "Ad Library URL"];
    const rows = ads.map((ad) => [
      ad.headline || ad.primary_text || "",
      ad.format,
      ad.status,
      ad.cta_text || "",
      ad.start_date ? new Date(ad.start_date).toLocaleDateString() : "",
      ad.landing_page_url || "",
      ad.ad_library_url || "",
    ]);
    exportToCSV(headers, rows, `${report?.competitor_name || "competitor"}-ads`);
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard.");
    } catch {
      toast.error("Could not copy link.");
    }
  };

  const exportActions = report?.status === "completed" && (
    <div className="flex items-center gap-2 flex-wrap">
      <Button variant="outline" onClick={handleExportPdf} disabled={isExportingPdf} className="h-11 px-4 gap-2 text-sm font-semibold">
        {isExportingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
        Export PDF
      </Button>
      <Button variant="outline" onClick={handleExportCsv} className="h-11 px-4 gap-2 text-sm font-semibold">
        <Download className="w-4 h-4" />
        Export CSV
      </Button>
      <Button variant="outline" onClick={handleShare} className="h-11 px-4 gap-2 text-sm font-semibold">
        <Share2 className="w-4 h-4" />
        Share
      </Button>
    </div>
  );

  const headerTabs = (
    <div className="flex flex-col gap-1.5 bg-slate-100/85 dark:bg-(--page-body-bg) p-1.5 rounded-lg border border-slate-200/50 dark:border-(--card-border-color) shadow-xs max-w-full">
      {TAB_ROWS.map((row, rowIndex) => (
        <div key={rowIndex} className="flex items-center gap-1.5 w-full overflow-x-auto no-scrollbar">
          {row.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <Button
                variant="unstyled"
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg font-bold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? "px-4 py-2.5 text-sm bg-primary text-white shadow-md shadow-primary/30 ring-1 ring-primary/40 scale-[1.05] z-10"
                    : "px-3 py-2 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/50"
                }`}
              >
                <Icon size={isActive ? 16 : 14} />
                {tab.label}
              </Button>
            );
          })}
        </div>
      ))}
    </div>
  );

  const lastScanned = report?.stats?.last_scanned_at
    ? new Date(report.stats.last_scanned_at).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })
    : null;

  return (
    <div className="p-4 sm:p-8 space-y-6 pt-0! bg-(--page-body-bg) dark:bg-(--dark-body) min-h-[calc(100vh-4rem)]">
      <CommonHeader
        backBtn
        title={report?.competitor_name || "Competitor Ads Intelligence"}
        description={
          report
            ? `${report.facebook_page_url} · ${report.stats?.total_ads ?? 0} ads analyzed${lastScanned ? ` · Last scanned ${lastScanned}` : ""}`
            : "Loading competitor report..."
        }
        rightContent={headerTabs}
        onRefresh={!inProgress ? handleReanalyze : undefined}
        isLoading={isReanalyzing || inProgress}
        extraActions={exportActions}
      />

      {reportLoading ? (
        <div className="bg-white dark:bg-(--card-color) rounded-2xl border border-slate-200/60 dark:border-(--card-border-color) shadow-xs p-6 sm:p-8 h-64 flex flex-col items-center justify-center space-y-4">
          <Loader2 className="w-10 h-10 text-primary opacity-50 animate-spin" />
          <p className="text-sm font-bold text-slate-400 animate-pulse">Loading report...</p>
        </div>
      ) : !report ? (
        <div className="bg-white dark:bg-(--card-color) rounded-2xl border border-slate-200/60 dark:border-(--card-border-color) shadow-xs p-6 sm:p-8 h-64 flex flex-col items-center justify-center text-slate-400 space-y-3">
          <div className="p-4 bg-red-50 dark:bg-red-900/10 rounded-full">
            <AlertCircle size={32} className="text-red-400" />
          </div>
          <p className="font-bold text-slate-600 dark:text-slate-300">Report not found</p>
        </div>
      ) : inProgress ? (
        <div className="bg-white dark:bg-(--card-color) rounded-2xl border border-slate-200/60 dark:border-(--card-border-color) shadow-xs p-6 sm:p-8 h-64 flex flex-col items-center justify-center space-y-4">
          <Loader2 className="w-10 h-10 text-primary opacity-50 animate-spin" />
          <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
            {report.status === "scraping" ? "Scanning the Facebook Ads Library..." : "Analyzing ads..."}
          </p>
          <p className="text-xs font-medium text-slate-400">This usually takes a minute or two.</p>
        </div>
      ) : report.status === "failed" ? (
        <div className="bg-white dark:bg-(--card-color) rounded-2xl border border-slate-200/60 dark:border-(--card-border-color) shadow-xs p-6 sm:p-8 h-64 flex flex-col items-center justify-center text-slate-400 space-y-3">
          <div className="p-4 bg-red-50 dark:bg-red-900/10 rounded-full">
            <AlertCircle size={32} className="text-red-400" />
          </div>
          <p className="font-bold text-slate-600 dark:text-slate-300">Analysis failed</p>
          <p className="text-xs font-medium text-slate-400 max-w-md text-center">{report.error_message || "Something went wrong."}</p>
        </div>
      ) : (
        <Tabs className="mt-0">
          <OverviewTab report={report} active={activeTab === "overview"} />
          <AdLibraryTab ads={ads} adsLoading={adsLoading} active={activeTab === "ad_library"} />
          <HookAnalysisTab report={report} ads={ads} active={activeTab === "hooks"} />
          <OfferAnalysisTab report={report} ads={ads} active={activeTab === "offers"} />
          <CtaAnalysisTab report={report} active={activeTab === "cta"} />
          <AudienceAnalysisTab report={report} active={activeTab === "audience"} />
          <CreativePatternTab report={report} ads={ads} active={activeTab === "creative_patterns"} />
          <CampaignTimelineTab report={report} active={activeTab === "campaign"} />
          <LandingPageTab report={report} ads={ads} active={activeTab === "landing_pages"} />
          <CompetitiveIntelligenceTab report={report} active={activeTab === "competitive_intelligence"} />
          <OpportunitiesTab report={report} active={activeTab === "opportunities"} />
          <RecommendedAdIdeasTab report={report} active={activeTab === "recommendations"} />
          <ActionPlanTab report={report} active={activeTab === "action_plan"} />
        </Tabs>
      )}
    </div>
  );
};

export default CompetitorDetailPage;
