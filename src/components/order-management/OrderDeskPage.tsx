/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Textarea } from "@/src/elements/ui/textarea";
import { ROUTES } from "@/src/constants";
import { statusOptions } from "@/src/data/order";
import {
  useAddOrderItemMutation,
  useCancelOrderMutation,
  useDeleteOrderItemMutation,
  useGetOrderDetailQuery,
  useSendOrderSummaryMutation,
  useSendOrderTemplateMutation,
  useUpdateOrderCustomerMutation,
  useUpdateOrderItemMutation,
  useUpdateOrderNoteMutation,
  useUpdateOrderPaymentMutation,
  useUpdateOrderPricingMutation,
  useUpdateOrderShippingMutation,
} from "@/src/redux/api/orderDeskApi";
import { useSendOrderPaymentLinkMutation, useUpdateOrderStatusMutation } from "@/src/redux/api/orderApi";
import { useGetUserProductsQuery } from "@/src/redux/api/catalogueApi";
import type { OrderDesk, OrderDeskItem } from "@/src/types/orderDesk";
import { format } from "date-fns";
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  Check,
  Clock,
  CreditCard,
  Loader2,
  MessageSquareShare,
  Minus,
  Package,
  Pencil,
  Plus,
  Send,
  StickyNote,
  Trash2,
  Truck,
  User,
  X,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

const SHIPPING_METHOD_LABELS: Record<string, string> = {
  delivery: "Delivery",
  self_pickup: "Self Pickup",
  in_store: "In Store",
};

const statusVariant = (status: string) => {
  switch (status) {
    case "confirmed":
    case "shipped":
      return "success";
    case "pending":
      return "warning";
    case "ready_to_ship":
    case "on_the_way":
      return "info";
    case "cancelled":
      return "destructive";
    default:
      return "secondary";
  }
};

const errText = (error: any, fallback: string) =>
  error?.data?.error || error?.data?.message || error?.data?.details || fallback;

const Panel = ({
  icon,
  title,
  description,
  action,
  children,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) => (
  <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-(--card-border-color) dark:bg-(--card-color)">
    <div className="mb-4 flex items-start justify-between gap-3 border-b border-slate-100 pb-3 dark:border-(--card-border-color)">
      <div className="flex items-start gap-3">
        {icon && <div className="rounded-lg bg-primary/10 p-2 text-primary">{icon}</div>}
        <div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">{title}</h3>
          {description && <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>}
        </div>
      </div>
      {action}
    </div>
    {children}
  </section>
);

const Readout = ({ label, value }: { label: string; value?: React.ReactNode }) => (
  <div className="min-w-0">
    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{label}</p>
    <p className="truncate text-sm font-semibold text-slate-700 dark:text-slate-200">
      {value || <span className="font-normal italic text-slate-400">Not specified</span>}
    </p>
  </div>
);

const OrderDeskPage = ({ orderId }: { orderId: string }) => {
  const { t } = useTranslation();
  const router = useRouter();

  const { data, isLoading, isFetching, refetch, error: detailError } = useGetOrderDetailQuery(orderId, { skip: !orderId });
  const order: OrderDesk | undefined = data?.data;

  const [updateStatus, { isLoading: isSavingStatus }] = useUpdateOrderStatusMutation();
  const [updatePayment, { isLoading: isSavingPayment }] = useUpdateOrderPaymentMutation();
  const [updateShipping, { isLoading: isSavingShipping }] = useUpdateOrderShippingMutation();
  const [updatePricing, { isLoading: isSavingPricing }] = useUpdateOrderPricingMutation();
  const [updateNote, { isLoading: isSavingNote }] = useUpdateOrderNoteMutation();
  const [updateCustomer, { isLoading: isSavingCustomer }] = useUpdateOrderCustomerMutation();
  const [addItem, { isLoading: isAddingItem }] = useAddOrderItemMutation();
  const [updateItem] = useUpdateOrderItemMutation();
  const [deleteItem] = useDeleteOrderItemMutation();
  const [cancelOrder, { isLoading: isCancelling }] = useCancelOrderMutation();
  const [sendSummary, { isLoading: isSendingSummary }] = useSendOrderSummaryMutation();
  const [sendTemplate, { isLoading: isSendingTemplate }] = useSendOrderTemplateMutation();
  const [sendPaymentLink, { isLoading: isSendingLink }] = useSendOrderPaymentLinkMutation();

  const { data: productsResult } = useGetUserProductsQuery({ limit: 100 });
  const products = useMemo(() => productsResult?.data?.products || [], [productsResult]);

  const [editingCustomer, setEditingCustomer] = useState(false);
  const [editingPayment, setEditingPayment] = useState(false);
  const [editingShipping, setEditingShipping] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  const [customerForm, setCustomerForm] = useState({ name: "", email: "" });
  const [paymentForm, setPaymentForm] = useState({ transaction_id: "", payment_method: "", payment_status: "unpaid", currency: "" });
  const [shippingForm, setShippingForm] = useState<Record<string, string>>({});
  const [pricingForm, setPricingForm] = useState({ shipping_amount: "0", discount_type: "percentage", discount_value: "0" });
  const [noteDraft, setNoteDraft] = useState("");
  const [addProductId, setAddProductId] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [notifyOnCancel, setNotifyOnCancel] = useState(true);

  // Server state is the source of truth; local drafts are re-seeded whenever it
  // changes so a save elsewhere on the page cannot leave a stale form behind.
  useEffect(() => {
    if (!order) return;

    setCustomerForm({ name: order.contact_id?.name || "", email: order.contact_id?.email || "" });
    setPaymentForm({
      transaction_id: order.transaction_id || "",
      payment_method: order.payment_method || "",
      payment_status: order.payment_status || "unpaid",
      currency: order.currency || "",
    });
    setShippingForm({
      shipping_method: order.shipping_method || "",
      ship_to_name: order.ship_to_name || "",
      ship_to_phone: order.ship_to_phone || "",
      address: order.address || "",
      house_number: order.house_number || "",
      building_name: order.building_name || "",
      tower_number: order.tower_number || "",
      landmark_area: order.landmark_area || "",
      city: order.city || "",
      state: order.state || "",
      pin_code: order.pin_code || "",
      tracking_number: order.tracking_number || "",
      delivery_partner: order.delivery_partner || "",
      delivery_note: order.delivery_note || "",
    });
    setPricingForm({
      shipping_amount: String(order.shipping_amount ?? 0),
      discount_type: order.discount_type || "percentage",
      discount_value: String(order.discount_value ?? 0),
    });
    setNoteDraft(order.order_note || "");
  }, [order]);

  const symbol = order?.storefront?.currency_symbol || "₹";
  const money = (amount?: number | null) => `${symbol}${(Number(amount) || 0).toFixed(2)}`;

  // Live preview of the Adjust Pricing panel, so the operator sees the new total
  // before committing it.
  const preview = useMemo(() => {
    const subtotal = Number(order?.subtotal) || 0;
    const shipping = Number(pricingForm.shipping_amount) || 0;
    const value = Number(pricingForm.discount_value) || 0;
    const raw = pricingForm.discount_type === "fixed" ? value : (subtotal * value) / 100;
    const discount = Math.min(Math.max(raw, 0), subtotal + shipping);
    return { subtotal, shipping, discount, total: subtotal + shipping - discount };
  }, [order?.subtotal, pricingForm]);

  const run = async (promise: Promise<any>, successMessage: string, fallback: string) => {
    try {
      const res = await promise;
      toast.success(res?.message || successMessage);
      return true;
    } catch (error: any) {
      toast.error(errText(error, fallback));
      return false;
    }
  };

  const handleQty = async (item: OrderDeskItem, next: number) => {
    if (next < 1) return;
    await run(
      updateItem({ orderId, itemId: item._id, quantity: next }).unwrap(),
      t("order_item_updated", "Item updated"),
      t("order_item_update_failed", "Failed to update the item"),
    );
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24">
        <Loader2 className="animate-spin text-primary" size={36} />
        <p className="text-slate-500">{t("loading", "Loading...")}</p>
      </div>
    );
  }

  if (!order) {
    // A failed request is not the same thing as a missing order. Reporting the
    // real reason avoids sending someone hunting for a deleted order when the
    // API server is what actually refused.
    const status = (detailError as any)?.status;
    const isMissing = status === 404;
    const upstreamMessage = errText(detailError, "");

    return (
      <div className="px-4 py-24 text-center">
        <div className="mx-auto mb-4 w-fit rounded-full bg-slate-100 p-3 text-slate-400 dark:bg-(--card-color)">
          <AlertTriangle size={26} />
        </div>
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
          {isMissing ? t("order_not_found", "Order not found") : t("order_load_failed", "Could not load this order")}
        </h3>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
          {isMissing
            ? t("order_not_found_desc", "It may have been deleted, or it belongs to another account.")
            : upstreamMessage || t("order_load_failed_desc", "The API server did not answer with this order.")}
        </p>
        {!isMissing && status ? <p className="mt-2 text-xs font-mono text-slate-400">HTTP {status}</p> : null}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {!isMissing && (
            <Button variant="outline" onClick={() => refetch()} className="h-11 rounded-lg px-6 font-bold dark:border-(--card-border-color)">
              {t("try_again", "Try again")}
            </Button>
          )}
          <Button onClick={() => router.push(ROUTES.Orders)} className="h-11 rounded-lg bg-primary px-6 font-bold text-white">
            {t("back_to_orders", "Back to Orders")}
          </Button>
        </div>
      </div>
    );
  }

  const isCancelled = order.status === "cancelled";
  const fullAddress = [order.address, order.landmark_area, order.city, order.state, order.pin_code]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="space-y-6 bg-(--page-body-bg) p-4 pt-0! sm:p-8 dark:bg-(--dark-body)">
      {/* Status strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs dark:border-(--card-border-color) dark:bg-(--card-color)">
        <div className="flex items-center gap-2.5">
          <Package size={17} className="text-primary" />
          <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            {t("order_status_label", "Order Status")}
          </span>
          <Badge variant={statusVariant(order.status) as any} className="capitalize">
            {order.status.replace(/_/g, " ")}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          {!isCancelled && (
            <Button
              variant="outline"
              onClick={() => setCancelOpen(true)}
              className="h-10 gap-2 rounded-lg border-red-200 font-semibold text-red-600 hover:bg-red-50 dark:border-red-500/30 dark:hover:bg-red-900/20"
            >
              <Ban size={15} />
              {t("cancel_order", "Cancel Order")}
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => router.push(ROUTES.Orders)}
            className="h-10 gap-2 rounded-lg font-semibold dark:border-(--card-border-color)"
          >
            <ArrowLeft size={15} />
            {t("back_to_orders", "Back to Orders")}
          </Button>
        </div>
      </div>

      {isCancelled && order.cancel_reason && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          <span>
            {t("cancelled_reason", "Cancelled")}: {order.cancel_reason}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* ---------------- LEFT ---------------- */}
        <div className="space-y-6">
          <Panel
            icon={<Clock size={18} />}
            title={`${t("order", "Order")} ${order.display_order_id}`}
            description={format(new Date(order.created_at), "dd MMM yyyy, HH:mm")}
          >
            <div
              className={`mb-4 rounded-lg border px-4 py-3 ${
                order.window.is_open
                  ? "border-emerald-200 bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10"
                  : "border-amber-200 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-500/10"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p
                    className={`text-sm font-bold ${
                      order.window.is_open ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"
                    }`}
                  >
                    {order.window.is_open
                      ? t("window_open", "Free message window open — {{h}}h {{m}}m left", {
                          h: Math.floor(order.window.remaining_minutes / 60),
                          m: order.window.remaining_minutes % 60,
                        })
                      : t("window_expired", "Free message window expired")}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {order.window.last_client_reply_at
                      ? `${t("last_client_reply", "Last client reply")}: ${format(new Date(order.window.last_client_reply_at), "dd MMM yyyy, HH:mm")}`
                      : t("no_client_reply", "This customer has never replied")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" onClick={() => refetch()} disabled={isFetching} className="h-9 rounded-lg px-3 text-xs font-bold">
                    {isFetching ? <Loader2 className="animate-spin" size={14} /> : t("refresh", "Refresh")}
                  </Button>
                  {!order.window.is_open && (
                    <Button
                      onClick={() =>
                        run(
                          sendTemplate(orderId).unwrap(),
                          t("template_sent", "Template sent"),
                          t("template_send_failed", "Failed to send the template"),
                        )
                      }
                      disabled={isSendingTemplate || !order.storefront.has_default_template}
                      title={
                        order.storefront.has_default_template
                          ? undefined
                          : t("no_default_template_hint", "Set an out-of-window template in Storefront Settings first")
                      }
                      className="h-9 gap-2 rounded-lg bg-primary px-4 text-xs font-bold text-white disabled:opacity-50"
                    >
                      {isSendingTemplate ? <Loader2 className="animate-spin" size={14} /> : <MessageSquareShare size={14} />}
                      {t("send_template_message", "Send Template Message")}
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Readout label={t("order_number", "Order Number")} value={order.display_order_id} />
              <Readout label={t("payment_status", "Payment Status")} value={<span className="capitalize">{order.payment_status}</span>} />
            </div>
          </Panel>

          <Panel
            icon={<User size={18} />}
            title={t("customer_information", "Customer Information")}
            action={
              <Button
                variant="ghost"
                onClick={() => setEditingCustomer((v) => !v)}
                className="h-9 gap-1.5 rounded-lg px-3 text-xs font-bold text-primary"
              >
                {editingCustomer ? <X size={14} /> : <Pencil size={14} />}
                {editingCustomer ? t("cancel", "Cancel") : t("edit", "Edit")}
              </Button>
            }
          >
            {editingCustomer ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold">{t("name", "Name")}</Label>
                    <Input
                      value={customerForm.name}
                      onChange={(e) => setCustomerForm((p) => ({ ...p, name: e.target.value }))}
                      className="h-11 dark:border-(--card-border-color) dark:bg-(--page-body-bg)"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold">{t("email", "Email")}</Label>
                    <Input
                      type="email"
                      value={customerForm.email}
                      onChange={(e) => setCustomerForm((p) => ({ ...p, email: e.target.value }))}
                      className="h-11 dark:border-(--card-border-color) dark:bg-(--page-body-bg)"
                    />
                  </div>
                </div>
                <Button
                  onClick={async () => {
                    const ok = await run(
                      updateCustomer({ orderId, data: customerForm }).unwrap(),
                      t("customer_updated", "Customer updated"),
                      t("customer_update_failed", "Failed to update the customer"),
                    );
                    if (ok) setEditingCustomer(false);
                  }}
                  disabled={isSavingCustomer}
                  className="h-11 gap-2 rounded-lg bg-primary px-6 font-bold text-white"
                >
                  {isSavingCustomer ? <Loader2 className="animate-spin" size={16} /> : <Check size={16} />}
                  {t("save", "Save")}
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <Readout label={t("name", "Name")} value={order.contact_id?.name} />
                <Readout label={t("phone_number", "Phone Number")} value={order.contact_id?.phone_number} />
                <Readout label={t("email", "Email")} value={order.contact_id?.email} />
                <Readout label={t("order_date", "Order Date")} value={format(new Date(order.created_at), "dd MMM yyyy")} />
              </div>
            )}
          </Panel>

          <Panel
            icon={<CreditCard size={18} />}
            title={t("payment_details", "Payment Details")}
            action={
              <Button
                variant="ghost"
                onClick={() => setEditingPayment((v) => !v)}
                className="h-9 gap-1.5 rounded-lg px-3 text-xs font-bold text-primary"
              >
                {editingPayment ? <X size={14} /> : <Pencil size={14} />}
                {editingPayment ? t("cancel", "Cancel") : t("edit", "Edit")}
              </Button>
            }
          >
            {editingPayment ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold">{t("transaction_id", "Transaction ID")}</Label>
                    <Input
                      value={paymentForm.transaction_id}
                      onChange={(e) => setPaymentForm((p) => ({ ...p, transaction_id: e.target.value }))}
                      className="h-11 dark:border-(--card-border-color) dark:bg-(--page-body-bg)"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold">{t("payment_method", "Payment Method")}</Label>
                    <Input
                      value={paymentForm.payment_method}
                      onChange={(e) => setPaymentForm((p) => ({ ...p, payment_method: e.target.value }))}
                      placeholder="UPI, Card, Cash..."
                      className="h-11 dark:border-(--card-border-color) dark:bg-(--page-body-bg)"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold">{t("payment_status", "Payment Status")}</Label>
                    <select
                      value={paymentForm.payment_status}
                      onChange={(e) => setPaymentForm((p) => ({ ...p, payment_status: e.target.value }))}
                      className="h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm dark:border-(--card-border-color) dark:bg-(--page-body-bg) dark:text-slate-200"
                    >
                      <option value="unpaid">{t("unpaid", "Unpaid")}</option>
                      <option value="paid">{t("paid", "Paid")}</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold">{t("currency", "Currency")}</Label>
                    <Input
                      value={paymentForm.currency}
                      onChange={(e) => setPaymentForm((p) => ({ ...p, currency: e.target.value }))}
                      maxLength={3}
                      className="h-11 dark:border-(--card-border-color) dark:bg-(--page-body-bg)"
                    />
                  </div>
                </div>
                <Button
                  onClick={async () => {
                    const ok = await run(
                      updatePayment({ orderId, data: paymentForm }).unwrap(),
                      t("payment_updated", "Payment updated"),
                      t("payment_update_failed", "Failed to update payment"),
                    );
                    if (ok) setEditingPayment(false);
                  }}
                  disabled={isSavingPayment}
                  className="h-11 gap-2 rounded-lg bg-primary px-6 font-bold text-white"
                >
                  {isSavingPayment ? <Loader2 className="animate-spin" size={16} /> : <Check size={16} />}
                  {t("save", "Save")}
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <Readout label={t("transaction_id", "Transaction ID")} value={order.transaction_id} />
                <Readout label={t("payment_method", "Payment Method")} value={order.payment_method} />
                <Readout
                  label={t("payment_status", "Payment Status")}
                  value={<span className="capitalize">{order.payment_status}</span>}
                />
                <Readout label={t("currency", "Currency")} value={order.currency} />
              </div>
            )}
          </Panel>

          <Panel icon={<Package size={18} />} title={t("order_status_label", "Order Status")}>
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={order.status}
                onChange={async (e) => {
                  try {
                    const res: any = await updateStatus({ order_id: orderId, status: e.target.value }).unwrap();
                    const note = res?.data?.notification;

                    // The status saving and the customer being told are two
                    // different outcomes. Reporting only the first let a silent
                    // delivery failure look like a success.
                    if (note && !note.sent) {
                      toast.warning(note.hint || t("status_saved_not_notified", "Status saved, but the customer was not notified."), {
                        duration: 8000,
                      });
                    } else {
                      toast.success(t("order_status_updated_success", "Order status updated"));
                    }
                  } catch (error: any) {
                    toast.error(errText(error, t("order_status_update_failed", "Failed to update order status")));
                  }
                  refetch();
                }}
                disabled={isSavingStatus || isCancelled}
                className="h-11 min-w-48 flex-1 rounded-md border border-slate-200 bg-white px-3 text-sm capitalize disabled:opacity-60 dark:border-(--card-border-color) dark:bg-(--page-body-bg) dark:text-slate-200"
              >
                {statusOptions.map((option: any) => (
                  <option key={option.value} value={option.value}>
                    {t(option.label)}
                  </option>
                ))}
                {isCancelled && <option value="cancelled">{t("cancelled", "Cancelled")}</option>}
              </select>
              {isSavingStatus && <Loader2 className="animate-spin text-primary" size={18} />}
            </div>
            <p className="mt-2 text-[11px] text-slate-400">
              {t("order_status_hint", "Changing the status sends the customer the message configured under Automated Messages.")}
            </p>
          </Panel>

          <Panel
            icon={<Truck size={18} />}
            title={t("shipping_information", "Shipping Information")}
            action={
              <Button
                variant="ghost"
                onClick={() => setEditingShipping((v) => !v)}
                className="h-9 gap-1.5 rounded-lg px-3 text-xs font-bold text-primary"
              >
                {editingShipping ? <X size={14} /> : <Pencil size={14} />}
                {editingShipping ? t("cancel", "Cancel") : t("edit", "Edit")}
              </Button>
            }
          >
            {editingShipping ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">{t("shipping_method", "Shipping Method")}</Label>
                  <select
                    value={shippingForm.shipping_method || ""}
                    onChange={(e) => setShippingForm((p) => ({ ...p, shipping_method: e.target.value }))}
                    className="h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm dark:border-(--card-border-color) dark:bg-(--page-body-bg) dark:text-slate-200"
                  >
                    <option value="">{t("not_specified", "Not specified")}</option>
                    {order.storefront.enable_delivery && <option value="delivery">Delivery</option>}
                    {order.storefront.enable_self_pickup && <option value="self_pickup">Self Pickup</option>}
                    {order.storefront.enable_in_store && <option value="in_store">In Store</option>}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    ["ship_to_name", t("name", "Name")],
                    ["ship_to_phone", t("phone_number", "Phone Number")],
                    ["house_number", t("house_number", "House Number")],
                    ["building_name", t("building_name", "Building Name")],
                    ["tower_number", t("tower_number", "Tower Number")],
                    ["landmark_area", t("landmark", "Landmark")],
                    ["city", t("city", "City")],
                    ["state", t("state", "State")],
                    ["pin_code", t("pin_code", "Pin Code")],
                    ["tracking_number", t("tracking_number", "Tracking Number")],
                    ["delivery_partner", t("delivery_partner", "Delivery Partner")],
                  ].map(([field, label]) => (
                    <div key={field} className="space-y-2">
                      <Label className="text-sm font-semibold">{label}</Label>
                      <Input
                        value={shippingForm[field] || ""}
                        onChange={(e) => setShippingForm((p) => ({ ...p, [field]: e.target.value }))}
                        className="h-11 dark:border-(--card-border-color) dark:bg-(--page-body-bg)"
                      />
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-semibold">{t("address", "Address")}</Label>
                  <Textarea
                    value={shippingForm.address || ""}
                    onChange={(e) => setShippingForm((p) => ({ ...p, address: e.target.value }))}
                    className="min-h-20 dark:border-(--card-border-color) dark:bg-(--page-body-bg)"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-semibold">{t("delivery_note", "Delivery Note")}</Label>
                  <Textarea
                    value={shippingForm.delivery_note || ""}
                    onChange={(e) => setShippingForm((p) => ({ ...p, delivery_note: e.target.value }))}
                    className="min-h-16 dark:border-(--card-border-color) dark:bg-(--page-body-bg)"
                  />
                </div>

                <Button
                  onClick={async () => {
                    const ok = await run(
                      updateShipping({ orderId, data: shippingForm }).unwrap(),
                      t("shipping_updated", "Shipping updated"),
                      t("shipping_update_failed", "Failed to update shipping"),
                    );
                    if (ok) setEditingShipping(false);
                  }}
                  disabled={isSavingShipping}
                  className="h-11 gap-2 rounded-lg bg-primary px-6 font-bold text-white"
                >
                  {isSavingShipping ? <Loader2 className="animate-spin" size={16} /> : <Check size={16} />}
                  {t("save", "Save")}
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <Readout
                  label={t("shipping_method", "Shipping Method")}
                  value={order.shipping_method ? SHIPPING_METHOD_LABELS[order.shipping_method] : undefined}
                />
                <Readout label={t("full_address", "Full Address")} value={fullAddress} />
                <div className="grid grid-cols-2 gap-4">
                  <Readout label={t("name", "Name")} value={order.ship_to_name} />
                  <Readout label={t("phone_number", "Phone Number")} value={order.ship_to_phone} />
                  <Readout label={t("house_number", "House Number")} value={order.house_number} />
                  <Readout label={t("building_name", "Building Name")} value={order.building_name} />
                  <Readout label={t("tower_number", "Tower Number")} value={order.tower_number} />
                  <Readout label={t("landmark", "Landmark")} value={order.landmark_area} />
                  <Readout label={t("tracking_number", "Tracking Number")} value={order.tracking_number} />
                  <Readout label={t("delivery_partner", "Delivery Partner")} value={order.delivery_partner} />
                </div>
                <Readout label={t("delivery_note", "Delivery Note")} value={order.delivery_note} />
              </div>
            )}
          </Panel>
        </div>

        {/* ---------------- RIGHT ---------------- */}
        <div className="space-y-6">
          <Panel icon={<Package size={18} />} title={t("order_items", "Order Items")} description={t("order_items_desc", "Products in this order")}>
            <div className="space-y-3">
              {order.items.map((item) => (
                <div
                  key={item._id}
                  className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-100 p-3 dark:border-(--card-border-color)"
                >
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-(--dark-body)">
                    {item.product_details?.image_urls?.[0] ? (
                      <Image
                        src={item.product_details.image_urls[0]}
                        alt={item.name || ""}
                        width={48}
                        height={48}
                        className="h-full w-full object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-slate-300">
                        <Package size={18} />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-800 dark:text-slate-100">
                      {item.product_details?.name || item.name || item.product_retailer_id}
                    </p>
                    <p className="text-[11px] font-mono text-slate-400">SKU: {item.product_retailer_id}</p>
                    {item.product_details?.category && (
                      <Badge variant="outline" className="mt-1 border-none bg-primary/5 px-2 py-0 text-[10px] font-bold text-primary">
                        {item.product_details.category}
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-(--card-border-color)">
                    <button
                      type="button"
                      onClick={() => handleQty(item, (Number(item.quantity) || 1) - 1)}
                      disabled={isCancelled || (Number(item.quantity) || 1) <= 1}
                      className="p-2 text-slate-500 disabled:opacity-40"
                    >
                      <Minus size={13} />
                    </button>
                    <span className="min-w-8 text-center text-sm font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => handleQty(item, (Number(item.quantity) || 1) + 1)}
                      disabled={isCancelled}
                      className="p-2 text-slate-500 disabled:opacity-40"
                    >
                      <Plus size={13} />
                    </button>
                  </div>

                  <div className="w-24 text-right">
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{money(item.line_total)}</p>
                    <p className="text-[11px] text-slate-400">{money(item.price)} each</p>
                  </div>

                  {order.items.length > 1 && !isCancelled && (
                    <Button
                      variant="ghost"
                      onClick={() =>
                        run(
                          deleteItem({ orderId, itemId: item._id }).unwrap(),
                          t("order_item_removed", "Item removed"),
                          t("order_item_remove_failed", "Failed to remove the item"),
                        )
                      }
                      className="h-9 w-9 shrink-0 rounded-lg p-0 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <Trash2 size={14} />
                    </Button>
                  )}
                </div>
              ))}
            </div>

            {!isCancelled && (
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 dark:border-(--card-border-color)">
                <select
                  value={addProductId}
                  onChange={(e) => setAddProductId(e.target.value)}
                  className="h-11 min-w-48 flex-1 rounded-md border border-slate-200 bg-white px-3 text-sm dark:border-(--card-border-color) dark:bg-(--page-body-bg) dark:text-slate-200"
                >
                  <option value="">{t("add_product_to_order", "Add a product to this order...")}</option>
                  {products.map((product: any) => (
                    <option key={product._id} value={product.retailer_id}>
                      {product.name} ({product.retailer_id})
                    </option>
                  ))}
                </select>
                <Button
                  onClick={async () => {
                    const ok = await run(
                      addItem({ orderId, product_retailer_id: addProductId }).unwrap(),
                      t("order_item_added", "Item added"),
                      t("order_item_add_failed", "Failed to add the item"),
                    );
                    if (ok) setAddProductId("");
                  }}
                  disabled={!addProductId || isAddingItem}
                  className="h-11 gap-2 rounded-lg bg-primary px-5 font-bold text-white disabled:opacity-50"
                >
                  {isAddingItem ? <Loader2 className="animate-spin" size={16} /> : <Plus size={16} />}
                  {t("add", "Add")}
                </Button>
              </div>
            )}

            <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm dark:border-(--card-border-color)">
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>{t("subtotal", "Subtotal")}</span>
                <span className="font-semibold">{money(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>{t("shipping", "Shipping")}</span>
                <span className="font-semibold">{money(order.shipping_amount)}</span>
              </div>
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>{t("discount", "Discount")}</span>
                <span className="font-semibold text-primary">-{money(order.discount_amount)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-slate-900 dark:border-(--card-border-color) dark:text-slate-100">
                <span>{t("total", "Total")}</span>
                <span>{money(order.total_price)}</span>
              </div>
            </div>

            <Button
              onClick={() =>
                run(
                  sendSummary(orderId).unwrap(),
                  t("order_summary_sent", "Order summary sent"),
                  t("order_summary_failed", "Failed to send the order summary"),
                )
              }
              disabled={isSendingSummary || isCancelled}
              className="mt-4 h-12 w-full gap-2 rounded-lg bg-primary font-bold text-white disabled:opacity-50"
            >
              {isSendingSummary ? <Loader2 className="animate-spin" size={17} /> : <Send size={17} />}
              {t("update_order_send_whatsapp", "Send Updated Order on WhatsApp")}
            </Button>
          </Panel>

          <Panel
            icon={<CreditCard size={18} />}
            title={t("adjust_pricing", "Adjust Pricing")}
            description={t("adjust_pricing_desc", "Change shipping and discount, then resend the payment link")}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label className="text-sm font-semibold">{t("shipping_amount", "Shipping Amount")}</Label>
                <Input
                  type="number"
                  min={0}
                  value={pricingForm.shipping_amount}
                  onChange={(e) => setPricingForm((p) => ({ ...p, shipping_amount: e.target.value }))}
                  className="h-11 dark:border-(--card-border-color) dark:bg-(--page-body-bg)"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold">{t("discount_type", "Discount Type")}</Label>
                <select
                  value={pricingForm.discount_type}
                  onChange={(e) => setPricingForm((p) => ({ ...p, discount_type: e.target.value }))}
                  className="h-11 w-full rounded-md border border-slate-200 bg-white px-3 text-sm dark:border-(--card-border-color) dark:bg-(--page-body-bg) dark:text-slate-200"
                >
                  <option value="percentage">{t("discount_percentage", "Percentage")}</option>
                  <option value="fixed">{t("discount_fixed", "Fixed amount")}</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold">{t("discount_value", "Discount Value")}</Label>
                <Input
                  type="number"
                  min={0}
                  max={pricingForm.discount_type === "percentage" ? 100 : undefined}
                  value={pricingForm.discount_value}
                  onChange={(e) => setPricingForm((p) => ({ ...p, discount_value: e.target.value }))}
                  className="h-11 dark:border-(--card-border-color) dark:bg-(--page-body-bg)"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-slate-50 px-4 py-3 dark:bg-(--page-body-bg)">
              <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                <p>
                  {t("subtotal", "Subtotal")}: <span className="font-bold">{money(preview.subtotal)}</span>
                </p>
                <p>
                  {t("shipping", "Shipping")}: <span className="font-bold">{money(preview.shipping)}</span>
                </p>
                <p>
                  {t("discount", "Discount")}: <span className="font-bold text-primary">-{money(preview.discount)}</span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{t("new_total", "New Total")}</p>
                <p className="text-xl font-bold text-slate-900 dark:text-slate-100">{money(preview.total)}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                onClick={() =>
                  run(
                    updatePricing({
                      orderId,
                      data: {
                        shipping_amount: Number(pricingForm.shipping_amount) || 0,
                        discount_type: pricingForm.discount_type,
                        discount_value: Number(pricingForm.discount_value) || 0,
                      },
                    }).unwrap(),
                    t("pricing_updated", "Pricing updated"),
                    t("pricing_update_failed", "Failed to update pricing"),
                  )
                }
                disabled={isSavingPricing || isCancelled}
                className="h-11 flex-1 gap-2 rounded-lg bg-primary font-bold text-white disabled:opacity-50"
              >
                {isSavingPricing ? <Loader2 className="animate-spin" size={16} /> : <Check size={16} />}
                {t("update_pricing", "Update Pricing")}
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  run(
                    sendPaymentLink(orderId).unwrap(),
                    t("payment_link_sent", "Payment link sent"),
                    t("payment_link_failed", "Failed to send the payment link"),
                  )
                }
                disabled={isSendingLink || isCancelled}
                className="h-11 flex-1 gap-2 rounded-lg font-bold dark:border-(--card-border-color)"
              >
                {isSendingLink ? <Loader2 className="animate-spin" size={16} /> : <CreditCard size={16} />}
                {order.payment_link_sent ? t("resend_payment_link", "Resend Payment Link") : t("send_payment_link", "Send Payment Link")}
              </Button>
            </div>
          </Panel>

          <Panel
            icon={<StickyNote size={18} />}
            title={t("order_instructions", "Order Instructions")}
            description={t("order_instructions_desc", "Special requests for this order")}
          >
            <Textarea
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder={t("order_instructions_placeholder", "No special instructions provided")}
              className="min-h-24 dark:border-(--card-border-color) dark:bg-(--page-body-bg)"
            />
            <Button
              onClick={() =>
                run(
                  updateNote({ orderId, order_note: noteDraft }).unwrap(),
                  t("instructions_updated", "Instructions updated"),
                  t("instructions_update_failed", "Failed to update instructions"),
                )
              }
              disabled={isSavingNote || noteDraft === order.order_note}
              className="mt-3 h-11 gap-2 rounded-lg bg-primary px-6 font-bold text-white disabled:opacity-50"
            >
              {isSavingNote ? <Loader2 className="animate-spin" size={16} /> : <Check size={16} />}
              {t("update_instructions", "Update Instructions")}
            </Button>
          </Panel>
        </div>
      </div>

      {/* Cancel dialog — kept inline so the reason is required before the call */}
      {cancelOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setCancelOpen(false)}>
          <div
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl dark:bg-(--card-color)"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="flex items-center gap-2 text-lg font-bold text-slate-800 dark:text-slate-100">
              <Ban className="text-red-500" size={20} />
              {t("cancel_order", "Cancel Order")}
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {t("cancel_order_desc", "This cannot be undone. The reason is stored on the order.")}
            </p>

            <div className="mt-4 space-y-3">
              <Textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value.slice(0, 500))}
                placeholder={t("cancel_reason_placeholder", "Why is this order being cancelled?")}
                className="min-h-24 dark:border-(--card-border-color) dark:bg-(--page-body-bg)"
              />
              <p className="text-right text-[11px] text-slate-400">{cancelReason.length}/500</p>

              <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <input type="checkbox" checked={notifyOnCancel} onChange={(e) => setNotifyOnCancel(e.target.checked)} />
                {t("notify_customer_on_cancel", "Tell the customer on WhatsApp")}
              </label>
            </div>

            <div className="mt-5 flex gap-2">
              <Button
                variant="outline"
                onClick={() => setCancelOpen(false)}
                className="h-11 flex-1 rounded-lg font-bold dark:border-(--card-border-color)"
              >
                {t("keep_order", "Keep Order")}
              </Button>
              <Button
                onClick={async () => {
                  const ok = await run(
                    cancelOrder({ orderId, cancel_reason: cancelReason, notify_customer: notifyOnCancel }).unwrap(),
                    t("order_cancelled", "Order cancelled"),
                    t("order_cancel_failed", "Failed to cancel the order"),
                  );
                  if (ok) {
                    setCancelOpen(false);
                    setCancelReason("");
                  }
                }}
                disabled={isCancelling || !cancelReason.trim()}
                className="h-11 flex-1 gap-2 rounded-lg bg-red-600 font-bold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {isCancelling ? <Loader2 className="animate-spin" size={16} /> : <Ban size={16} />}
                {t("cancel_order", "Cancel Order")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderDeskPage;
