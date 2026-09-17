"use client";

import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Code2,
  Download,
  Edit2,
  Loader2,
  MoreHorizontal,
  Plug,
  RefreshCw,
  RotateCw,
  ShoppingBag,
  Store as StoreIcon,
  Trash2,
  XCircle,
} from "lucide-react";
import { useState } from "react";

import Can from "@/src/components/shared/Can";
import { Button } from "@/src/elements/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/src/elements/ui/dropdown-menu";
import { cn } from "@/src/lib/utils";
import { CHECKOUT_PLATFORM_LABELS, PLATFORM_LABELS, type EcommerceStore } from "@/src/types/ecommerce";

import StoreConnectionDetails from "./StoreConnectionDetails";
import {
  attentionItems,
  integrationFact,
  relativeTime,
  storeAddress,
  storeStatus,
  type AttentionAction,
  type StatusTone,
} from "./storeHealth";

export type StoreAction = "test" | "resync" | "rotate";

const PLATFORM_STYLE = {
  shopify: { icon: ShoppingBag, tile: "bg-[#95BF47]/15 text-[#5E8E3E] dark:bg-[#95BF47]/20 dark:text-[#A6D05A]" },
  woocommerce: { icon: StoreIcon, tile: "bg-[#7F54B3]/12 text-[#7F54B3] dark:bg-[#7F54B3]/25 dark:text-[#C3A6F0]" },
  custom: { icon: Code2, tile: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300" },
} as const;

const STATUS_STYLE: Record<StatusTone, { dot: string; pill: string }> = {
  good: { dot: "bg-emerald-500", pill: "bg-emerald-50 text-emerald-700 ring-emerald-600/15 dark:bg-emerald-500/10 dark:text-emerald-300" },
  waiting: { dot: "bg-amber-500", pill: "bg-amber-50 text-amber-700 ring-amber-600/15 dark:bg-amber-500/10 dark:text-amber-300" },
  bad: { dot: "bg-red-500", pill: "bg-red-50 text-red-700 ring-red-600/15 dark:bg-red-500/10 dark:text-red-300" },
  off: { dot: "bg-slate-400", pill: "bg-slate-100 text-slate-600 ring-slate-500/15 dark:bg-slate-800 dark:text-slate-300" },
};

const FACT_TONE = {
  good: "text-emerald-700 dark:text-emerald-400",
  warn: "text-amber-700 dark:text-amber-400",
  bad: "text-red-700 dark:text-red-400",
  neutral: "text-slate-800 dark:text-gray-100",
};

const Fact = ({ label, value, title, tone = "neutral" }: { label: string; value: string; title?: string; tone?: keyof typeof FACT_TONE }) => (
  <div className="min-w-0 bg-white px-5 py-3.5 dark:bg-(--card-color)">
    <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-gray-500">{label}</dt>
    <dd className={cn("mt-1 flex items-center gap-1.5 truncate text-sm font-semibold", FACT_TONE[tone])} title={title}>
      {tone === "good" && <CheckCircle2 size={14} className="shrink-0" />}
      {(tone === "warn" || tone === "bad") && <AlertTriangle size={14} className="shrink-0" />}
      <span className="truncate">{value}</span>
    </dd>
  </div>
);

interface StoreCardProps {
  store: EcommerceStore;
  busyAction: StoreAction | null;
  onTest: () => void;
  onResync: () => void;
  onRotate: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const StoreCard = ({ store, busyAction, onTest, onResync, onRotate, onEdit, onDelete }: StoreCardProps) => {
  const status = storeStatus(store);
  const attention = attentionItems(store);
  const integration = integrationFact(store);
  const address = storeAddress(store);
  const platform = PLATFORM_STYLE[store.platform] || PLATFORM_STYLE.custom;
  const PlatformIcon = platform.icon;

  // A store that has never sent anything still needs setting up, so its details
  // start open; a working store keeps them tucked away.
  const [open, setOpen] = useState(!store.last_event_at && store.platform !== "shopify");

  const runAttention = (action?: AttentionAction) => {
    if (action === "resync") onResync();
    else if (action === "edit") onEdit();
    else if (action === "details") setOpen(true);
    else if (action === "download_plugin") window.location.assign(`/api/ecommerce/stores/${store._id}/woocommerce-plugin`);
  };

  return (
    <article className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs transition-shadow hover:shadow-sm dark:border-(--card-border-color) dark:bg-(--card-color)">
      {/* Identity and actions */}
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-xl", platform.tile)}>
            <PlatformIcon size={22} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-base font-semibold text-slate-900 dark:text-white">{store.name}</h3>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
                  STATUS_STYLE[status.tone].pill,
                )}
              >
                <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_STYLE[status.tone].dot)} />
                {status.label}
              </span>
            </div>
            <p className="mt-0.5 truncate text-sm text-slate-500 dark:text-gray-400">
              {PLATFORM_LABELS[store.platform]}
              {address && <span className="text-slate-400 dark:text-gray-500"> · {address}</span>}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button variant="outline" size="sm" className="h-9 gap-1.5" disabled={busyAction !== null} onClick={onTest}>
            {busyAction === "test" ? <Loader2 size={15} className="animate-spin" /> : <Plug size={15} />}
            Test connection
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="h-9 w-9" aria-label={`More actions for ${store.name}`}>
                <MoreHorizontal size={17} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <Can permission="update.ecommerce_stores">
                <DropdownMenuItem className="gap-2" onSelect={onEdit}>
                  <Edit2 size={15} /> Edit store
                </DropdownMenuItem>
                {store.platform === "shopify" && (
                  <DropdownMenuItem className="gap-2" disabled={busyAction !== null} onSelect={onResync}>
                    <RefreshCw size={15} /> Re-sync webhooks
                  </DropdownMenuItem>
                )}
                {store.platform === "woocommerce" && (
                  <DropdownMenuItem className="gap-2" asChild>
                    <a href={`/api/ecommerce/stores/${store._id}/woocommerce-plugin`}>
                      <Download size={15} /> Download plugin
                    </a>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem className="gap-2" disabled={busyAction !== null} onSelect={onRotate}>
                  <RotateCw size={15} /> Rotate token
                </DropdownMenuItem>
              </Can>
              <Can permission="delete.ecommerce_stores">
                <DropdownMenuSeparator />
                <DropdownMenuItem className="gap-2 text-red-600 focus:bg-red-50 focus:text-red-700 dark:focus:bg-red-500/10" onSelect={onDelete}>
                  <Trash2 size={15} /> Disconnect store
                </DropdownMenuItem>
              </Can>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Key facts */}
      <dl className="grid grid-cols-2 gap-px border-t border-slate-200/80 bg-slate-200/80 dark:border-(--card-border-color) dark:bg-(--card-border-color) lg:grid-cols-4">
        <Fact
          label="Last activity"
          value={relativeTime(store.last_event_at)}
          title={store.last_event_at ? new Date(store.last_event_at).toLocaleString() : undefined}
        />
        <Fact label="Currency" value={store.currency || "—"} />
        <Fact label="Checkout" value={CHECKOUT_PLATFORM_LABELS[store.checkout_platform] || store.checkout_platform} />
        <Fact label={integration.label} value={integration.value} tone={integration.tone} />
      </dl>

      {/* Only what needs doing */}
      {attention.length > 0 && (
        <div className="space-y-2 border-t border-slate-200/80 px-5 py-4 dark:border-(--card-border-color)">
          {attention.map((item) => (
            <div
              key={item.title}
              className={cn(
                "flex flex-col gap-3 rounded-lg border px-4 py-3 sm:flex-row sm:items-center sm:justify-between",
                item.tone === "bad"
                  ? "border-red-200 bg-red-50 dark:border-red-500/30 dark:bg-red-500/10"
                  : "border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10",
              )}
            >
              <div className="flex min-w-0 items-start gap-2.5">
                {item.tone === "bad" ? (
                  <XCircle size={17} className="mt-0.5 shrink-0 text-red-600 dark:text-red-400" />
                ) : (
                  <AlertTriangle size={17} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
                )}
                <div className="min-w-0">
                  <p className={cn("text-sm font-semibold", item.tone === "bad" ? "text-red-800 dark:text-red-300" : "text-amber-900 dark:text-amber-200")}>
                    {item.title}
                  </p>
                  <p className={cn("mt-0.5 break-words text-xs", item.tone === "bad" ? "text-red-700 dark:text-red-300/90" : "text-amber-800 dark:text-amber-200/80")}>
                    {item.body}
                  </p>
                </div>
              </div>
              {item.action && item.actionLabel && (
                <Can permission={item.action === "details" ? "view.ecommerce_stores" : "update.ecommerce_stores"}>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 shrink-0 bg-white dark:bg-(--card-color)"
                    disabled={item.action === "resync" && busyAction !== null}
                    onClick={() => runAttention(item.action)}
                  >
                    {item.action === "resync" && busyAction === "resync" && <Loader2 size={14} className="mr-1.5 animate-spin" />}
                    {item.actionLabel}
                  </Button>
                </Can>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Setup and security, out of the way until needed */}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between border-t border-slate-200/80 px-5 py-3 text-left text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-(--card-border-color) dark:text-gray-300 dark:hover:bg-(--table-hover)"
      >
        Connection details
        <ChevronDown size={17} className={cn("text-slate-400 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="border-t border-slate-200/80 bg-slate-50/70 px-5 py-5 dark:border-(--card-border-color) dark:bg-(--page-body-bg)">
          <StoreConnectionDetails store={store} onResync={onResync} isResyncing={busyAction === "resync"} />
        </div>
      )}
    </article>
  );
};

export default StoreCard;
