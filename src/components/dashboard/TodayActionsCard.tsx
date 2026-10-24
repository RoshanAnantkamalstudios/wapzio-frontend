"use client";

/**
 * "Do this today" — the dashboard's only answer to what to actually do.
 *
 * Everything else on this page reports: nine stat cards, three charts, a
 * subscription summary. None of it mentions the eleven rejected templates or
 * the customer who messaged on Tuesday and has had no reply, both of which are
 * already in the database and both of which live on a page nobody opens.
 *
 * Rule-based, not AI, and identical for every tenant whether or not they have a
 * key: these are counts, and a wrong count here would be worse than no card.
 * Renders nothing at all when there is nothing to do — an empty "well done"
 * panel would occupy the same space every day and stop being read.
 */

import { useGetTodayActionsQuery } from "@/src/redux/api/dashboardApi";
import type { TodayAction } from "@/src/types/dashboard";
import { ArrowRight, CheckCircle2, CircleAlert, ListChecks, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useTranslation } from "react-i18next";

const severityStyle: Record<TodayAction["severity"], { icon: typeof CircleAlert; className: string }> = {
  urgent: { icon: TriangleAlert, className: "text-rose-500" },
  attention: { icon: CircleAlert, className: "text-amber-500" },
  todo: { icon: CheckCircle2, className: "text-primary" },
};

const TodayActionsCard = () => {
  const { t } = useTranslation();
  const { data, isLoading } = useGetTodayActionsQuery();

  const actions = data?.data?.actions || [];

  // Nothing while loading, and nothing when the list is empty: a card that is
  // always there stops being read, and this one only earns its space when it
  // has something in it.
  if (isLoading || actions.length === 0) return null;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5 sm:p-6">
      <div className="flex items-center gap-2 mb-4">
        <ListChecks size={18} className="text-primary" />
        <h5 className="text-base font-bold text-slate-800 dark:text-white tracking-tight">
          {t("dashboard_today_title", "Do this today")}
        </h5>
      </div>

      <div className="space-y-2.5">
        {actions.map((action) => {
          const { icon: Icon, className } = severityStyle[action.severity] || severityStyle.todo;

          return (
            <Link
              key={action.key}
              href={action.href}
              className="group flex items-start gap-3 p-3 rounded-lg border border-slate-100 dark:border-(--card-border-color) hover:border-primary/40 hover:bg-slate-50 dark:hover:bg-(--table-hover) transition-colors"
            >
              <Icon size={16} className={`${className} mt-0.5 shrink-0`} />

              <div className="flex-1 min-w-0 space-y-0.5">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 [overflow-wrap:anywhere]">
                  {action.title}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed [overflow-wrap:anywhere]">
                  {action.detail}
                </p>
              </div>

              <span className="hidden sm:flex items-center gap-1 text-xs font-semibold text-primary shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                {action.action}
                <ArrowRight size={12} />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default TodayActionsCard;
