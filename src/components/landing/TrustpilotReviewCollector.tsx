"use client";

import React from "react";

interface TrustpilotReviewCollectorProps {
  className?: string;
  theme?: "light" | "dark";
}

/**
 * Trustpilot "Review Collector" Badge — presents a clean, verified invitation
 * to review Wapzio on Trustpilot. Sized to match partner chips (like the Meta
 * Tech Provider badge) with pixel-perfect alignment, custom theme support, and
 * zero reliance on fragile external iframe stylesheets.
 */
const TrustpilotReviewCollector: React.FC<TrustpilotReviewCollectorProps> = ({
  className = "",
  theme = "light",
}) => {
  const isDark = theme === "dark";

  return (
    <a
      href="https://www.trustpilot.com/review/wapzio.com"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Review Wapzio on Trustpilot"
      className={`group inline-flex h-11 sm:h-12 items-center justify-center gap-2.5 rounded-xl px-3.5 sm:px-4 shadow-xs border transition-all hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0 ${
        isDark
          ? "bg-zinc-900/90 hover:bg-zinc-800/90 border-zinc-700 text-white hover:shadow-lg"
          : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800 hover:border-slate-300 hover:shadow-md"
      } ${className}`}
    >
      <span className={`text-xs sm:text-sm font-semibold tracking-tight whitespace-nowrap ${isDark ? "text-zinc-300" : "text-slate-700"}`}>
        Review us on
      </span>
      <div className="flex items-center gap-1.5 shrink-0 whitespace-nowrap">
        <svg className="h-4.5 w-4.5 sm:h-5 sm:w-5 shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2l2.9 8.9h9.3l-7.5 5.5 2.9 8.9-7.6-5.5-7.6 5.5 2.9-8.9-7.5-5.5h9.3z" fill="#00B67A" />
          <path d="M14.9 10.9l-2.9-8.9v14.4l4.6 3.4-1.7-8.9z" fill="#005128" />
        </svg>
        <span className={`text-sm sm:text-base font-extrabold tracking-tight whitespace-nowrap ${isDark ? "text-white" : "text-slate-900"}`}>
          Trustpilot
        </span>
      </div>
    </a>
  );
};

export default TrustpilotReviewCollector;
