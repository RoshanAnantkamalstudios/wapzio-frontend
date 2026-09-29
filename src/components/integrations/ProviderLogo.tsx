import React from "react";

interface ProviderLogoProps {
  providerKey: string;
  name: string;
  color?: string;
  size?: number;
}

/**
 * Inline marks so the page needs no image assets and works offline in dev.
 * Deliberately simple shapes in the vendor's colour, not the trademarked logos.
 */
const MARKS: Record<string, React.ReactNode> = {
  google_sheets: (
    <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
      <path d="M29 4H12a4 4 0 0 0-4 4v32a4 4 0 0 0 4 4h24a4 4 0 0 0 4-4V15L29 4z" fill="#0F9D58" />
      <path d="M29 4v11h11" fill="#87CEAC" />
      <rect x="16" y="22" width="16" height="14" rx="1" fill="#fff" />
      <path d="M16 26.7h16M16 31.3h16M21.3 22v14" stroke="#0F9D58" strokeWidth="1.6" />
    </svg>
  ),
  hubspot: (
    <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
      <circle cx="30" cy="29" r="9" fill="none" stroke="#FF7A59" strokeWidth="4.5" />
      <path d="M30 20v-7" stroke="#FF7A59" strokeWidth="4" strokeLinecap="round" />
      <circle cx="30" cy="10" r="3.5" fill="#FF7A59" />
      <path d="M13 12l10 9" stroke="#FF7A59" strokeWidth="4" strokeLinecap="round" />
      <circle cx="11.5" cy="10.5" r="3.5" fill="#FF7A59" />
      <path d="M23.5 35.5L16 43" stroke="#FF7A59" strokeWidth="4" strokeLinecap="round" />
    </svg>
  ),
  zoho_crm: (
    <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
      <rect x="4" y="10" width="40" height="28" rx="6" fill="#E42527" />
      <path d="M15 18h18L15 30h18" fill="none" stroke="#fff" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  ),
  // The tenant's own website or server (outbound webhook). A globe with an
  // arrow leaving Wapzio — direction is the whole point of that tile.
  webhook: (
    <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
      <circle cx="24" cy="24" r="16" fill="none" stroke="#0EA5E9" strokeWidth="3" />
      <ellipse cx="24" cy="24" rx="7" ry="16" fill="none" stroke="#0EA5E9" strokeWidth="2.5" />
      <path d="M9 19h30M9 29h30" stroke="#0EA5E9" strokeWidth="2.5" />
      <circle cx="36" cy="36" r="8" fill="#0EA5E9" />
      <path d="M32.5 36h7m-3-3l3 3-3 3" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
};

const ProviderLogo: React.FC<ProviderLogoProps> = ({ providerKey, name, color = "#64748b", size = 40 }) => {
  const mark = MARKS[providerKey];
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs dark:border-(--card-border-color) dark:bg-(--dark-body)"
      style={{ width: size + 12, height: size + 12 }}
      aria-label={name}
    >
      {mark || (
        <span
          className="flex h-full w-full items-center justify-center rounded-lg text-base font-bold text-white"
          style={{ backgroundColor: color }}
        >
          {name.slice(0, 1).toUpperCase()}
        </span>
      )}
    </span>
  );
};

export default ProviderLogo;
