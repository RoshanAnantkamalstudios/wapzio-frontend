"use client";

import { CheckCircle2, Copy, Download, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import Can from "@/src/components/shared/Can";
import { Button } from "@/src/elements/ui/button";
import type { EcommerceStore } from "@/src/types/ecommerce";

import StoreSigningPanel from "../StoreSigningPanel";
import { SHOPIFY_WEBHOOK_COUNT, WOO_PLUGIN_SIGNING_VERSION, versionAtLeast } from "./storeHealth";

export const copyText = async (value: string, label: string) => {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(`${label} copied`);
  } catch {
    toast.error("Could not copy — select the text and copy it by hand");
  }
};

/** One setting: what it is on the left, the value or control on the right. */
export const DetailRow = ({
  title,
  description,
  children,
}: {
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
}) => (
  <div className="grid gap-3 py-4 first:pt-0 last:pb-0 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:gap-8">
    <div>
      <h4 className="text-sm font-semibold text-slate-800 dark:text-gray-100">{title}</h4>
      {description && <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-gray-400">{description}</p>}
    </div>
    <div className="min-w-0">{children}</div>
  </div>
);

/** A long value on one line, with a copy button, instead of a wrapped wall of characters. */
export const CopyField = ({ value, label }: { value: string; label: string }) => (
  <div className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-(--card-border-color) dark:bg-(--page-body-bg)">
    <code className="min-w-0 flex-1 truncate font-mono text-xs text-slate-700 dark:text-gray-300" title={value}>
      {value}
    </code>
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="h-7 shrink-0 gap-1.5 px-2 text-xs"
      onClick={() => copyText(value, label)}
    >
      <Copy size={13} /> Copy
    </Button>
  </div>
);

const Step = ({ n, children }: { n: number; children: React.ReactNode }) => (
  <li className="flex gap-3">
    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">
      {n}
    </span>
    <span className="text-sm text-slate-600 dark:text-gray-300">{children}</span>
  </li>
);

interface StoreConnectionDetailsProps {
  store: EcommerceStore;
  onResync: () => void;
  isResyncing: boolean;
}

const StoreConnectionDetails = ({ store, onResync, isResyncing }: StoreConnectionDetailsProps) => {
  const ingestUrl = store.custom?.ingest_url || "";

  if (store.platform === "shopify") {
    const count = store.shopify?.webhooks?.length || 0;

    return (
      <div className="divide-y divide-slate-200/70 dark:divide-(--card-border-color)">
        <DetailRow
          title="Shopify webhooks"
          description="Wapzio registers these on your shop so carts and orders arrive on their own."
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-sm text-slate-700 dark:text-gray-200">
              {count >= SHOPIFY_WEBHOOK_COUNT && <CheckCircle2 size={15} className="text-emerald-600" />}
              {count} of {SHOPIFY_WEBHOOK_COUNT} registered
            </span>
            <Can permission="update.ecommerce_stores">
              <Button variant="outline" size="sm" className="h-8 gap-1.5" disabled={isResyncing} onClick={onResync}>
                {isResyncing ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                Re-sync
              </Button>
            </Can>
          </div>
          {store.shopify?.webhook_address && (
            <p className="mt-2 truncate text-xs text-slate-400" title={store.shopify.webhook_address}>
              Delivered to {store.shopify.webhook_address}
            </p>
          )}
        </DetailRow>

        {ingestUrl && (
          <DetailRow
            title="Third-party checkout"
            description={
              store.checkout_platform === "native"
                ? "Only needed if checkout moves to GoKwik, Shiprocket or similar — their carts never reach Shopify's webhooks."
                : "Your checkout provider owns the cart, so it must post carts here."
            }
          >
            <CopyField value={ingestUrl} label="Ingest URL" />
          </DetailRow>
        )}
      </div>
    );
  }

  if (store.platform === "woocommerce") {
    const version = store.woocommerce?.plugin_version;
    const upToDate = !!version && versionAtLeast(version, WOO_PLUGIN_SIGNING_VERSION);

    return (
      <div className="divide-y divide-slate-200/70 dark:divide-(--card-border-color)">
        <DetailRow
          title="Wapzio Connect plugin"
          description="Sends carts and orders from WordPress. The download already contains this store's connection details."
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm text-slate-700 dark:text-gray-200">
                {version ? (
                  <span className="inline-flex items-center gap-1.5">
                    {upToDate && <CheckCircle2 size={15} className="text-emerald-600" />}v{version} installed
                  </span>
                ) : (
                  "Not installed yet"
                )}
              </span>
              <Can permission="update.ecommerce_stores">
                <a href={`/api/ecommerce/stores/${store._id}/woocommerce-plugin`}>
                  <Button size="sm" className="h-8 gap-1.5">
                    <Download size={14} /> {version && !upToDate ? "Download update" : "Download plugin"}
                  </Button>
                </a>
              </Can>
            </div>
            <ol className="space-y-2">
              <Step n={1}>WordPress → Plugins → Add New → Upload Plugin → choose the zip → Install → Activate.</Step>
              <Step n={2}>
                WooCommerce → Wapzio Connect → <strong className="font-semibold">Save &amp; test connection</strong>.
              </Step>
              <Step n={3}>Make the checkout phone field required, or carts arrive with no number to message.</Step>
            </ol>
          </div>
        </DetailRow>

        <DetailRow title="Request signing" description="Wapzio Connect 1.1.0 and later sign every request automatically.">
          <StoreSigningPanel store={store} />
        </DetailRow>

        {ingestUrl && (
          <DetailRow title="Ingest URL" description="Already inside the plugin. Shown for troubleshooting.">
            <CopyField value={ingestUrl} label="Ingest URL" />
          </DetailRow>
        )}
      </div>
    );
  }

  return (
    <div className="divide-y divide-slate-200/70 dark:divide-(--card-border-color)">
      <DetailRow
        title="Ingest URL"
        description="Your store's server posts carts and orders here. Treat it like a password."
      >
        {ingestUrl ? <CopyField value={ingestUrl} label="Ingest URL" /> : <p className="text-sm text-slate-500">Not issued yet.</p>}
      </DetailRow>

      <DetailRow
        title="Request signing"
        description="Sign each request with the store's secret, so a leaked URL alone cannot post carts."
      >
        <StoreSigningPanel store={store} />
      </DetailRow>
    </div>
  );
};

export default StoreConnectionDetails;
