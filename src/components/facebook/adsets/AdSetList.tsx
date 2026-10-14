/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {
  useDeleteFbAdSetMutation,
  useGetAdSetsByCampaignQuery,
  useRefreshFbAdSetStatusesMutation,
} from "@/src/redux/api/facebookApi";
import CommonHeader from "@/src/shared/CommonHeader";
import ConfirmModal from "@/src/shared/ConfirmModal";
import { DataTable } from "@/src/shared/DataTable";
import useDebounce from "@/src/utils/hooks/useDebounce";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { getAdSetColumns } from "../columns";
import { AdMetaStatusModal } from "../ads/AdMetaStatus";

import { AdSetListProps } from "@/src/types/facebook";
import { useRouter } from "next/navigation";

const AdSetList: React.FC<AdSetListProps> = ({
  campaignId,
  rightContent,
  backBtn,
}) => {
  const router = useRouter();
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const debouncedSearch = useDebounce(searchTerm, 500);

  const [deleteAdSet, { isLoading: isDeleting }] = useDeleteFbAdSetMutation();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [statusItem, setStatusItem] = useState<any>(null);

  const { data, isLoading, isFetching, refetch } = useGetAdSetsByCampaignQuery({
    campaignId,
    params: {
      page,
      limit,
      search: debouncedSearch,
      sortBy,
      sortOrder,
    },
  });

  // Reads Meta's real status for every ad set of the campaign (and the
  // campaign itself) and stores it; the list refetches through the tag.
  // Quiet on open, loud on the button.
  const [refreshStatuses, { isLoading: isRefreshingMeta }] = useRefreshFbAdSetStatusesMutation();
  const refreshFromMeta = useCallback(
    async (quiet: boolean) => {
      try {
        await refreshStatuses(campaignId).unwrap();
        if (!quiet) toast.success(t("meta_status_refreshed", "Ad status refreshed from Meta."));
      } catch (err: any) {
        toast.error(err?.data?.error || t("meta_status_refresh_failed", "Could not get the ad status from Meta."));
        if (!quiet) refetch();
      }
    },
    [campaignId, refreshStatuses, refetch, t],
  );

  const autoRefreshed = useRef(false);
  useEffect(() => {
    const adsets = data?.data?.adsets;
    if (autoRefreshed.current || !Array.isArray(adsets) || adsets.length === 0) return;
    autoRefreshed.current = true;
    refreshFromMeta(true);
  }, [data, refreshFromMeta]);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteAdSet(deleteId).unwrap();
      toast.success(t("ad_set_deleted_success"));
      setDeleteId(null);
    } catch (err: any) {
      toast.error(err?.data?.error || t("delete_failed"));
    }
  };

  const [columnVisibility, setColumnVisibility] = useState<
    Record<string, boolean>
  >({});

  const sourceColumns = useMemo(
    () => getAdSetColumns(t, router, (id) => setDeleteId(id), (item) => setStatusItem(item)),
    [t, router],
  );

  const visibleColumnsState = useMemo(
    () =>
      sourceColumns.map((c) => ({
        id: c.header,
        label: c.header,
        isVisible: columnVisibility[c.header] ?? true,
      })),
    [sourceColumns, columnVisibility],
  );

  const activeColumns = useMemo(
    () => sourceColumns.filter((c) => columnVisibility[c.header] ?? true),
    [sourceColumns, columnVisibility],
  );

  const handleColumnToggle = (columnId: string) => {
    setColumnVisibility((prev) => ({
      ...prev,
      [columnId]: !(prev[columnId] ?? true),
    }));
  };

  return (
    <div className="space-y-6">
      <CommonHeader
        title={t("ad_sets")}
        description={t("manage_your_facebook_ad_sets")}
        backBtn={backBtn}
        onSearch={(val) => {
          setSearchTerm(val);
          setPage(1);
        }}
        searchTerm={searchTerm}
        searchPlaceholder={t("adset_search_placeholder")}
        onRefresh={() => refreshFromMeta(false)}
        rightContent={rightContent}
        isLoading={isLoading || isFetching || isRefreshingMeta}
        columns={visibleColumnsState}
        onColumnToggle={handleColumnToggle}
      />

      <DataTable
        data={data?.data?.adsets || []}
        columns={activeColumns}
        isLoading={isLoading}
        isFetching={isFetching}
        totalCount={data?.data?.pagination?.totalItems || 0}
        page={page}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={(newLimit) => {
          setLimit(newLimit);
          setPage(1);
        }}
        onSortChange={(key, order) => {
          setSortBy(key);
          setSortOrder(order);
        }}
        sortBy={sortBy}
        sortOrder={sortOrder}
        getRowId={(item) => item.id || item._id}
        emptyMessage={
          searchTerm
            ? t("no_results_for", { searchTerm })
            : t("no_adsets_found")
        }
        actionPermission={["update.facebook_ads", "delete.facebook_ads"]}
      />

      <ConfirmModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title={t("delete_ad_set")}
        subtitle={t("delete_ad_set_confirm")}
        isLoading={isDeleting}
      />

      <AdMetaStatusModal item={statusItem} level="adset" onClose={() => setStatusItem(null)} />
    </div>
  );
};

export default AdSetList;
