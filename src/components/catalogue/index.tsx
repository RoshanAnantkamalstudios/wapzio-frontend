"use client";

import Can from "@/src/components/shared/Can";
import { ROUTES } from "@/src/constants";
import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/src/elements/ui/card";
import { Skeleton } from "@/src/elements/ui/skeleton";
import { useDeleteCatalogMutation, useGetCatalogueConnectionQuery, useGetLinkedCatalogsQuery, useGetWABACatalogsQuery, useLinkCatalogToWABAMutation, useSyncCatalogsMutation } from "@/src/redux/api/catalogueApi";
import { useAppSelector } from "@/src/redux/hooks";
import CommonHeader from "@/src/shared/CommonHeader";
import ConfirmModal from "@/src/shared/ConfirmModal";
import WabaRequired from "@/src/shared/WabaRequired";
import { AvailableCatalogue } from "@/src/types/components/catalogue";
import CatalogueConnectionBanner from "./CatalogueConnectionBanner";
import { CheckCircle2, Link2, Package, ShoppingBag, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

const CataloguePage = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const { selectedWorkspace } = useAppSelector((state) => state.workspace);
  const selectedWabaId = selectedWorkspace?.waba_id;

  const [linkCatalogId, setLinkCatalogId] = useState<string | null>(null);
  const [removeCatalogId, setRemoveCatalogId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [linkCatalog, { isLoading: isLinking }] = useLinkCatalogToWABAMutation();
  const [syncCatalogs, { isLoading: isSyncing }] = useSyncCatalogsMutation();
  const [deleteCatalog, { isLoading: isRemoving }] = useDeleteCatalogMutation();

  const { data: catalogsResult, isLoading: isCatalogsLoading, refetch: refetchCatalogs, error: catalystsError } = useGetWABACatalogsQuery({ waba_id: selectedWabaId || "" }, { skip: !selectedWabaId });
  const availableCatalogs = useMemo(() => catalogsResult?.data?.data || [], [catalogsResult?.data?.data]);

  const { data: linkedCatalogsResult, isLoading: isLinkedLoading, refetch: refetchLinked, error: linkedError } = useGetLinkedCatalogsQuery({ waba_id: selectedWabaId || "" }, { skip: !selectedWabaId });

  // Sync runs on a worker now, so the outcome arrives after the request has returned and
  // has to be polled for. Derived from the server rather than mirrored into local state:
  // the backend records the sync as started before it answers 202, so one read of the
  // connection is enough to start polling, and a local copy would only be a second
  // source of truth to keep in step.
  const { data: connectionResult, refetch: refetchConnection } = useGetCatalogueConnectionQuery({ waba_id: selectedWabaId || "" }, { skip: !selectedWabaId });
  const connection = connectionResult?.data;
  const syncRunning = Boolean(connection?.sync_in_progress);

  // Second subscription to the SAME query. RTK Query keys its cache on endpoint + args,
  // so this shares one cache entry with the read above rather than doubling the traffic —
  // it exists only to attach the polling interval, which has to be decided before the
  // response that says whether to poll. Poll only while a sync is in flight: a permanent
  // 4s poll on an idle page would be one pointless request per tenant every 4 seconds.
  useGetCatalogueConnectionQuery({ waba_id: selectedWabaId || "" }, { skip: !selectedWabaId || !syncRunning, pollingInterval: 4000 });
  const linkedCatalogs = linkedCatalogsResult?.data?.catalogs || [];
  const linkedCatalogIds = new Set(linkedCatalogs.map((c) => c._id));

  const filteredCatalogs = useMemo(() => {
    if (!searchTerm) return availableCatalogs;
    const lowerSearch = searchTerm.toLowerCase();
    return availableCatalogs.filter((c: AvailableCatalogue) => c.name.toLowerCase().includes(lowerSearch) || c.id.toLowerCase().includes(lowerSearch));
  }, [availableCatalogs, searchTerm]);

  // A ref, not state: this only has to remember whether a sync was running last time
  // round so the finish can be detected. Holding it in state would set state from inside
  // an effect and re-render the page for a value nothing renders.
  const wasSyncRunning = useRef(false);

  // Reacts to the running -> finished transition only, so a page that merely loads while
  // idle does not announce a sync nobody started. Catching it on mount matters too: the
  // hourly cron or another browser tab can start a sync this page did not, and without
  // this the page would sit through it and then show stale rows with no explanation.
  useEffect(() => {
    if (syncRunning) {
      wasSyncRunning.current = true;
      return;
    }

    if (!wasSyncRunning.current || !connection) return;
    wasSyncRunning.current = false;

    refetchCatalogs();
    refetchLinked();

    if (connection.status === "connected" && !connection.last_sync_error) toast.success(t("catalogs_synced_success"));
    else if (connection.last_sync_error) toast.warning(connection.last_sync_error);
    else toast.info(connection.message);
  }, [syncRunning, connection, refetchCatalogs, refetchLinked, t]);

  useEffect(() => {
    if (catalystsError || linkedError) {
      const err = (catalystsError || linkedError) as { data?: { message?: string }; message?: string };
      const message = err?.data?.message || err?.message || t("fetch_failed");
      toast.error(message, { id: "catalogue-fetch-error" });
    }
  }, [catalystsError, linkedError, t]);

  const handleLink = async () => {
    if (linkCatalogId && selectedWabaId) {
      try {
        await linkCatalog({
          waba_id: selectedWabaId,
          catalog_id: linkCatalogId,
        }).unwrap();
        toast.success(t("catalog_linked_success"));
        setLinkCatalogId(null);
        refetchLinked();
      } catch (error: unknown) {
        const fetchError = error as { data?: { message?: string } };
        toast.error(fetchError?.data?.message || t("catalog_link_failed"));
      }
    }
  };

  const handleManageProducts = () => {
    if (linkedCatalogs.length > 0) {
      const catalogDbId = linkedCatalogs[0]?._id;
      router.push(`${ROUTES.CataloguesManage}?catalog_id=${catalogDbId}`);
    }
  };

  const handleRemoveCatalog = async () => {
    if (!removeCatalogId) return;
    try {
      const res = await deleteCatalog({ catalog_db_id: removeCatalogId }).unwrap();
      toast.success(res.message || t("catalogue_removed", "Catalogue removed"));
      setRemoveCatalogId(null);
      refetchCatalogs();
      refetchLinked();
    } catch (error: unknown) {
      const fetchError = error as { data?: { error?: string; message?: string } };
      toast.error(fetchError?.data?.error || fetchError?.data?.message || t("catalogue_remove_failed", "Could not remove the catalogue"));
    }
  };

  const handleSyncCatalogs = async () => {
    if (!selectedWabaId) return;
    try {
      const res = await syncCatalogs({ waba_id: selectedWabaId }).unwrap();

      // The backend answers 202 with sync_in_progress when the job was queued: the work
      // has been accepted, not done. Treating that as a finished sync is what would make
      // the page claim success and then show nothing.
      if (res?.data?.sync_in_progress) {
        // The backend has already recorded the sync as started, so one read of the
        // connection is all it takes for the derived flag to flip and polling to begin.
        refetchConnection();
        toast.info(res.message || t("catalogue_sync_started"));
        return;
      }

      // The in-process path (no Redis) still returns the finished result. A sync can
      // succeed on one Graph edge and be refused on the other — nothing was listed
      // because the token cannot read that business, say. Reporting a flat "synced"
      // there hid the reason an expected catalogue never appeared.
      const partial = Boolean(res?.data?.source_errors?.length || res?.data?.product_count_errors?.length);
      if (partial && res?.message) toast.warning(res.message);
      else toast.success(t("catalogs_synced_success"));
      refetchCatalogs();
      refetchLinked();
    } catch (error: unknown) {
      const fetchError = error as { data?: { error?: string; message?: string } };
      toast.error(fetchError?.data?.error || fetchError?.data?.message || t("catalogs_sync_failed"));
    }
  };

  if (!selectedWabaId) {
    return <WabaRequired title={t("waba_required_title")} description={t("waba_required_desc")} />;
  }


  return (
    <div className="sm:p-8 pt-0! p-4 space-y-8 bg-(--page-body-bg) dark:bg-(--dark-body)">
      <CommonHeader
        title={t("catalogues_page_title")}
        description={t("catalogues_page_description")}
        onSearch={setSearchTerm}
        searchTerm={searchTerm}
        searchPlaceholder={t("search_placeholder")}
        onRefresh={() => {
          refetchCatalogs();
          refetchLinked();
        }}
        onSync={handleSyncCatalogs}
        syncPermission="update.ecommerce_catalogs"
        isLoading={isCatalogsLoading || isLinkedLoading || isSyncing || syncRunning}
        rightContent={
          <div className="flex items-center gap-3 flex-wrap ml-auto sm:ml-0 rtl:mr-auto rtl:ml-0">
            <Can permission="update.ecommerce_catalogs">
              <Button onClick={handleManageProducts} disabled={linkedCatalogs.length === 0} className="flex ml-auto rtl:mr-auto rtl:ml-0 sm:ml-0 items-center gap-2 px-5 bg-primary text-white h-12 rounded-lg font-bold transition-all active:scale-95 group">
                <Package size={18} className="group-hover:scale-110 transition-transform" />
                <span>{t("manage_products")}</span>
              </Button>
            </Can>
          </div>
        }
      />

      <CatalogueConnectionBanner connection={connection} hasCatalogues={availableCatalogs.length > 0} />

      {isCatalogsLoading || isLinkedLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6 animate-pulse">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-white dark:bg-(--card-color) rounded-lg border border-slate-100 dark:border-(--card-border-color) p-5 space-y-4">
              <div className="flex justify-between items-start">
                <Skeleton className="w-12 h-12 rounded-lg" />
                <Skeleton className="w-16 h-6 rounded-full" />
              </div>
              <Skeleton className="w-2/3 h-6" />
              <div className="space-y-2">
                <Skeleton className="w-full h-4" />
                <Skeleton className="w-full h-12 rounded-lg" />
              </div>
              <Skeleton className="w-full h-11 rounded-lg" />
            </div>
          ))}
        </div>
      ) : catalystsError || linkedError ? (
        <div className="flex flex-col items-center justify-center py-20 bg-red-50/30 rounded-lg border-2 border-dashed border-red-100 dark:bg-(--card-color) dark:border-(--card-border-color)">
          <div className="p-4 bg-red-50 rounded-lg text-red-400 dark:text-red-800 mb-4 dark:bg-red-900/20">
            <ShoppingBag size={48} />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t("error_fetching_catalogues")}</h3>
          <p className="text-gray-500 max-w-xs text-center mt-2">{t("error_fetching_catalogues_desc")}</p>
          <Button
            variant="outline"
            onClick={() => {
              refetchCatalogs();
              refetchLinked();
            }}
            className="mt-6 px-4.5 py-5"
          >
            {t("try_again")}
          </Button>
        </div>
      ) : filteredCatalogs.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
          {filteredCatalogs.map((catalog: AvailableCatalogue) => {
            const isLinked = linkedCatalogIds.has(catalog._id);
            return (
              <Card key={catalog._id} className={`group relative overflow-hidden transition-all duration-300 border shadow-sm hover:shadow-lg rounded-lg ${isLinked ? "border-primary/20 bg-primary/2 dark:bg-primary/5" : "border-slate-100 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) hover:border-primary/30"}`}>
                <CardHeader className="p-5 pb-0">
                  <div className="flex justify-between items-start mb-4">
                    <div className={`p-3 rounded-lg transition-colors duration-300 ${isLinked ? "bg-primary text-white shadow-lg shadow-primary/20" : "bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white"}`}>
                      <ShoppingBag size={22} className="transition-transform group-hover:scale-110" />
                    </div>
                    {isLinked && (
                      <Badge className="bg-light-primary text-primary border-none px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider dark:bg-primary-darker/20 dark:text-primary">
                        <CheckCircle2 size={12} className="mr-1.5" /> {t("linked")}
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-lg font-bold text-slate-900 dark:text-amber-50 group-hover:text-primary transition-colors leading-tight truncate pr-2" title={catalog.name}>
                    {catalog.name}
                  </CardTitle>
                </CardHeader>

                <CardContent className="p-5 pt-3 space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t("catalog_id_label")}</span>
                      <span className="text-[11px] font-mono text-slate-500 bg-slate-100 dark:bg-(--dark-body) dark:text-gray-500 px-2 py-0.5 rounded-md">{catalog.catalog_id}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-(--table-hover) rounded-lg border border-slate-100/50 dark:border-none">
                    <div className="p-1.5 bg-white dark:bg-(--dark-body) rounded-lg shadow-sm">
                      <Package size={14} className="text-slate-400 dark:text-primary" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-200">{catalog.product_count}</span>
                      <span className="text-[10px] text-slate-500 font-medium uppercase tracking-tight">{t("products_available")}</span>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="p-5 pt-0 gap-2">
                  <Can permission="update.ecommerce_catalogs">
                    <Button
                      variant="outline"
                      title={t("remove_catalogue_hint", "Removes it from Wapzio only — Commerce Manager is untouched")}
                      onClick={() => setRemoveCatalogId(catalog._id)}
                      className="h-11 w-11 shrink-0 rounded-lg border-slate-200 p-0 text-slate-400 transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-500 active:scale-[0.98] dark:border-none"
                    >
                      <Trash2 size={17} />
                    </Button>
                  </Can>
                  <Can permission="update.ecommerce_catalogs">
                    <Button variant={isLinked ? "secondary" : "outline"} className={`w-full h-11 gap-2.5 rounded-lg font-semibold transition-all duration-300 ${isLinked ? "bg-slate-100 dark:bg-(--table-hover) dark:text-gray-400 text-slate-400 cursor-default border-none hover:bg-slate-100" : "border-slate-200 dark:border-none hover:bg-primary hover:text-white hover:border-primary active:scale-[0.98]"}`} onClick={() => !isLinked && setLinkCatalogId(catalog._id)} disabled={isLinked}>
                      {isLinked ? (
                        <>
                          <CheckCircle2 size={18} />
                          {t("linked_to_waba")}
                        </>
                      ) : (
                        <>
                          <Link2 size={18} className="group-hover:-rotate-45 transition-transform" />
                          {t("link_this_catalog")}
                        </>
                      )}
                    </Button>
                  </Can>
                  {!isLinked && (
                    <Can permission="!update.ecommerce_catalogs">
                      <div className="w-full text-center text-xs text-gray-400 italic">{t("no_permission_link")}</div>
                    </Can>
                  )}
                  {isLinked && (
                    <Can permission="!update.ecommerce_catalogs">
                      <div className="w-full text-center text-xs text-primary font-bold">{t("linked")}</div>
                    </Can>
                  )}
                </CardFooter>

                <div className="absolute inset-0 pointer-events-none border-2 border-primary/0 group-hover:border-primary/10 rounded-lg transition-all duration-300" />
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 bg-gray-50/50 rounded-lg border-2 border-dashed border-gray-100 dark:bg-(--card-color) dark:border-(--card-border-color)">
          <div className="p-4 bg-gray-100 rounded-full text-gray-400 mb-4 dark:bg-(--dark-body)">
            <ShoppingBag size={48} className="text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{searchTerm ? t("no_results_for", { searchTerm }) : t("catalogues_title")}</h3>
          <p className="text-gray-500 max-w-xs text-center mt-2">{searchTerm ? t("no_results_for_desc") : t("no_catalogues_desc")}</p>
          {searchTerm && (
            <Button variant="ghost" className="mt-4 text-primary font-bold" onClick={() => setSearchTerm("")}>
              {t("clear_search")}
            </Button>
          )}
        </div>
      )}

      <ConfirmModal
        isOpen={!!removeCatalogId}
        onClose={() => setRemoveCatalogId(null)}
        onConfirm={handleRemoveCatalog}
        isLoading={isRemoving}
        title={t("remove_catalogue_title", "Remove this catalogue?")}
        subtitle={t("remove_catalogue_desc", "It is removed from Wapzio along with its products. Your Meta Commerce Manager catalogue is not touched, and a sync brings it back.")}
        confirmText={t("remove", "Remove")}
        variant="danger"
      />

      <ConfirmModal isOpen={!!linkCatalogId} onClose={() => setLinkCatalogId(null)} onConfirm={handleLink} isLoading={isLinking} title={t("link_catalogue_title")} subtitle={t("link_catalogue_desc")} confirmText={t("confirm_link")} variant="primary" />
    </div>
  );
};

export default CataloguePage;
