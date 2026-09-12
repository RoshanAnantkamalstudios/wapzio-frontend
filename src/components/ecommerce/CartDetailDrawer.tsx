/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/src/elements/ui/sheet";
import { useGetAbandonedCartQuery } from "@/src/redux/api/abandonedCartApi";
import { SKIP_REASON_LABELS, type AbandonedCart } from "@/src/types/ecommerce";
import { ChevronDown, ChevronRight, ExternalLink, Loader2, Package } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

interface CartDetailDrawerProps {
  cartId: string | null;
  onClose: () => void;
}

const money = (amount: number, currency: string) => {
  if (!currency) return amount.toFixed(2);
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
  } catch {
    // An unknown or blank currency code throws; the number still has to render.
    return `${currency} ${amount.toFixed(2)}`;
  }
};

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-start justify-between gap-4 py-2 border-b border-slate-100 dark:border-(--card-border-color) last:border-0">
    <span className="text-xs uppercase tracking-wider text-slate-400 shrink-0">{label}</span>
    <span className="text-sm text-slate-700 dark:text-gray-300 text-right break-all">{children}</span>
  </div>
);

const CartDetailDrawer = ({ cartId, onClose }: CartDetailDrawerProps) => {
  const { data, isLoading } = useGetAbandonedCartQuery(cartId as string, { skip: !cartId });
  const [showPayload, setShowPayload] = useState(false);

  const cart = data?.data as AbandonedCart | undefined;
  const storeName = typeof cart?.store_id === "object" ? cart?.store_id?.name : "";

  return (
    <Sheet open={!!cartId} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Cart detail</SheetTitle>
          <SheetDescription>
            {storeName ? `${storeName} · ` : ""}
            {cart?.external_id ? `Cart ${cart.external_id}` : "Loading"}
          </SheetDescription>
        </SheetHeader>

        {isLoading || !cart ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-6 px-4 pb-8">
            {/* Only for a cart nothing ever reached. Checked against the attempts
                as well, because carts written before the service stopped setting
                a cart-level reason after a send still carry one. */}
            {cart.skip_reason && !cart.attempts?.some((attempt) => attempt.status === "sent") && (
              <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 px-3 py-2.5 text-xs text-amber-800 dark:text-amber-200">
                <strong>Not messaged:</strong> {SKIP_REASON_LABELS[cart.skip_reason] || cart.skip_reason}
                {cart.skip_reason === "no_phone" && (
                  <span className="mt-1 block opacity-90">
                    Your checkout did not send a phone number for this shopper. Recovery cannot reach them.
                  </span>
                )}
              </div>
            )}

            <section>
              <h4 className="mb-1 text-sm font-semibold text-primary">Customer</h4>
              <Row label="Name">{[cart.first_name, cart.last_name].filter(Boolean).join(" ") || "—"}</Row>
              <Row label="Phone">{cart.phone_e164 || <span className="text-red-500">None</span>}</Row>
              <Row label="Email">{cart.email || "—"}</Row>
            </section>

            <section>
              <h4 className="mb-1 text-sm font-semibold text-primary">
                Items ({cart.items?.length || 0})
              </h4>
              {cart.items?.length ? (
                <div className="space-y-2">
                  {cart.items.map((item, index) => (
                    <div
                      key={`${item.product_id}-${index}`}
                      className="flex items-center gap-3 rounded-lg border border-slate-200 dark:border-(--card-border-color) p-2.5"
                    >
                      {item.image_url ? (
                        <Image
                          src={item.image_url}
                          alt={item.title}
                          width={40}
                          height={40}
                          className="h-10 w-10 rounded object-cover"
                          unoptimized
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded bg-slate-100 dark:bg-slate-800">
                          <Package size={16} className="text-slate-400" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-800 dark:text-gray-200">{item.title}</p>
                        <p className="text-xs text-slate-500">
                          {item.variant ? `${item.variant} · ` : ""}Qty {item.quantity}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-slate-700 dark:text-gray-300">
                        {money(item.price * item.quantity, cart.currency)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">The store sent no line items for this cart.</p>
              )}
            </section>

            <section>
              <h4 className="mb-1 text-sm font-semibold text-primary">Cart</h4>
              <Row label="Total">{money(cart.total, cart.currency)}</Row>
              <Row label="Status">{cart.status}</Row>
              <Row label="Last activity">{new Date(cart.last_activity_at).toLocaleString()}</Row>
              <Row label="Source">{cart.source}</Row>
              {cart.checkout_url ? (
                <Row label="Checkout">
                  <a
                    href={cart.checkout_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    Open <ExternalLink size={12} />
                  </a>
                </Row>
              ) : (
                <Row label="Checkout">
                  <span className="text-amber-600">No checkout link sent — recovery has nowhere to send them</span>
                </Row>
              )}
            </section>

            {cart.recovered_order?.at && (
              <section>
                <h4 className="mb-1 text-sm font-semibold text-emerald-600">Recovered</h4>
                <Row label="Order">{cart.recovered_order.external_order_id || "—"}</Row>
                <Row label="Value">{money(cart.recovered_order.total, cart.recovered_order.currency)}</Row>
                <Row label="At">{new Date(cart.recovered_order.at).toLocaleString()}</Row>
                <Row label="Matched by">
                  {cart.recovered_order.matched_by === "phone"
                    ? "Phone number within 24h"
                    : "The store's own cart id"}
                </Row>
              </section>
            )}

            <section>
              <h4 className="mb-1 text-sm font-semibold text-primary">Messages</h4>
              {cart.attempts?.length ? (
                <div className="space-y-2">
                  {cart.attempts.map((attempt, index) => (
                    <div
                      key={index}
                      className="rounded-lg border border-slate-200 dark:border-(--card-border-color) p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">Step {attempt.step}</span>
                        <Badge className="text-[10px]">{attempt.status}</Badge>
                      </div>
                      <p className="mt-1 text-slate-500">
                        {attempt.template_name ? `${attempt.template_name} · ` : ""}
                        {new Date(attempt.sent_at).toLocaleString()}
                      </p>
                      {attempt.status === "skipped" && attempt.skip_reason && (
                        <p className="mt-1 text-amber-600">
                          {SKIP_REASON_LABELS[attempt.skip_reason] || attempt.skip_reason}
                        </p>
                      )}
                      {attempt.error && <p className="mt-1 text-red-500">{attempt.error}</p>}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  Nothing sent yet. Recovery messages arrive in Phase 3.
                </p>
              )}
            </section>

            {/* The thing that makes a client's store debuggable without SSH. */}
            <section>
              <button
                type="button"
                onClick={() => setShowPayload((open) => !open)}
                className="flex w-full items-center gap-1.5 text-sm font-semibold text-primary"
              >
                {showPayload ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                Raw payload
              </button>
              {showPayload && (
                <pre className="mt-2 max-h-80 overflow-auto rounded-lg bg-slate-900 p-3 text-[11px] leading-relaxed text-slate-100">
                  {JSON.stringify(cart.raw_payload ?? {}, null, 2)}
                </pre>
              )}
            </section>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default CartDetailDrawer;
