import { TabsContent } from "@/src/elements/ui/tabs";
import { CompetitorReport } from "@/src/redux/api/competitorAnalysisApi";
import {
  AlertTriangle,
  Clock,
  Image as ImageIcon,
  Layers,
  Play,
  Radar,
  Sparkles,
  Timer,
} from "lucide-react";

const KpiCard = ({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
}) => (
  <div className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) p-4 flex items-center gap-3">
    <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
      <Icon size={18} />
    </div>
    <div className="min-w-0">
      <p className="text-lg font-bold text-slate-900 dark:text-white leading-tight">{value}</p>
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">{label}</p>
    </div>
  </div>
);

const SummaryChip = ({ label, value }: { label: string; value?: string }) => {
  if (!value) return null;
  return (
    <div className="bg-slate-50 dark:bg-(--page-body-bg) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) px-3.5 py-2.5">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">{label}</p>
      <p className="text-sm font-semibold text-slate-800 dark:text-white mt-0.5">{value}</p>
    </div>
  );
};

const OverviewTab = ({ report, active }: { report: CompetitorReport; active: boolean }) => {
  const stats = report.stats;
  const summary = report.executive_summary;
  const lastScanned = stats?.last_scanned_at ? new Date(stats.last_scanned_at).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" }) : "-";

  return (
    <TabsContent active={active} className="space-y-6 focus:outline-none mt-0">
      {report.error_message && (
        <div className="flex items-start gap-3 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-lg p-4">
          <AlertTriangle size={18} className="text-amber-500 shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800 dark:text-amber-300">{report.error_message}</p>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <KpiCard icon={Radar} label="Total Ads Found" value={stats?.total_ads ?? 0} />
        <KpiCard icon={Sparkles} label="Active Ads" value={stats?.active_ads ?? 0} />
        <KpiCard icon={Clock} label="Inactive Ads" value={stats?.inactive_ads ?? 0} />
        <KpiCard icon={Play} label="Video Ads" value={stats?.video_ads ?? 0} />
        <KpiCard icon={ImageIcon} label="Image Ads" value={stats?.image_ads ?? 0} />
        <KpiCard icon={Layers} label="Carousel Ads" value={stats?.carousel_ads ?? 0} />
        <KpiCard icon={Sparkles} label="New Ads (7d)" value={stats?.new_ads ?? 0} />
        <KpiCard icon={Timer} label="Long-running (30d+)" value={stats?.long_running_ads ?? 0} />
        <KpiCard icon={Clock} label="Last Scanned" value={lastScanned} />
      </div>

      {summary && (summary.what_theyre_doing || summary.why_it_works) && (
        <div className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) p-5 sm:p-6 space-y-5">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Sparkles size={16} className="text-primary" />
            Executive Summary
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {summary.what_theyre_doing && (
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">What They&apos;re Doing</p>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{summary.what_theyre_doing}</p>
              </div>
            )}
            {summary.why_it_works && (
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">Why It Works</p>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{summary.why_it_works}</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <SummaryChip label="Top Strategy" value={summary.top_strategy} />
            <SummaryChip label="Top Offer" value={summary.top_offer} />
            <SummaryChip label="Top Hook" value={summary.top_hook} />
            <SummaryChip label="Top CTA" value={summary.top_cta} />
            <SummaryChip label="Top Format" value={summary.top_creative_format} />
          </div>
        </div>
      )}
    </TabsContent>
  );
};

export default OverviewTab;
