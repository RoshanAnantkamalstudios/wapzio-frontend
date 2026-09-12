/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/elements/ui/select";
import {
  useDeleteAbandonedCartMutation,
  useGetAbandonedCartsQuery,
  useGetCartSummaryQuery,
  type CartQuery,
} from "@/src/redux/api/abandonedCartApi";
import CommonHeader from "@/src/shared/CommonHeader";
import ConfirmModal from "@/src/shared/ConfirmModal";
import {
  CART_STATUS_LABELS,
  SKIP_REASON_LABELS,
  type AbandonedCart,
  type CartStatus,
} from "@/src/types/ecommerce";
import useDebounce from "@/src/utils/hooks/useDebounce";
import { Loader2, PhoneOff, RefreshCw, ShoppingCart, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import CartDetailDrawer from "./CartDetailDrawer";

const STATUS_STYLES: Record<CartStatus, string> = {
  open: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-900",
  scheduled: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-900",
  messaged: "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/40 dark:text-violet-300 dark:border-violet-900",
  recovered: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900",
  expired: "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  skipped: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900",
  failed: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900",
};

const money = (amount: number, currency: string) => {
  if (!currency) return (amount || 0).toFixed(2);
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount || 0);
  } catch {
    return `${currency} ${(amount || 0).toFixed(2)}`;
  }
};

const age = (iso: string) => {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

const Stat = ({ label, value, tone }: { label: string; value: string | number; tone?: string }) => (
  <div className="rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) px-4 py-3">
    <span className="block text-[11px] uppercase tracking-wider text-slate-400">{label}</span>
    <span className={`text-xl font-bold ${tone || "text-primary"}`}>{value}</span>
  </div>
);

const CartsPage = () => {
  const [page, setPage] = useState(1);
  const [storeId, setStoreId] = useState("all");
  const [status, setStatus] = useState("all");
  const [hasPhone, setHasPhone] = useState("all");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const [openCartId, setOpenCartId] = useState<string | null>(null);
  const [cartToDelete, setCartToDelete] = useState<AbandonedCart | null>(null);

  const filters: CartQuery = {
    page,
    limit: 20,
    store_id: storeId === "all" ? undefined : storeId,
    status: status === "all" ? undefined : status,
    has_phone: hasPhone === "all" ? undefined : hasPhone,
    search: debouncedSearch || undefined,
  };

  const { data, isLoading, isFetching, refetch } = useGetAbandonedCartsQuery(filters);
  const { data: summaryData } = useGetCartSummaryQuery(filters);
  const [deleteCart, { isLoading: isDeleting }] = useDeleteAbandonedCartMutation();

  const carts = data?.data?.carts || [];
  const stores = data?.data?.stores || [];
  const pagination = data?.data?.pagination;
  const summary = summaryData?.data;

  const handleDelete = async () => {
    if (!cartToDelete) return;
    try {
      await deleteCart(cartToDelete._id).unwrap();
      toast.success("Cart deleted");
      setCartToDelete(null);
    } catch (error: any) {
      toast.error(error?.data?.message || "Could not delete the cart");
    }
  };

  const resetToFirstPage = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setPage(1);
  };

  return (
    <>
      <CommonHeader
        title="Abandoned Carts"
        description="Every cart left behind on your store, and what Wapzio did about it."
        onSearch={resetToFirstPage(setSearch)}
        searchTerm={search}
        searchPlaceholder="Search phone, email, name or cart id..."
        rightContent={
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching} className="h-12">
            <RefreshCw size={16} className={`mr-2 ${isFetching ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        }
      />

      {summary && (
        <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Stat label="Captured" value={summary.captured} />
          <Stat label="With phone" value={summary.with_phone} />
          {/* Surfaced as loudly as the wins: carts with no phone are the real
              ceiling on recovery, and it is a checkout setting, not a bug. */}
          <Stat
            label="No phone"
            value={summary.without_phone}
            tone={summary.without_phone > 0 ? "text-amber-600" : "text-primary"}
          />
          <Stat label="Recovered" value={summary.recovered} tone="text-emerald-600" />
          {/* Not carts[0]: that makes the whole strip's currency depend on
              whichever cart happens to sort first, so one cart posted without a
              currency drops the symbol off the total. */}
          <Stat
            label="Cart value"
            value={money(summary.cart_value, carts.find((cart) => cart.currency)?.currency || "")}
          />
        </div>
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        <Select value={storeId} onValueChange={resetToFirstPage(setStoreId)}>
          <SelectTrigger className="h-10 w-48"><SelectValue placeholder="All stores" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All stores</SelectItem>
            {stores.map((store) => (
              <SelectItem key={store._id} value={store._id}>{store.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={status} onValueChange={resetToFirstPage(setStatus)}>
          <SelectTrigger className="h-10 w-44"><SelectValue placeholder="All statuses" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {(Object.keys(CART_STATUS_LABELS) as CartStatus[]).map((value) => (
              <SelectItem key={value} value={value}>{CART_STATUS_LABELS[value]}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={hasPhone} onValueChange={resetToFirstPage(setHasPhone)}>
          <SelectTrigger className="h-10 w-44"><SelectValue placeholder="Phone" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">With or without phone</SelectItem>
            <SelectItem value="true">Has phone</SelectItem>
            <SelectItem value="false">No phone</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) py-20">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : carts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-12 text-center">
          <ShoppingCart className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-4 text-lg font-semibold text-primary">No carts captured yet</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500 dark:text-gray-400">
            Carts appear here as soon as your store posts one. If a store is connected and this stays empty,
            check that its checkout actually fires cart events — a third-party checkout usually does not.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color)">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 dark:border-(--card-border-color) bg-slate-50/60 dark:bg-(--table-hover)">
                <tr className="text-left text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Items</th>
                  <th className="px-4 py-3 font-semibold">Value</th>
                  <th className="px-4 py-3 font-semibold">Store</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Last activity</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {carts.map((cart) => {
                  const name = [cart.first_name, cart.last_name].filter(Boolean).join(" ");
                  const store = typeof cart.store_id === "object" ? cart.store_id : null;

                  return (
                    <tr
                      key={cart._id}
                      onClick={() => setOpenCartId(cart._id)}
                      className="cursor-pointer border-b border-slate-100 dark:border-(--card-border-color) last:border-0 hover:bg-slate-50 dark:hover:bg-(--table-hover)"
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-800 dark:text-gray-200">{name || "Unknown"}</div>
                        {cart.phone_e164 ? (
                          <div className="text-xs text-slate-500">{cart.phone_e164}</div>
                        ) : (
                          <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-amber-600">
                            <PhoneOff size={11} /> No phone
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-gray-400">{cart.items?.length || 0}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800 dark:text-gray-200">
                        {money(cart.total, cart.currency)}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-gray-400">{store?.name || "—"}</td>
                      <td className="px-4 py-3">
                        <Badge className={STATUS_STYLES[cart.status]}>{CART_STATUS_LABELS[cart.status]}</Badge>
                        {/* A skip reason under "Messaged" reads as a contradiction;
                            it only describes a cart that was never messaged. */}
                        {cart.skip_reason && cart.status === "skipped" && (
                          <div className="mt-0.5 text-[11px] text-slate-400">
                            {SKIP_REASON_LABELS[cart.skip_reason] || cart.skip_reason}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-500">{age(cart.last_activity_at)}</td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-500 hover:text-red-600"
                          onClick={(event) => {
                            event.stopPropagation();
                            setCartToDelete(cart);
                          }}
                        >
                          <Trash2 size={15} />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {pagination && pagination.pages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 dark:border-(--card-border-color) px-4 py-3">
              <span className="text-xs text-slate-500">
                Page {pagination.page} of {pagination.pages} · {pagination.total} carts
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= pagination.pages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      <CartDetailDrawer cartId={openCartId} onClose={() => setOpenCartId(null)} />

      <ConfirmModal
        isOpen={!!cartToDelete}
        onClose={() => setCartToDelete(null)}
        onConfirm={handleDelete}
        title="Delete cart"
        subtitle="This removes the cart and its message history. The store may send it again on the shopper's next visit."
        confirmText="Delete"
        isLoading={isDeleting}
      />
    </>
  );
};

export default CartsPage;
