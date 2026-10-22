/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { useDisconnectFacebookPageMutation, useGetFacebookAdAccountsQuery, useGetFacebookPagesQuery, useSyncFacebookAdAccountsMutation, useSyncFacebookPagesMutation, useUpdateFacebookDefaultsMutation } from "@/src/redux/api/facebookApi";
import CommonHeader from "@/src/shared/CommonHeader";
import ConfirmModal from "@/src/shared/ConfirmModal";
import { DataTable } from "@/src/shared/DataTable";
import useDebounce from "@/src/utils/hooks/useDebounce";
import { useFacebookLogin } from "@/src/utils/hooks/useFacebookLogin";
import { AlertTriangle, CheckCircle2, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { useAppSelector } from "@/src/redux/hooks";
import Can from "../shared/Can";
import { getAdAccountColumns, getPageColumns } from "./columns";

const FacebookAccountList: React.FC = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [activeTab, setActiveTab] = useState<"pages" | "ads">("pages");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  // Both tabs default to the tenant's own business; an agency Facebook profile
  // can see dozens of client pages and ad accounts that have nothing to do with
  // this tenant, and Meta hands us every one of them.
  const [showAllAccounts, setShowAllAccounts] = useState(false);
  const [showAllPages, setShowAllPages] = useState(false);

  const debouncedSearch = useDebounce(searchTerm, 500);

  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const workspaceId = selectedWorkspace?._id;

  // Reset page to 1 when workspace changes
  useEffect(() => {
    setPage(1);
  }, [workspaceId]);

  const queryParams = {
    page,
    limit,
    search: debouncedSearch,
    sortBy,
    sortOrder,
    workspaceId,
  };

  const { data: pagesData, isLoading: isLoadingPages, isFetching: isFetchingPages, refetch: refetchPages } = useGetFacebookPagesQuery(activeTab === "pages" ? { ...queryParams, all: showAllPages } : undefined, { skip: activeTab !== "pages" });
  const { data: adsData, isLoading: isLoadingAds, isFetching: isFetchingAds, isError: isAdsError, error: adsError, refetch: refetchAds } = useGetFacebookAdAccountsQuery(activeTab === "ads" ? { ...queryParams, all: showAllAccounts } : undefined, { skip: activeTab !== "ads" });

  // Connect / reconnect from the Ads tab itself. The same login the Facebook
  // Connect page uses (rerequest, every scope), so a tenant whose grant lacks
  // ads_read can fix it here instead of hunting for the other page.
  const { startLogin: startFacebookLogin, isConnecting: isConnectingFacebook } = useFacebookLogin(() => {
    refetchAds();
  });

  type AdAccountPermissions = { known?: boolean; ok?: boolean; missing?: string[]; recommended_missing?: string[] };
  type BusinessScope = { business_filter_applied?: boolean; business_name?: string | null; facebook_profile_name?: string | null; total_available?: number; can_show_all?: boolean; permissions?: AdAccountPermissions };
  const adAccountScope = adsData as (typeof adsData & BusinessScope) | undefined;

  // Three states the table used to flatten into "No Facebook ad accounts found":
  // no Facebook connection at all (the 404), a request that failed, and a
  // connection whose grant lacks ads_read. Each gets its own sentence and the
  // one action that fixes it.
  const adsErrorStatus = isAdsError ? (adsError as any)?.status : undefined;
  const adsNotConnected = adsErrorStatus === 404;
  const adsLoadError: string | null = isAdsError && !adsNotConnected
    ? ((adsError as any)?.data?.error || (adsError as any)?.data?.message || t("ads_accounts_load_failed", "Could not load ad accounts."))
    : null;
  const adsPermissions = adAccountScope?.permissions;
  const missingAdsScopes: string[] = adsPermissions?.known && adsPermissions.ok === false ? (adsPermissions.missing || []) : [];

  const pageScope = pagesData as (typeof pagesData & BusinessScope) | undefined;
  const isPagesBusinessFiltered = !!pageScope?.business_filter_applied;

  // Four things the tenant may need told: the list is filtered to their own
  // business, some rows were held back by that filter, the filter is off, or —
  // the one that used to go unsaid — nothing the connected Facebook profile can
  // reach belongs to them, so the list is empty on purpose. That last state is
  // why a client tenant used to be looking at the tech provider's ad accounts:
  // the filter quietly gave up and showed everything instead of saying this.
  const buildScopeNotice = useCallback(
    (scope: BusinessScope | undefined, shown: number, showAll: boolean, keys: { all: string; filtered: string; filteredHidden: string; someHidden: string; noMatch: string; noMatchOwner: string }) => {
      const profile = scope?.facebook_profile_name || t("the_connected_profile");
      const business = scope?.business_name || t("your_business");
      const total = scope?.total_available || 0;

      if (showAll) return t(keys.all, { profile });
      if (!scope?.business_filter_applied) return null;

      // A client tenant sharing a tech provider's Facebook profile is not told
      // how MANY of somebody else's assets are behind the filter, and is not
      // pointed at a button it does not have.
      const owner = !!scope?.can_show_all;

      // A search that matches nothing is not the same as owning nothing.
      if (shown === 0 && !debouncedSearch) {
        return owner
          ? t(keys.noMatchOwner, { business, profile, count: total })
          : t(keys.noMatch, { business, profile });
      }

      // THAT something is held back is said either way. The silence was the
      // real defect: 29 of 31 ad accounts were hidden behind "Showing ad
      // accounts owned by Wapzio." and it took a database script to find out.
      // A count can describe another business's holdings; the bare fact that
      // the list is filtered cannot, and it is what sends someone looking.
      const withheld = debouncedSearch ? 0 : Math.max(0, total - shown);
      if (!withheld) return t(keys.filtered, { business });
      return owner
        ? t(keys.filteredHidden, { business, profile, hidden: withheld })
        : t(keys.someHidden, { business, profile });
    },
    [t, debouncedSearch]
  );

  const pagesScopeNotice = useMemo(
    () => activeTab === "pages"
      ? buildScopeNotice(pageScope, pagesData?.totalCount || 0, showAllPages, {
        all: "pages_showing_all",
        filtered: "pages_filtered_by_business",
        filteredHidden: "pages_filtered_by_business_hidden",
        someHidden: "pages_filtered_by_business_some_hidden",
        noMatch: "pages_no_business_match",
        noMatchOwner: "pages_no_business_match_owner",
      })
      : null,
    [activeTab, pageScope, pagesData, showAllPages, buildScopeNotice]
  );

  const adsScopeNotice = useMemo(
    () => activeTab === "ads"
      ? buildScopeNotice(adAccountScope, adsData?.totalCount || 0, showAllAccounts, {
        all: "ads_showing_all_accounts",
        filtered: "ads_filtered_by_business",
        filteredHidden: "ads_filtered_by_business_hidden",
        someHidden: "ads_filtered_by_business_some_hidden",
        noMatch: "ads_no_business_match",
        noMatchOwner: "ads_no_business_match_owner",
      })
      : null,
    [activeTab, adAccountScope, adsData, showAllAccounts, buildScopeNotice]
  );

  const [syncPages, { isLoading: isSyncingPages }] = useSyncFacebookPagesMutation();
  const [syncAds, { isLoading: isSyncingAds }] = useSyncFacebookAdAccountsMutation();
  const [updateDefaults, { isLoading: isUpdatingDefaults }] = useUpdateFacebookDefaultsMutation();

  const [disconnectId, setDisconnectId] = useState<string | null>(null);
  const [disconnectFacebookPage, { isLoading: isDisconnectingPage }] = useDisconnectFacebookPageMutation();

  const handleDisconnectConfirm = async () => {
    if (!disconnectId) return;
    try {
      const response = await disconnectFacebookPage(disconnectId).unwrap();
      if (response.success) {
        toast.success(response.message || "Facebook page disconnected successfully!");
        setDisconnectId(null);
        refetchPages();
      } else {
        toast.error((response as any).error || "Failed to disconnect Facebook page");
      }
    } catch (err: any) {
      toast.error(err?.data?.error || "An error occurred while disconnecting the Facebook page");
    }
  };

  const isSyncing = activeTab === "pages" ? isSyncingPages : isSyncingAds;
  const isLoading = activeTab === "pages" ? isLoadingPages : isLoadingAds;
  const isFetching = activeTab === "pages" ? isFetchingPages : isFetchingAds;

  const handleSync = async () => {
    try {
      const mutation = activeTab === "pages" ? syncPages : syncAds;
      const res = await mutation().unwrap();
      toast.success(res.message || t("sync_success"));
    } catch (err: any) {
      const data = err?.data;
      const fallback = activeTab === "pages" ? t("sync_failed") : t("sync_ads_failed", "Failed to synchronize ad accounts.");
      const message = data?.error || fallback;
      // The server now says WHY (expired login, unticked permission, Meta
      // limiting requests) and what to do; show both or the toast is useless.
      toast.error(data?.hint ? `${message} ${data.hint}` : message, { duration: data?.hint ? 10000 : undefined });
    }
  };

  const handleToggleDefault = useCallback(
    async (pageId: string, isChecked: boolean) => {
      try {
        if (!isChecked) {
          await updateDefaults({ default_page_id: null }).unwrap();
          toast.success(t("default_page_removed_success"));
        } else {
          await updateDefaults({ default_page_id: pageId }).unwrap();
          toast.success(t("default_page_set_success"));
        }
      } catch (err: any) {
        toast.error(err?.data?.error || t("update_defaults_failed"));
      }
    },
    [updateDefaults, t]
  );

  const handleSort = (key: string, order: "asc" | "desc") => {
    setSortBy(key);
    setSortOrder(order);
  };

  const pageColumns = useMemo(
    () => getPageColumns(t, handleToggleDefault, isUpdatingDefaults, setDisconnectId, isDisconnectingPage ? disconnectId : null),
    [t, handleToggleDefault, isUpdatingDefaults, disconnectId, isDisconnectingPage]
  );
  const adAccountColumns = useMemo(() => getAdAccountColumns(t, router), [t, router]);

  const [columnVisibility, setColumnVisibility] = useState<Record<string, Record<string, boolean>>>({
    pages: {},
    ads: {},
  });

  const visibleColumns = useMemo(() => {
    const cols = activeTab === "pages" ? pageColumns : adAccountColumns;
    const visibility = columnVisibility[activeTab];
    return cols.map((c) => ({
      id: c.header,
      label: c.header,
      isVisible: visibility[c.header] ?? true,
    }));
  }, [activeTab, pageColumns, adAccountColumns, columnVisibility]);

  const activeColumns = useMemo(() => {
    const cols = activeTab === "pages" ? pageColumns : adAccountColumns;
    return cols.filter((col) => {
      const isVisible = columnVisibility[activeTab][col.header] ?? true;
      return isVisible;
    });
  }, [activeTab, pageColumns, adAccountColumns, columnVisibility]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPage(1);
  }, [activeTab]);

  const handleColumnToggle = (columnId: string) => {
    setColumnVisibility((prev) => ({
      ...prev,
      [activeTab]: {
        ...prev[activeTab],
        [columnId]: !(prev[activeTab][columnId] ?? true),
      },
    }));
  };

  const rightContent = (
    <div className="flex items-center gap-4 flex-wrap">
      <div className="flex items-center bg-slate-100 dark:bg-(--page-body-bg) p-1 rounded-lg border border-slate-200 dark:border-(--card-border-color)">
        <Button onClick={() => setActiveTab("pages")} className={`px-4! py-1.5! rounded-md! text-sm! font-bold! transition-all ${activeTab === "pages" ? "bg-white! dark:bg-(--card-color)! text-blue-600! dark:text-blue-400! shadow-sm!" : "text-slate-500! hover:text-slate-700! bg-[unset]! hover:bg-[unset]! dark:hover:text-slate-300!"}`}>
          {t("pages")}
        </Button>
        <Can permission="view.facebook_ads">
          <Button onClick={() => setActiveTab("ads")} className={`px-4! py-1.5! rounded-md! text-sm! font-bold! transition-all ${activeTab === "ads" ? "bg-white! dark:bg-(--card-color)! text-blue-600! dark:text-blue-400! shadow-sm!" : "text-slate-500! hover:text-slate-700! bg-[unset]!  hover:bg-[unset]! dark:hover:text-slate-300!"}`}>
            {t("ads")}
          </Button>
        </Can>
      </div>

      {(pagesData?.success || adsData?.success) && (
        <Button onClick={handleSync} disabled={isSyncing} variant="outline" className="flex items-center gap-2 px-4 py-5 h-12 rounded-lg font-medium border-slate-200 dark:border-(--card-border-color) hover:bg-slate-50 dark:hover:bg-(--table-hover) transition-all active:scale-95 shadow-sm min-w-35">
          <CheckCircle2 className={`w-4 h-4 text-primary ${isSyncing ? "animate-spin" : ""}`} />
          <span>{isSyncing ? t("common_loading") : activeTab === "pages" ? t("sync_pages") : t("sync_ads")}</span>
        </Button>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <CommonHeader
        title={t("facebook_account")}
        description={t("facebook_account_desc")}
        onSearch={(val) => {
          setSearchTerm(val);
          setPage(1);
        }}
        searchTerm={searchTerm}
        searchPlaceholder={activeTab === "pages" ? t("facebook_account_search_placeholder") : t("facebook_ads_search_placeholder")}
        onRefresh={() => {
          if (activeTab === "pages") refetchPages();
          else refetchAds();
          toast.success(t("refresh_success"));
        }}
        rightContent={rightContent}
        isLoading={isLoading || isFetching}
        columns={visibleColumns}
        onColumnToggle={handleColumnToggle}
      >
      </CommonHeader>

      <div className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-200/60 dark:border-(--card-border-color) overflow-hidden">
        {activeTab === "pages" && pagesScopeNotice && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200/60 dark:border-(--card-border-color) bg-slate-50/60 dark:bg-(--page-body-bg)">
            <span className="text-xs text-slate-500 dark:text-slate-400">{pagesScopeNotice}</span>
            {/* Always offered while a filter decision was made — including the
                empty-list case, where it is the tenant's only way to see the
                pages the filter is holding back. */}
            {pageScope?.can_show_all && (isPagesBusinessFiltered || showAllPages) && (
              <Button
                onClick={() => {
                  setShowAllPages((prev) => !prev);
                  setPage(1);
                }}
                variant="outline"
                className="h-8! px-3! text-xs! font-medium rounded-md! border-slate-200 dark:border-(--card-border-color)"
              >
                {showAllPages ? t("show_my_business_pages") : t("show_all_pages")}
              </Button>
            )}
          </div>
        )}

        {activeTab === "pages" && (
          <DataTable
            data={pagesData?.data || []}
            columns={activeColumns}
            isLoading={isLoadingPages}
            isFetching={isFetchingPages}
            totalCount={pagesData?.totalCount || 0}
            page={page}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={(newLimit) => {
              setLimit(newLimit);
              setPage(1);
            }}
            onSortChange={handleSort}
            sortBy={sortBy}
            sortOrder={sortOrder}
            getRowId={(item) => item._id}
            emptyMessage={searchTerm ? t("no_results_for", { searchTerm }) : t("facebook_account_no_pages")}
            actionPermission={["update.waba_configuration"]}
          />
        )}

        {activeTab === "ads" && adsNotConnected && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 border-b border-slate-200/60 dark:border-(--card-border-color) bg-slate-50/60 dark:bg-(--page-body-bg)">
            <span className="text-sm text-slate-600 dark:text-slate-300">{t("ads_facebook_not_connected", "Facebook is not connected for this workspace. Connect it to load your ad accounts.")}</span>
            <Button onClick={startFacebookLogin} disabled={isConnectingFacebook} className="h-9! px-4! text-xs! font-bold rounded-md!">
              {isConnectingFacebook ? t("common_loading") : t("connect_facebook", "Connect Facebook")}
            </Button>
          </div>
        )}

        {activeTab === "ads" && adsLoadError && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 border-b border-red-200/60 dark:border-red-900/40 bg-red-50/60 dark:bg-red-950/20">
            <span className="flex items-center gap-2 text-sm text-red-700 dark:text-red-300"><AlertTriangle size={16} /> {adsLoadError}</span>
            <Button onClick={() => refetchAds()} variant="outline" className="h-9! px-4! text-xs! font-medium rounded-md! border-red-200 dark:border-red-900/40 gap-2">
              <RefreshCw size={14} className={isFetchingAds ? "animate-spin" : ""} /> {t("try_again", "Try Again")}
            </Button>
          </div>
        )}

        {activeTab === "ads" && !adsNotConnected && missingAdsScopes.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-amber-200/60 dark:border-amber-900/40 bg-amber-50/60 dark:bg-amber-950/20">
            <span className="flex items-center gap-2 text-xs text-amber-800 dark:text-amber-200">
              <AlertTriangle size={14} /> {t("ads_permission_missing", "The Facebook login was granted without {{scopes}}. Reconnect Facebook and leave every permission ticked to read your ad accounts.", { scopes: missingAdsScopes.join(", ") })}
            </span>
            <Button onClick={startFacebookLogin} disabled={isConnectingFacebook} variant="outline" className="h-8! px-3! text-xs! font-medium rounded-md! border-amber-300 dark:border-amber-900/40">
              {isConnectingFacebook ? t("common_loading") : t("reconnect_facebook", "Reconnect Facebook")}
            </Button>
          </div>
        )}

        {activeTab === "ads" && adsScopeNotice && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200/60 dark:border-(--card-border-color) bg-slate-50/60 dark:bg-(--page-body-bg)">
            <span className="text-xs text-slate-500 dark:text-slate-400">{adsScopeNotice}</span>
            {/* Owner only. Seeing every account the connected profile can reach
                means seeing the provider's other clients, so a client tenant is
                never offered it — and the server refuses `all=true` from them
                whether or not this button is on screen. */}
            {adAccountScope?.can_show_all && (
              <Button
                onClick={() => {
                  setShowAllAccounts((prev) => !prev);
                  setPage(1);
                }}
                variant="outline"
                className="h-8! px-3! text-xs! font-medium rounded-md! border-slate-200 dark:border-(--card-border-color)"
              >
                {showAllAccounts ? t("show_my_business_ad_accounts") : t("show_all_ad_accounts")}
              </Button>
            )}
          </div>
        )}

        {activeTab === "ads" && !adsNotConnected && !adsLoadError && (
          <DataTable
            data={adsData?.data || []}
            columns={activeColumns}
            isLoading={isLoadingAds}
            isFetching={isFetchingAds}
            totalCount={adsData?.totalCount || 0}
            page={page}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={(newLimit) => {
              setLimit(newLimit);
              setPage(1);
            }}
            onSortChange={handleSort}
            sortBy={sortBy}
            sortOrder={sortOrder}
            getRowId={(item) => item._id || item.ad_account_id}
            emptyMessage={searchTerm ? t("no_results_for", { searchTerm }) : t("facebook_account_no_ads")}
            actionPermission={["view.facebook_ads"]}
          />
        )}
      </div>

      {/* Common Confirm Disconnect Modal */}
      <ConfirmModal
        isOpen={!!disconnectId}
        onClose={() => setDisconnectId(null)}
        onConfirm={handleDisconnectConfirm}
        isLoading={isDisconnectingPage}
        title="Disconnect Facebook Page"
        subtitle="Are you sure you want to disconnect this Facebook page? This will stop page lead synchronization and active campaign actions."
        confirmText="Disconnect"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
};

export default FacebookAccountList;
