"use client";

import { TabsContent } from "@/src/elements/ui/tabs";
import { CompetitorAd, CompetitorReport } from "@/src/redux/api/competitorAnalysisApi";
import type { ApexOptions } from "apexcharts";
import { Palette } from "lucide-react";
import { useTheme } from "next-themes";
import dynamic from "next/dynamic";
import EvidenceStrip from "./EvidenceStrip";

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

const CreativePatternTab = ({ report, ads, active }: { report: CompetitorReport; ads: CompetitorAd[]; active: boolean }) => {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const textColor = isDark ? "#cbd5e1" : "#475569";

  const stats = report.stats;
  const patterns = report.competitive_intelligence?.top_creative_patterns || [];

  const donutOptions: ApexOptions = {
    chart: { type: "donut", background: "transparent", fontFamily: "Inter, sans-serif" },
    labels: ["Video", "Image", "Carousel"],
    colors: ["#3b82f6", "#10b981", "#f59e0b"],
    legend: { position: "bottom", labels: { colors: textColor } },
    dataLabels: { enabled: true },
    stroke: { width: 0 },
  };
  const donutSeries = [stats?.video_ads || 0, stats?.image_ads || 0, stats?.carousel_ads || 0];

  return (
    <TabsContent active={active} className="space-y-4 focus:outline-none mt-0">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 bg-white dark:bg-(--card-color) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) p-5">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Format Mix</h3>
          {stats?.total_ads ? (
            <ReactApexChart options={donutOptions} series={donutSeries} type="donut" height={260} />
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">No data yet.</p>
          )}
        </div>

        <div className="lg:col-span-8 bg-white dark:bg-(--card-color) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) p-5 sm:p-6">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-5">
            <Palette size={16} className="text-primary" />
            Common Creative Patterns
          </h3>
          {patterns.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No creative pattern analysis available yet.</p>
          ) : (
            <div className="space-y-4">
              {patterns.map((pattern, i) => (
                <div key={pattern.pattern} className="border border-slate-200/60 dark:border-(--card-border-color) rounded-lg p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <p className="text-sm font-bold text-slate-800 dark:text-white">
                      {i === 0 && <span className="text-primary">★ </span>}
                      {pattern.pattern}
                    </p>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Used in {pattern.count} of {ads.length} analyzed ads
                    </span>
                  </div>
                  <EvidenceStrip adIds={pattern.ad_ids} ads={ads} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </TabsContent>
  );
};

export default CreativePatternTab;
