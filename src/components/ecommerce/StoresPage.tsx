/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import Can from "@/src/components/shared/Can";
import {
  useDeleteEcommerceStoreMutation,
  useGetEcommerceStoresQuery,
  useResyncStoreWebhooksMutation,
  useRotateStoreIngestTokenMutation,
  useTestEcommerceStoreMutation,
} from "@/src/redux/api/ecommerceStoreApi";
import CommonHeader from "@/src/shared/CommonHeader";
import ConfirmModal from "@/src/shared/ConfirmModal";
import { PLATFORM_LABELS, type EcommerceStore } from "@/src/types/ecommerce";
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  Edit2,
  Loader2,
  Plug,
  RefreshCw,
  RotateCw,
  Store as StoreIcon,
  Trash2,
  Unplug,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import StoreFormModal from "./StoreFormModal";
import StoreSigningPanel from "./StoreSigningPanel";

const copy = async (value: string, label: string) => {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(`${label} copied`);
  } catch {
    toast.error("Could not copy — select the text and copy it by hand");
  }
};

const StatusChip = ({ store }: { store: EcommerceStore }) => {
  if (store.status === "connected") {
    return (
      <Badge className="gap-1 bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900">
        <CheckCircle2 size={12} /> Connected
      </Badge>
    );
  }
  if (store.status === "error") {
    return (
      <Badge className="gap-1 bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900">
        <AlertTriangle size={12} /> Error
      </Badge>
    );
  }
  return (
    <Badge className="gap-1 bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
      <Unplug size={12} /> Disconnected
    </Badge>
  );
};

const StoresPage = () => {
  const { data, isLoading, isFetching, refetch } = useGetEcommerceStoresQuery();

  const [testStore, { isLoading: isTesting }] = useTestEcommerceStoreMutation();
  const [resyncWebhooks, { isLoading: isResyncing }] = useResyncStoreWebhooksMutation();
  const [rotateToken, { isLoading: isRotating }] = useRotateStoreIngestTokenMutation();
  const [deleteStore, { isLoading: isDeleting }] = useDeleteEcommerceStoreMutation();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStore, setEditingStore] = useState<EcommerceStore | null>(null);
  const [storeToDelete, setStoreToDelete] = useState<EcommerceStore | null>(null);
  // Which card is mid-action, so only that card's buttons spin.
  const [busyId, setBusyId] = useState<string | null>(null);

  const stores = data?.data?.stores || [];

  const run = async (id: string, action: () => Promise<any>, fallback: string) => {
    setBusyId(id);
    try {
      const result = await action();
      let message = result?.data?.message || result?.message || fallback;

      // The API sends the timestamp raw, so it reads in the viewer's timezone
      // rather than as a UTC string they have to convert in their head.
      if (result?.data?.last_event_at) {
        message = `${message} ${new Date(result.data.last_event_at).toLocaleString()}`;
      }
      // A test that answers "this is broken" is still a successful call; the
      // verdict lives in data.ok, not in whether the request threw.
      if (result?.data && "ok" in result.data && result.data.ok === false) {
        toast.error(message);
      } else {
        toast.success(message);
      }
    } catch (error: any) {
      toast.error(error?.data?.message || error?.data?.error || fallback);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!storeToDelete) return;
    try {
      const result = await deleteStore(storeToDelete._id).unwrap();
      toast.success(result?.message || "Store disconnected");
      setStoreToDelete(null);
    } catch (error: any) {
      toast.error(error?.data?.message || "Could not disconnect the store");
    }
  };

  return (
    <>
      <CommonHeader
        title="Stores"
        description="Connect the online stores whose carts and orders should reach WhatsApp."
        // Refresh sits beside Add Store rather than going through `onRefresh`,
        // which renders CommonHeader's whole search/filter row — an empty panel
        // on a screen with no search.
        rightContent={
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching} className="h-12">
            <RefreshCw size={16} className={`mr-2 ${isFetching ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        }
        onAddClick={() => {
          setEditingStore(null);
          setIsFormOpen(true);
        }}
        addLabel="Add Store"
        addPermission="create.ecommerce_stores"
      />

      {isLoading ? (
        <div className="flex items-center justify-center rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) py-20">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : stores.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-12 text-center">
          <StoreIcon className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-4 text-lg font-semibold text-primary">No stores connected</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500 dark:text-gray-400">
            Connect Shopify, WooCommerce, or any other store. Abandoned carts and orders start flowing in
            from whichever you add.
          </p>
          <Can permission="create.ecommerce_stores">
            <Button
              className="mt-6"
              onClick={() => {
                setEditingStore(null);
                setIsFormOpen(true);
              }}
            >
              <Plug size={16} className="mr-2" /> Add your first store
            </Button>
          </Can>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {stores.map((store) => {
            const isBusy = busyId === store._id && (isTesting || isResyncing || isRotating);

            return (
              <div
                key={store._id}
                className="rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate text-base font-bold text-primary">{store.name}</h3>
                      <StatusChip store={store} />
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-gray-400">
                      {PLATFORM_LABELS[store.platform]}
                      {store.shopify?.shop_domain ? ` · ${store.shopify.shop_domain}` : ""}
                      {store.woocommerce?.base_url ? ` · ${store.woocommerce.base_url}` : ""}
                      {store.currency ? ` · ${store.currency}` : ""}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <Can permission="update.ecommerce_stores">
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Edit"
                        onClick={() => {
                          setEditingStore(store);
                          setIsFormOpen(true);
                        }}
                      >
                        <Edit2 size={16} />
                      </Button>
                    </Can>
                    <Can permission="delete.ecommerce_stores">
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Disconnect"
                        className="text-red-500 hover:text-red-600"
                        onClick={() => setStoreToDelete(store)}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </Can>
                  </div>
                </div>

                {store.last_error && (
                  <p className="mt-3 rounded-lg bg-red-50 dark:bg-red-950/30 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                    {store.last_error}
                  </p>
                )}

                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="block text-[11px] uppercase tracking-wider text-slate-400">Last event</span>
                    <span className="text-slate-700 dark:text-gray-300">
                      {store.last_event_at ? new Date(store.last_event_at).toLocaleString() : "Never"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] uppercase tracking-wider text-slate-400">Checkout</span>
                    <span className="text-slate-700 dark:text-gray-300">{store.checkout_platform}</span>
                  </div>
                </div>

                {store.platform === "shopify" && (
                  <div className="mt-3">
                    <span className="block text-[11px] uppercase tracking-wider text-slate-400">
                      Webhooks registered
                    </span>
                    <span className="text-xs text-slate-700 dark:text-gray-300">
                      {store.shopify.webhooks.length} of 6
                      {store.shopify.webhooks.length < 6 && " — re-sync to register the rest"}
                    </span>
                  </div>
                )}

                {store.platform === "woocommerce" && (
                  <div className="mt-4 rounded-lg border border-primary/20 bg-primary/5 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                        Wapzio Connect plugin
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-gray-400">
                        {store.woocommerce?.plugin_version
                          ? `v${store.woocommerce.plugin_version} connected`
                          : "Not installed yet"}
                      </span>
                    </div>
                    <ol className="mt-2 list-decimal space-y-1 pl-4 text-[11px] text-slate-600 dark:text-gray-300">
                      <li>Download the plugin. This store&apos;s connection details are already inside.</li>
                      <li>WordPress admin → Plugins → Add New → Upload Plugin → choose the zip → Install → Activate.</li>
                      <li>
                        WooCommerce → Wapzio Connect → <strong>Save &amp; test connection</strong>. This card turns
                        Connected.
                      </li>
                    </ol>
                    <p className="mt-2 text-[11px] text-slate-400">
                      Make the checkout phone field required, or carts arrive with no number to message. After Rotate
                      token, download and upload the plugin again.
                    </p>
                    <Can permission="update.ecommerce_stores">
                      <a href={`/api/ecommerce/stores/${store._id}/woocommerce-plugin`} className="mt-3 inline-block">
                        <Button size="sm">
                          <Download size={14} className="mr-1.5" /> Download plugin
                        </Button>
                      </a>
                    </Can>
                  </div>
                )}

                {store.custom?.ingest_url && (
                  <div className="mt-4 rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-slate-50/60 dark:bg-(--table-hover) p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Ingest URL
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 gap-1 px-2 text-[11px]"
                        onClick={() => copy(store.custom.ingest_url as string, "Ingest URL")}
                      >
                        <Copy size={11} /> Copy
                      </Button>
                    </div>
                    <code className="mt-1 block break-all text-[11px] text-slate-600 dark:text-gray-300">
                      {store.custom.ingest_url}
                    </code>
                    <p className="mt-2 text-[11px] text-slate-400">
                      POST carts and orders here from your store&apos;s server. Anyone holding this URL alone can post
                      carts for this store — sign your requests below, and rotate the token if it leaks.
                    </p>

                    {/* Shopify stores are verified by Shopify's own HMAC; their ingest URL
                        only serves third-party checkouts, which cannot sign. */}
                    {store.platform !== "shopify" && <StoreSigningPanel store={store} />}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isBusy}
                    onClick={() => run(store._id, () => testStore(store._id).unwrap(), "Connection test failed")}
                  >
                    {isBusy && isTesting ? (
                      <Loader2 size={14} className="mr-1.5 animate-spin" />
                    ) : (
                      <Plug size={14} className="mr-1.5" />
                    )}
                    Test connection
                  </Button>

                  {store.platform === "shopify" && (
                    <Can permission="update.ecommerce_stores">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={isBusy}
                        onClick={() =>
                          run(store._id, () => resyncWebhooks(store._id).unwrap(), "Could not re-sync webhooks")
                        }
                      >
                        {isBusy && isResyncing ? (
                          <Loader2 size={14} className="mr-1.5 animate-spin" />
                        ) : (
                          <RefreshCw size={14} className="mr-1.5" />
                        )}
                        Re-sync webhooks
                      </Button>
                    </Can>
                  )}

                  <Can permission="update.ecommerce_stores">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isBusy}
                      onClick={() =>
                        run(store._id, () => rotateToken(store._id).unwrap(), "Could not rotate the token")
                      }
                    >
                      {isBusy && isRotating ? (
                        <Loader2 size={14} className="mr-1.5 animate-spin" />
                      ) : (
                        <RotateCw size={14} className="mr-1.5" />
                      )}
                      Rotate token
                    </Button>
                  </Can>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <StoreFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingStore(null);
        }}
        store={editingStore}
      />

      <ConfirmModal
        isOpen={!!storeToDelete}
        onClose={() => setStoreToDelete(null)}
        onConfirm={handleDelete}
        title="Disconnect store"
        subtitle={
          storeToDelete?.platform === "shopify"
            ? `Disconnect ${storeToDelete?.name}? Its Shopify webhooks are removed and no further carts are captured. Carts already captured are kept.`
            : `Disconnect ${storeToDelete?.name}? Its ingest URL stops working and no further carts are captured. Carts already captured are kept.`
        }
        confirmText="Disconnect"
        isLoading={isDeleting}
      />
    </>
  );
};

export default StoresPage;
