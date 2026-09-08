"use client";

import { TabsContent } from "@/src/elements/ui/tabs";
import { CompetitorReport } from "@/src/redux/api/competitorAnalysisApi";
import type { ApexOptions } from "apexcharts";
import { MousePointerClick } from "lucide-react";
import { useTheme } from "next-themes";
import dynamic from "next/dynamic";

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

const StatCard = ({ label, value }: { label: string; value?: string }) => (
  <div className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) p-4">
    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">{label}</p>
    <p className="text-lg font-bold text-slate-800 dark:text-white mt-1">{value || "-"}</p>
  </div>
);

const CtaAnalysisTab = ({ report, active }: { report: CompetitorReport; active: boolean }) => {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const textColor = isDark ? "#cbd5e1" : "#475569";

  const ctas = report.competitive_intelligence?.cta_frequency || [];
  const mostCommon = ctas[0];
  const mostAggressive = [...ctas].sort((a, b) => b.count - a.count).find((c) => c.friction === "high");
  const lowestFriction = [...ctas].sort((a, b) => b.count - a.count).find((c) => c.friction === "low");

  const options: ApexOptions = {
    chart: { type: "bar", toolbar: { show: false }, background: "transparent", fontFamily: "Inter, sans-serif" },
    plotOptions: { bar: { borderRadius: 6, horizontal: true, distributed: true } },
    colors: ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6", "#6366f1"],
    dataLabels: { enabled: true, style: { colors: [textColor] } },
    legend: { show: false },
    xaxis: {
      categories: ctas.map((c) => c.cta_text),
      labels: { style: { colors: textColor } },
    },
    yaxis: { labels: { style: { colors: textColor } } },
    grid: { borderColor: "rgba(148,163,184,0.1)" },
    tooltip: { theme: isDark ? "dark" : "light" },
  };

  const series = [{ name: "Ads", data: ctas.map((c) => c.count) }];

  return (
    <TabsContent active={active} className="space-y-4 focus:outline-none mt-0">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard label="Most Common CTA" value={mostCommon?.cta_text} />
        <StatCard label="Most Aggressive CTA" value={mostAggressive?.cta_text} />
        <StatCard label="Lowest-Friction CTA" value={lowestFriction?.cta_text} />
      </div>

      <div className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) p-5 sm:p-6">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2 mb-5">
          <MousePointerClick size={16} className="text-primary" />
          CTA Frequency
        </h3>
        {ctas.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">No CTA data available yet.</p>
        ) : (
          <ReactApexChart options={options} series={series} type="bar" height={Math.max(220, ctas.length * 45)} />
        )}
      </div>
    </TabsContent>
  );
};

export default CtaAnalysisTab;
