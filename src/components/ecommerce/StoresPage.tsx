/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { BookOpen, Code2, RefreshCw, ShoppingBag, Store as StoreIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import Can from "@/src/components/shared/Can";
import { Button } from "@/src/elements/ui/button";
import {
  useDeleteEcommerceStoreMutation,
  useGetEcommerceStoresQuery,
  useResyncStoreWebhooksMutation,
  useRotateStoreIngestTokenMutation,
  useTestEcommerceStoreMutation,
} from "@/src/redux/api/ecommerceStoreApi";
import CommonHeader from "@/src/shared/CommonHeader";
import ConfirmModal from "@/src/shared/ConfirmModal";
import type { EcommercePlatform, EcommerceStore } from "@/src/types/ecommerce";

import StoreFormModal from "./StoreFormModal";
import StoreCard, { type StoreAction } from "./stores/StoreCard";
import { relativeTime } from "./stores/storeHealth";

/** The help-centre category holding one guide per platform. */
const STORE_SETUP_GUIDE = "/help_center/commerce-connect-store";

const PLATFORM_CHOICES: {
  platform: EcommercePlatform;
  title: string;
  description: string;
  icon: typeof ShoppingBag;
  tile: string;
}[] = [
  {
    platform: "shopify",
    title: "Shopify",
    description: "Paste your Admin API token. Wapzio registers the webhooks for you.",
    icon: ShoppingBag,
    tile: "bg-[#95BF47]/15 text-[#5E8E3E] dark:bg-[#95BF47]/20 dark:text-[#A6D05A]",
  },
  {
    platform: "woocommerce",
    title: "WooCommerce",
    description: "Install the Wapzio Connect plugin. It arrives already configured for your store.",
    icon: StoreIcon,
    tile: "bg-[#7F54B3]/12 text-[#7F54B3] dark:bg-[#7F54B3]/25 dark:text-[#C3A6F0]",
  },
  {
    platform: "custom",
    title: "Custom store",
    description: "Any other platform. Your developer posts carts and orders to a URL we give you.",
    icon: Code2,
    tile: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  },
];

const LoadingRows = () => (
  <div className="space-y-4" aria-busy="true" aria-label="Loading stores">
    {[0, 1].map((i) => (
      <div
        key={i}
        className="overflow-hidden rounded-xl border border-slate-200/80 bg-white dark:border-(--card-border-color) dark:bg-(--card-color)"
      >
        <div className="flex items-center gap-4 p-5">
          <div className="h-12 w-12 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-48 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-3 w-64 max-w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
          </div>
        </div>
        <div className="h-16 border-t border-slate-200/80 bg-slate-50/60 dark:border-(--card-border-color) dark:bg-(--page-body-bg)" />
      </div>
    ))}
  </div>
);

const StoresPage = () => {
  const { data, isLoading, isFetching, refetch } = useGetEcommerceStoresQuery();

  const [testStore] = useTestEcommerceStoreMutation();
  const [resyncWebhooks] = useResyncStoreWebhooksMutation();
  const [rotateToken, { isLoading: isRotating }] = useRotateStoreIngestTokenMutation();
  const [deleteStore, { isLoading: isDeleting }] = useDeleteEcommerceStoreMutation();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStore, setEditingStore] = useState<EcommerceStore | null>(null);
  const [newStorePlatform, setNewStorePlatform] = useState<EcommercePlatform>("shopify");
  const [storeToDelete, setStoreToDelete] = useState<EcommerceStore | null>(null);
  const [storeToRotate, setStoreToRotate] = useState<EcommerceStore | null>(null);
  // Which card is mid-action, and which action, so only that button spins.
  const [busy, setBusy] = useState<{ id: string; action: StoreAction } | null>(null);

  const stores = data?.data?.stores || [];
  const connected = stores.filter((store) => store.status === "connected").length;

  const openAddStore = (platform: EcommercePlatform = "shopify") => {
    setEditingStore(null);
    setNewStorePlatform(platform);
    setIsFormOpen(true);
  };

  const run = async (store: EcommerceStore, action: StoreAction, call: () => Promise<any>, fallback: string) => {
    setBusy({ id: store._id, action });
    try {
      const result = await call();
      let message = result?.data?.message || result?.message || fallback;
      // The API sends "Last payload received" with a raw timestamp, so the time is
      // rendered here in the viewer's own terms.
      if (result?.data?.last_event_at) {
        message = `${message} ${relativeTime(result.data.last_event_at).toLowerCase()}`;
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
      setBusy(null);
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

  const handleRotate = async () => {
    if (!storeToRotate) return;
    const store = storeToRotate;
    setStoreToRotate(null);
    await run(store, "rotate", () => rotateToken(store._id).unwrap(), "Could not rotate the token");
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
          <div className="flex items-center gap-2">
            {/* The per-platform setup guides. Opened in a tab of their own because
                a merchant reads them while filling in this screen's form. */}
            <a href={STORE_SETUP_GUIDE} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="h-12 gap-2">
                <BookOpen size={16} />
                Setup guide
              </Button>
            </a>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching} className="h-12 gap-2">
              <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
              Refresh
            </Button>
          </div>
        }
        onAddClick={() => openAddStore()}
        addLabel="Add Store"
        addPermission="create.ecommerce_stores"
      />

      {isLoading ? (
        <LoadingRows />
      ) : stores.length === 0 ? (
        <div className="rounded-xl border border-slate-200/80 bg-white px-6 py-10 dark:border-(--card-border-color) dark:bg-(--card-color) sm:px-10">
          <div className="mx-auto max-w-xl text-center">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Connect your first store</h3>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-gray-400">
              Abandoned carts and orders start arriving as soon as a store is connected, so Wapzio can recover carts and
              keep shoppers updated on WhatsApp.
            </p>
            <a
              href={STORE_SETUP_GUIDE}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              <BookOpen size={15} />
              Read the step-by-step setup guide
            </a>
          </div>

          <div className="mx-auto mt-8 grid max-w-4xl gap-4 md:grid-cols-3">
            {PLATFORM_CHOICES.map((choice) => {
              const Icon = choice.icon;
              return (
                <div
                  key={choice.platform}
                  className="flex flex-col rounded-xl border border-slate-200/80 p-5 dark:border-(--card-border-color)"
                >
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${choice.tile}`}>
                    <Icon size={20} />
                  </div>
                  <h4 className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">{choice.title}</h4>
                  <p className="mt-1 flex-1 text-xs leading-relaxed text-slate-500 dark:text-gray-400">{choice.description}</p>
                  <Can permission="create.ecommerce_stores">
                    <Button variant="outline" size="sm" className="mt-4 h-9" onClick={() => openAddStore(choice.platform)}>
                      Connect {choice.title}
                    </Button>
                  </Can>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-slate-500 dark:text-gray-400">
            {stores.length} {stores.length === 1 ? "store" : "stores"}
            <span className="mx-1.5 text-slate-300 dark:text-gray-600">·</span>
            {connected} connected
          </p>

          {stores.map((store) => (
            <StoreCard
              key={store._id}
              store={store}
              busyAction={busy?.id === store._id ? busy.action : null}
              onTest={() => run(store, "test", () => testStore(store._id).unwrap(), "Connection test failed")}
              onResync={() => run(store, "resync", () => resyncWebhooks(store._id).unwrap(), "Could not re-sync webhooks")}
              onRotate={() => setStoreToRotate(store)}
              onEdit={() => {
                setEditingStore(store);
                setIsFormOpen(true);
              }}
              onDelete={() => setStoreToDelete(store)}
            />
          ))}
        </div>
      )}

      <StoreFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingStore(null);
        }}
        store={editingStore}
        defaultPlatform={newStorePlatform}
      />

      <ConfirmModal
        isOpen={!!storeToRotate}
        onClose={() => setStoreToRotate(null)}
        onConfirm={handleRotate}
        title="Rotate this store's token?"
        subtitle={
          storeToRotate?.platform === "woocommerce"
            ? `${storeToRotate?.name} stops sending carts and orders until you download the plugin again and upload it to WordPress. The old token and signing secret stop working immediately.`
            : storeToRotate?.platform === "shopify"
              ? `The ingest URL used by third-party checkouts for ${storeToRotate?.name} changes, and the old one stops working immediately. Shopify's own webhooks are not affected.`
              : `${storeToRotate?.name} stops sending carts and orders until its developer updates the ingest URL and signing secret. The old ones stop working immediately.`
        }
        confirmText="Rotate token"
        variant="warning"
        isLoading={isRotating}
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
