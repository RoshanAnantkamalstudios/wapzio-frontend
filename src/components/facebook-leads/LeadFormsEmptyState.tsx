"use client";

import { Button } from "@/src/elements/ui/button";
import { AlertTriangle, ExternalLink, FileText, Link2, RotateCw, Search, Facebook } from "lucide-react";
import { useTranslation } from "react-i18next";

/**
 * Instant forms are built on Facebook, never inside Wapzio — an empty table
 * with "No forms found" left tenants assuming Wapzio was broken and opening a
 * support ticket. Every empty case here says what is missing, why, and hands
 * over the one button that fixes it.
 */

// Meta Business Suite's Instant Forms library. With a page id it opens that
// page's forms directly; without one Meta asks which asset to open.
export const metaInstantFormsUrl = (pageId?: string) =>
  pageId
    ? `https://business.facebook.com/latest/instant_forms/forms?asset_id=${pageId}`
    : "https://business.facebook.com/latest/instant_forms";

type EmptyKind = "no_page" | "no_instant_forms" | "no_connected_forms" | "no_search_match" | "load_failed";

interface LeadFormsEmptyStateProps {
  kind: EmptyKind;
  pageId?: string;
  pageName?: string;
  searchTerm?: string;
  errorMessage?: string;
  errorCode?: string;
  onRefresh?: () => void;
  onClearSearch?: () => void;
  onConnectFacebook?: () => void;
  onGoToInstantForms?: () => void;
}

const Step = ({ index, children }: { index: number; children: React.ReactNode }) => (
  <li className="flex gap-3 text-start">
    <span className="shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">
      {index}
    </span>
    <span className="text-sm text-slate-600 dark:text-slate-400 leading-6">{children}</span>
  </li>
);

const Shell = ({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children?: React.ReactNode;
}) => (
  <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
    <div className="w-20 h-20 rounded-lg bg-slate-50 dark:bg-(--page-body-bg) flex items-center justify-center text-slate-300 dark:text-gray-500 mb-6 border border-slate-100 dark:border-(--card-border-color)">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2 tracking-tight">{title}</h3>
    <p className="text-slate-500 dark:text-slate-400 text-sm max-w-md font-medium">{description}</p>
    {children}
  </div>
);

const LeadFormsEmptyState: React.FC<LeadFormsEmptyStateProps> = ({
  kind,
  pageId,
  pageName,
  searchTerm,
  errorMessage,
  errorCode,
  onRefresh,
  onClearSearch,
  onConnectFacebook,
  onGoToInstantForms,
}) => {
  const { t } = useTranslation();

  if (kind === "load_failed") {
    // A permission Facebook never granted is not a glitch — retrying forever
    // will never fix it, so that case leads with reconnecting instead.
    const needsReconnect = errorCode === "PAGE_PERMISSION_MISSING" || errorCode === "FACEBOOK_TOKEN_EXPIRED";

    return (
      <Shell
        icon={<AlertTriangle size={32} />}
        title={needsReconnect ? t("lead_forms_permission_title") : t("lead_forms_error_title")}
        description={needsReconnect ? t("lead_forms_permission_desc") : t("lead_forms_error_desc")}
      >
        {errorMessage && (
          <p className="mt-4 max-w-md text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-(--page-body-bg) border border-slate-100 dark:border-(--card-border-color) rounded-lg px-4 py-3 break-words">
            {errorMessage}
          </p>
        )}

        <ol className="mt-7 space-y-3 max-w-md w-full">
          {needsReconnect ? (
            <>
              <Step index={1}>{t("lead_forms_permission_step_1")}</Step>
              <Step index={2}>{t("lead_forms_permission_step_2")}</Step>
              <Step index={3}>{t("lead_forms_permission_step_3")}</Step>
            </>
          ) : (
            <>
              <Step index={1}>{t("lead_forms_error_step_1")}</Step>
              <Step index={2}>{t("lead_forms_error_step_2")}</Step>
            </>
          )}
        </ol>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button
            onClick={needsReconnect ? onConnectFacebook : onRefresh}
            className="flex items-center gap-2 bg-primary text-white px-5 h-11 rounded-lg font-semibold text-sm active:scale-95 transition-all"
          >
            {needsReconnect ? <Facebook size={16} /> : <RotateCw size={16} />}
            {needsReconnect ? t("lead_forms_reconnect_facebook") : t("lead_forms_try_again")}
          </Button>
          <Button
            onClick={needsReconnect ? onRefresh : onConnectFacebook}
            variant="outline"
            className="flex items-center gap-2 h-11 px-5 rounded-lg font-semibold text-sm border-slate-200 dark:border-(--card-border-color)"
          >
            {needsReconnect ? <RotateCw size={16} /> : <Facebook size={16} />}
            {needsReconnect ? t("lead_forms_refresh_after_reconnect") : t("lead_forms_reconnect_facebook")}
          </Button>
        </div>
      </Shell>
    );
  }

  if (kind === "no_search_match") {
    return (
      <Shell
        icon={<Search size={32} />}
        title={t("lead_forms_no_match_title")}
        description={t("lead_forms_no_match_desc", { searchTerm })}
      >
        <Button
          onClick={onClearSearch}
          variant="outline"
          className="mt-6 h-11 px-5 rounded-lg font-semibold text-sm border-slate-200 dark:border-(--card-border-color)"
        >
          {t("lead_forms_clear_search")}
        </Button>
      </Shell>
    );
  }

  if (kind === "no_page") {
    return (
      <Shell
        icon={<Facebook size={32} />}
        title={t("lead_forms_no_page_title")}
        description={t("lead_forms_no_page_desc")}
      >
        <Button
          onClick={onConnectFacebook}
          className="mt-6 flex items-center gap-2 bg-primary text-white px-5 h-11 rounded-lg font-semibold text-sm active:scale-95 transition-all"
        >
          <Facebook size={18} />
          {t("lead_forms_connect_facebook")}
        </Button>
      </Shell>
    );
  }

  if (kind === "no_connected_forms") {
    return (
      <Shell
        icon={<Link2 size={32} />}
        title={t("lead_forms_no_connected_title")}
        description={t("lead_forms_no_connected_desc")}
      >
        <ol className="mt-7 space-y-3 max-w-md w-full">
          <Step index={1}>{t("lead_forms_connect_step_1")}</Step>
          <Step index={2}>{t("lead_forms_connect_step_2")}</Step>
          <Step index={3}>{t("lead_forms_connect_step_3")}</Step>
        </ol>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button
            onClick={onGoToInstantForms}
            className="flex items-center gap-2 bg-primary text-white px-5 h-11 rounded-lg font-semibold text-sm active:scale-95 transition-all"
          >
            <Link2 size={18} />
            {t("lead_forms_go_to_instant")}
          </Button>
          {/* The connected tab does not know whether any form exists yet, so the
              way out of "there is nothing to connect" stays one click away. */}
          <a href={metaInstantFormsUrl(pageId)} target="_blank" rel="noopener noreferrer">
            <Button
              variant="outline"
              className="flex items-center gap-2 h-11 px-5 rounded-lg font-semibold text-sm border-slate-200 dark:border-(--card-border-color)"
            >
              <ExternalLink size={16} />
              {t("lead_forms_create_on_facebook")}
            </Button>
          </a>
        </div>
      </Shell>
    );
  }

  // No instant forms on the page — and the connected tab with nothing to
  // connect lands here too, because creating a form is the same first step.
  return (
    <Shell
      icon={<FileText size={32} />}
      title={pageName ? t("lead_forms_empty_title_page", { pageName }) : t("lead_forms_empty_title")}
      description={t("lead_forms_empty_desc")}
    >
      <ol className="mt-7 space-y-3 max-w-md w-full">
        <Step index={1}>{t("lead_forms_step_1")}</Step>
        <Step index={2}>{t("lead_forms_step_2")}</Step>
        <Step index={3}>{t("lead_forms_step_3")}</Step>
      </ol>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <a href={metaInstantFormsUrl(pageId)} target="_blank" rel="noopener noreferrer">
          <Button className="flex items-center gap-2 bg-primary text-white px-5 h-11 rounded-lg font-semibold text-sm active:scale-95 transition-all">
            <ExternalLink size={18} />
            {t("lead_forms_create_on_facebook")}
          </Button>
        </a>
        <Button
          onClick={onRefresh}
          variant="outline"
          className="flex items-center gap-2 h-11 px-5 rounded-lg font-semibold text-sm border-slate-200 dark:border-(--card-border-color)"
        >
          <RotateCw size={16} />
          {t("lead_forms_refresh_after_create")}
        </Button>
      </div>

      <p className="mt-5 text-xs text-slate-400 dark:text-slate-500 max-w-md">
        {t("lead_forms_empty_hint")}
      </p>
    </Shell>
  );
};

export default LeadFormsEmptyState;
