"use client";

import React from "react";

import CommonHeader from "@/src/shared/CommonHeader";

/**
 * Shell for an Ecommerce screen whose feature has not been built yet.
 *
 * The sidebar section, its permissions and its plan flag ship in Phase 0 so that
 * every later phase has a route to land on. Without a real page behind each item
 * the sidebar links would 404, which reads as a broken build rather than an
 * unfinished module — hence a deliberate, self-describing placeholder.
 */
interface EcommercePlaceholderProps {
  title: string;
  description: string;
  /** Which build phase replaces this screen. Shown to whoever is testing. */
  phase: string;
  /** What the finished screen will do, one line per capability. */
  bullets: string[];
}

const EcommercePlaceholder: React.FC<EcommercePlaceholderProps> = ({ title, description, phase, bullets }) => {
  return (
    <>
      <CommonHeader title={title} description={description} />

      <div className="rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-8">
        <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
          {phase}
        </span>

        <h2 className="mt-4 text-lg font-semibold text-primary">Coming soon</h2>

        <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-gray-400">
          This screen is part of the Ecommerce module and is not built yet. It will do the following:
        </p>

        <ul className="mt-4 space-y-2">
          {bullets.map((bullet) => (
            <li key={bullet} className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-gray-300">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              {bullet}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
};

export default EcommercePlaceholder;
