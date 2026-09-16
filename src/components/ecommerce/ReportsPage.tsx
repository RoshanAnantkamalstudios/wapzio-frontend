/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/elements/ui/select";
import { useGetEcommerceStoresQuery } from "@/src/redux/api/ecommerceStoreApi";
import { reportQueryString, useGetEcommerceReportQuery } from "@/src/redux/api/ecommerceReportApi";
import CommonHeader from "@/src/shared/CommonHeader";
import type { ReportQuery } from "@/src/types/ecommerce";
import type { ApexOptions } from "apexcharts";
import { AlertTriangle, Download, Loader2, Table2 } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";

const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

/**
 * Chart colours, per mode, each set run through the dataviz validator against
 * the surface it actually renders on (white cards in light, --card-color in
 * dark). Change a value here only after re-running it.
 *
 * funnel  — an ORDINAL ramp, one hue: the stages are ordered, so darker (light
 *           mode) or brighter (dark mode) means further down the funnel, and
 *           "Recovered" is the loudest. Validated with --ordinal.
 * accent / muted — the trend's EMPHASIS pair: the recovered line is the story,
 *           captured is context in grey. The grey fails the chroma floor by
 *           design; that is what makes it read as context.
 */
const PALETTE = {
  light: {
    funnel: ["#10b981", "#0c9a6d", "#097d59", "#066046", "#044533", "#022c22"],
    accent: "#16a34a",
    // slate-500, not 400: 400 is 2.56:1 on white, too faint for a 2px line.
    context: "#64748b",
    surface: "#ffffff",
    ink: "#334155",
    muted: "#64748b",
    grid: "#e2e8f0",
  },
  dark: {
    funnel: ["#065f46", "#047857", "#059669", "#10b981", "#34d399", "#6ee7b7"],
    accent: "#16a34a",
    context: "#64748b",
    surface: "#041a1c",
    ink: "#e2e8f0",
    muted: "#94a3b8",
    grid: "rgba(255,255,255,0.08)",
  },
} as const;

const RANGE_PRESETS = [
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
];

/** The app stamps `.dark` on <html>; follow it live so a theme toggle repaints the charts. */
const useIsDark = () => {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const read = () => setDark(root.classList.contains("dark"));
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return dark;
};

const compact = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });
const whole = new Intl.NumberFormat(undefined);
const percent = new Intl.NumberFormat(undefined, { style: "percent", maximumFractionDigits: 1 });

/** Money in the report's currency; a bare number when there is no single one to name. */
const money = (value: number, currency: string, options: Intl.NumberFormatOptions = {}) => {
  if (!currency || currency === "MIXED") return whole.format(Math.round(value));
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0, ...options }).format(value);
  } catch {
    return `${currency} ${whole.format(Math.round(value))}`;
  }
};

const shortDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short" });

const Tile = ({ label, value, hint }: { label: string; value: string; hint?: string }) => (
  <div className="rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) px-4 py-3.5">
    <span className="block text-xs text-slate-500 dark:text-gray-400">{label}</span>
    {/* Proportional figures on a standalone value — tabular-nums is for columns. */}
    <span className="mt-1 block text-2xl font-semibold text-slate-900 dark:text-white">{value}</span>
    {hint && <span className="mt-0.5 block text-[11px] text-slate-400">{hint}</span>}
  </div>
);

const Card = ({
  title,
  subtitle,
  children,
  action,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) => (
  <section className="rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5">
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500 dark:text-gray-400">{subtitle}</p>}
      </div>
      {action}
    </div>
    {children}
  </section>
);

const TableToggle = ({ on, onToggle }: { on: boolean; onToggle: () => void }) => (
  <Button variant="ghost" size="sm" className="h-7 gap-1.5 px-2 text-xs" onClick={onToggle} aria-pressed={on}>
    <Table2 size={13} /> {on ? "Chart" : "Table"}
  </Button>
);

const ReportsPage = () => {
  const dark = useIsDark();
  const palette = dark ? PALETTE.dark : PALETTE.light;

  const [days, setDays] = useState("30");
  const [storeId, setStoreId] = useState("all");
  const [funnelAsTable, setFunnelAsTable] = useState(false);
  const [trendAsTable, setTrendAsTable] = useState(false);

  const tz = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, []);

  const query: ReportQuery = {
    days: Number(days),
    store_id: storeId === "all" ? undefined : storeId,
    tz,
  };

  const { data: storesData } = useGetEcommerceStoresQuery();
  const stores = storesData?.data?.stores || [];

  const { data, isLoading, isFetching } = useGetEcommerceReportQuery(query);
  const report = data?.data;

  const currency = report?.currency || "";
  const kpis = report?.kpis;

  const funnel = report?.funnel || [];
  const captured = funnel[0]?.value || 0;

  const funnelOptions: ApexOptions = {
    chart: { type: "bar", toolbar: { show: false }, background: "transparent", fontFamily: "inherit", animations: { enabled: false } },
    plotOptions: {
      bar: {
        horizontal: true,
        distributed: true,
        // ≤24px thick with six stages in this height; the rest of the band is air.
        barHeight: "44%",
        borderRadius: 4,
        borderRadiusApplication: "end",
        dataLabels: { position: "top" },
      },
    },
    colors: [...palette.funnel],
    dataLabels: {
      enabled: true,
      textAnchor: "start",
      offsetX: 10,
      // Values sit past the bar end in ink, never in the bar's own colour.
      style: { colors: [palette.ink], fontSize: "12px", fontWeight: 600 },
      formatter: (value: number, options: any) =>
        options.dataPointIndex === 0 || !captured
          ? whole.format(value)
          : `${whole.format(value)} · ${percent.format(value / captured)}`,
    },
    legend: { show: false },
    // Left padding plus a minimum label width below: ApexCharts measures the
    // y-axis before the page font settles and under-sizes it, which clipped the
    // first letter off "Recovered by WhatsApp".
    grid: { show: false, padding: { right: 36, left: 16 } },
    xaxis: {
      categories: funnel.map((stage) => stage.label),
      labels: { show: false },
      axisBorder: { show: false },
      axisTicks: { show: false },
      // Headroom so the longest bar's label is never pushed off the plot.
      max: Math.max(captured * 1.3, 1),
    },
    yaxis: { labels: { style: { colors: palette.muted, fontSize: "12px", fontWeight: 500 }, minWidth: 150, maxWidth: 220 } },
    states: { hover: { filter: { type: "lighten" } } as any },
    tooltip: { theme: dark ? "dark" : "light", y: { formatter: (value: number) => whole.format(value), title: { formatter: () => "" } } },
  };

  const trend = report?.trend || [];

  // Captured is drawn first so the recovered line — the story — sits on top.
  const trendSeries = [
    { name: "Captured", data: trend.map((point) => point.captured) },
    { name: "Recovered by WhatsApp", data: trend.map((point) => point.recovered) },
  ];

  const trendOptions: ApexOptions = {
    chart: { type: "line", toolbar: { show: false }, zoom: { enabled: false }, background: "transparent", fontFamily: "inherit", animations: { enabled: false } },
    colors: [palette.context, palette.accent],
    stroke: { width: 2, curve: "straight", lineCap: "round" },
    markers: { size: 0, strokeColors: palette.surface, strokeWidth: 2, hover: { size: 4 } },
    dataLabels: {
      // Only the endpoint of the story line is labelled; the legend and the
      // shared tooltip carry every other value. A number on every point is noise.
      enabled: true,
      enabledOnSeries: [1],
      offsetY: -6,
      background: { enabled: false },
      style: { colors: [palette.ink], fontSize: "11px", fontWeight: 600 },
      formatter: (value: number, options: any) =>
        options.dataPointIndex === trend.length - 1 ? whole.format(value) : "",
    },
    grid: { borderColor: palette.grid, strokeDashArray: 0, xaxis: { lines: { show: false } }, padding: { right: 16 } },
    xaxis: {
      categories: trend.map((point) => shortDate(point.date)),
      tickAmount: Math.min(trend.length, 7),
      labels: { rotate: 0, hideOverlappingLabels: true, style: { colors: palette.muted, fontSize: "11px" } },
      axisBorder: { show: true, color: palette.grid },
      axisTicks: { show: false },
      crosshairs: { show: true, stroke: { color: palette.muted, width: 1, dashArray: 0 } },
      tooltip: { enabled: false },
    },
    yaxis: {
      min: 0,
      forceNiceScale: true,
      labels: { style: { colors: palette.muted, fontSize: "11px" }, formatter: (value: number) => whole.format(Math.round(value)) },
    },
    legend: {
      show: true,
      position: "top",
      horizontalAlign: "left",
      fontSize: "12px",
      labels: { colors: palette.ink },
      // Line keys for a line chart: a legend mirrors the mark it names.
      markers: { size: 6, shape: "line" } as any,
      itemMargin: { horizontal: 10 },
    },
    tooltip: { theme: dark ? "dark" : "light", shared: true, intersect: false },
  };

  const exportHref = `/api/ecommerce/reports/export${reportQueryString(query)}`;

  const spend = report?.spend;
  const spendValue = spend?.currency ? money(spend.total, spend.currency, { maximumFractionDigits: 2 }) : "—";

  let roiHint = "Recovered revenue per unit of estimated spend";
  if (report && report.roi == null) {
    roiHint = !spend?.total
      ? "No spend yet"
      : spend?.mixed_currency || currency === "MIXED"
        ? "Stores use different currencies"
        : "Spend and revenue are in different currencies";
  }

  return (
    <>
      <CommonHeader
        title="Reports"
        description="What cart recovery captured, sent, recovered and cost."
        rightContent={
          // A plain link: the Next route streams the CSV with download headers,
          // and the session cookie authenticates it like any other page request.
          <a href={exportHref}>
            <Button variant="outline" className="h-12" disabled={!report}>
              <Download size={16} className="mr-2" /> Export CSV
            </Button>
          </a>
        }
      />

      {/* One filter row, above everything it scopes — date range first. */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Select value={days} onValueChange={setDays}>
          <SelectTrigger className="h-10 w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            {RANGE_PRESETS.map((preset) => (
              <SelectItem key={preset.value} value={preset.value}>{preset.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={storeId} onValueChange={setStoreId}>
          <SelectTrigger className="h-10 w-52"><SelectValue placeholder="All stores" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All stores</SelectItem>
            {stores.map((store) => (
              <SelectItem key={store._id} value={store._id}>{store.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {isFetching && !isLoading && <Loader2 size={16} className="animate-spin text-slate-400" />}
      </div>

      {isLoading || !report || !kpis ? (
        <div className="flex justify-center py-24">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : (
        // A refetch keeps the previous render, dimmed — no skeleton flash, no layout jump.
        <div className={`space-y-5 transition-opacity ${isFetching ? "opacity-60" : "opacity-100"}`}>
          {report.truncated && (
            <p className="flex items-start gap-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
              <AlertTriangle size={14} className="mt-0.5 shrink-0" />
              This range holds more carts than one report reads, so these numbers are partial. Pick a shorter range.
            </p>
          )}

          {/* The one number the page leads with. */}
          <section className="rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) px-5 py-5">
            <span className="block text-xs text-slate-500 dark:text-gray-400">Revenue recovered by WhatsApp</span>
            <span className="mt-1 block text-5xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {money(kpis.recovered_value_by_whatsapp, currency)}
            </span>
            <span className="mt-2 block text-xs text-slate-500 dark:text-gray-400">
              {whole.format(kpis.recovered_by_whatsapp)} {kpis.recovered_by_whatsapp === 1 ? "cart" : "carts"} recovered after a reminder ·{" "}
              {percent.format(kpis.recovery_rate)} of messaged carts
              {kpis.recovered > kpis.recovered_by_whatsapp &&
                ` · ${whole.format(kpis.recovered - kpis.recovered_by_whatsapp)} more recovered on their own`}
            </span>
          </section>

          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <Tile label="Captured" value={compact.format(kpis.captured)} hint={`${compact.format(kpis.with_phone)} with a phone`} />
            <Tile label="Messaged" value={compact.format(kpis.messaged)} hint={`${compact.format(kpis.messages_sent)} reminders sent`} />
            <Tile label="Clicked" value={compact.format(kpis.clicked)} hint={kpis.messaged ? `${percent.format(kpis.clicked / kpis.messaged)} of messaged` : undefined} />
            <Tile label="Recovered by WhatsApp" value={compact.format(kpis.recovered_by_whatsapp)} />
            <Tile
              label="Estimated spend"
              value={spendValue}
              hint={spend?.unpriced_messages ? `${whole.format(spend.unpriced_messages)} delivered messages have no rate set` : "Delivered messages, priced from the rate card — Meta bills the actual amount"}
            />
            <Tile label="Return on spend" value={report.roi == null ? "—" : `${report.roi.toFixed(1)}×`} hint={roiHint} />
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            <Card
              title="Recovery funnel"
              subtitle="Carts abandoned in this range, and how far each got"
              action={<TableToggle on={funnelAsTable} onToggle={() => setFunnelAsTable((value) => !value)} />}
            >
              {funnelAsTable ? (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-slate-500">
                      <th className="pb-2 font-medium">Stage</th>
                      <th className="pb-2 text-right font-medium">Carts</th>
                      <th className="pb-2 text-right font-medium">Of captured</th>
                    </tr>
                  </thead>
                  <tbody className="tabular-nums">
                    {funnel.map((stage) => (
                      <tr key={stage.stage} className="border-t border-slate-100 dark:border-(--card-border-color)">
                        <td className="py-2 text-slate-700 dark:text-gray-300">{stage.label}</td>
                        <td className="py-2 text-right text-slate-900 dark:text-white">{whole.format(stage.value)}</td>
                        <td className="py-2 text-right text-slate-500">{captured ? percent.format(stage.value / captured) : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : captured ? (
                <ReactApexChart options={funnelOptions} series={[{ name: "Carts", data: funnel.map((stage) => stage.value) }]} type="bar" height={300} />
              ) : (
                <p className="py-16 text-center text-sm text-slate-500">No carts were captured in this range.</p>
              )}
            </Card>

            <Card
              title="By day"
              subtitle="Carts abandoned each day, and how many of those WhatsApp brought back"
              action={<TableToggle on={trendAsTable} onToggle={() => setTrendAsTable((value) => !value)} />}
            >
              {trendAsTable ? (
                <div className="max-h-[260px] overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-white dark:bg-(--card-color)">
                      <tr className="text-left text-xs text-slate-500">
                        <th className="pb-2 font-medium">Day</th>
                        <th className="pb-2 text-right font-medium">Captured</th>
                        <th className="pb-2 text-right font-medium">Recovered by WhatsApp</th>
                      </tr>
                    </thead>
                    <tbody className="tabular-nums">
                      {[...trend].reverse().map((point) => (
                        <tr key={point.date} className="border-t border-slate-100 dark:border-(--card-border-color)">
                          <td className="py-1.5 text-slate-700 dark:text-gray-300">{shortDate(point.date)}</td>
                          <td className="py-1.5 text-right text-slate-900 dark:text-white">{whole.format(point.captured)}</td>
                          <td className="py-1.5 text-right text-slate-900 dark:text-white">{whole.format(point.recovered)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <ReactApexChart options={trendOptions} series={trendSeries} type="line" height={260} />
              )}
            </Card>
          </div>

          <Card
            title="Which reminder converts"
            subtitle="Each recovery is credited to the last reminder the shopper received before ordering"
          >
            {report.steps.length ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-slate-500">
                      <th className="pb-2 font-medium">Reminder</th>
                      <th className="pb-2 text-right font-medium">Sent</th>
                      <th className="pb-2 text-right font-medium">Recoveries credited</th>
                      <th className="pb-2 text-right font-medium">Conversion</th>
                      <th className="pb-2 text-right font-medium">Revenue credited</th>
                    </tr>
                  </thead>
                  <tbody className="tabular-nums">
                    {report.steps.map((row) => (
                      <tr key={row.step} className="border-t border-slate-100 dark:border-(--card-border-color)">
                        <td className="py-2 text-slate-700 dark:text-gray-300">Reminder {row.step}</td>
                        <td className="py-2 text-right text-slate-900 dark:text-white">{whole.format(row.sent)}</td>
                        <td className="py-2 text-right text-slate-900 dark:text-white">{whole.format(row.credited)}</td>
                        <td className="py-2 text-right text-slate-900 dark:text-white">{percent.format(row.conversion)}</td>
                        <td className="py-2 text-right text-slate-900 dark:text-white">{money(row.credited_value, currency)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-slate-500">No reminders were sent in this range.</p>
            )}

            {spend && spend.lines.length > 0 && (
              <div className="mt-5 border-t border-slate-100 dark:border-(--card-border-color) pt-4">
                <p className="mb-2 text-xs text-slate-500">
                  Estimated spend by country — delivered messages, from the rate card; Meta bills the actual charge
                </p>
                <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs tabular-nums text-slate-700 dark:text-gray-300">
                  {spend.lines.map((line) => (
                    <span key={line.country}>
                      {/* The rate at full precision: 3 × ₹0.86 shown beside a ₹2.59
                          total reads as an arithmetic error on the page. */}
                      {line.country}: {whole.format(line.messages)} × {money(line.unit_price, line.currency, { maximumFractionDigits: 4 })}
                      {line.priced_from !== line.country && " (default rate)"}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>
      )}
    </>
  );
};

export default ReportsPage;
