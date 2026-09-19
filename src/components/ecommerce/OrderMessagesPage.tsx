/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/elements/ui/select";
import { Switch } from "@/src/elements/ui/switch";
import { Textarea } from "@/src/elements/ui/textarea";
import { ROUTES } from "@/src/constants";
import { useGetEcommerceStoresQuery } from "@/src/redux/api/ecommerceStoreApi";
import {
  useGetOrderMessageFlowQuery,
  useGetStoreOrdersQuery,
  useSendOrderMessageTestMutation,
  useUpdateOrderMessageFlowMutation,
} from "@/src/redux/api/orderMessageApi";
import CommonHeader from "@/src/shared/CommonHeader";
import {
  COD_STATE_LABELS,
  ORDER_EVENT_COPY,
  ORDER_VARIABLE_HINTS,
  PROMOTIONAL_ORDER_EVENTS,
  type OrderEventName,
  type OrderMessageEvent,
  type OrderMessageFlow,
} from "@/src/types/ecommerce";
import { AlertTriangle, BookOpen, Loader2, Send } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const COD_EVENTS: OrderEventName[] = ["cod_confirmation", "cod_reminder"];

/** Events that wait before sending; each gets a "Send after" box. */
const DELAYED_EVENTS: OrderEventName[] = ["cod_reminder", "feedback", "reorder"];

const DELAY_HINTS: Partial<Record<OrderEventName, string>> = {
  cod_reminder: "Counted from when the COD confirmation went out.",
  feedback: "Counted from when the order ships.",
  reorder: "Counted from when the order is placed.",
};

type DelayUnit = "minutes" | "hours" | "days";
const UNIT_MINUTES: Record<DelayUnit, number> = { minutes: 1, hours: 60, days: 1440 };

/** The largest unit that shows the saved delay as a whole number. */
const inferUnit = (minutes: number): DelayUnit =>
  minutes && minutes % 1440 === 0 ? "days" : minutes && minutes % 60 === 0 ? "hours" : "minutes";

const MESSAGE_STATUS_STYLES: Record<string, string> = {
  sent: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900",
  failed: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900",
  skipped: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900",
};

const humanEvent = (event: string) => event.replace(/_/g, " ");

const money = (amount: number, currency: string) => {
  if (!currency) return (amount || 0).toFixed(2);
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount || 0);
  } catch {
    return `${currency} ${(amount || 0).toFixed(2)}`;
  }
};

const ORDER_MESSAGES_GUIDE = "/help_center/commerce-cart-order-messages/set-up-order-messages";

const OrderMessagesPage = () => {
  const { data: storesData, isLoading: loadingStores } = useGetEcommerceStoresQuery();
  const stores = storesData?.data?.stores || [];

  const [storeId, setStoreId] = useState("");
  useEffect(() => {
    if (!storeId && stores.length) setStoreId(stores[0]._id);
  }, [stores, storeId]);

  const { data, isLoading } = useGetOrderMessageFlowQuery(storeId, { skip: !storeId });
  const { data: ordersData, isFetching: loadingOrders } = useGetStoreOrdersQuery({ store_id: storeId }, { skip: !storeId });
  const [updateFlow, { isLoading: isSaving }] = useUpdateOrderMessageFlowMutation();
  const [sendTest, { isLoading: isTesting }] = useSendOrderMessageTestMutation();

  const [events, setEvents] = useState<OrderMessageEvent[]>([]);
  const [cod, setCod] = useState<OrderMessageFlow["cod"] | null>(null);
  const [testPhone, setTestPhone] = useState("");
  const [testingEvent, setTestingEvent] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<NonNullable<OrderMessageFlow["feedback"]> | null>(null);
  const [units, setUnits] = useState<Partial<Record<OrderEventName, DelayUnit>>>({});

  const templates = data?.data?.templates || [];
  const variables = data?.data?.variables || [];
  const store = data?.data?.store;
  const orders = ordersData?.data?.orders || [];

  useEffect(() => {
    const flow = data?.data?.flow;
    if (!flow) return;
    setEvents(flow.events || []);
    setCod(flow.cod);
    setFeedback(flow.feedback || { thanks_text: "" });
  }, [data]);

  const patchEvent = (event: OrderEventName, patch: Partial<OrderMessageEvent>) => {
    setEvents((prev) => prev.map((entry) => (entry.event === event ? { ...entry, ...patch } : entry)));
  };

  const save = async () => {
    try {
      await updateFlow({ storeId, body: { events, cod: cod || undefined, feedback: feedback || undefined } }).unwrap();
      toast.success("Order messages saved");
    } catch (error: any) {
      // The API names the exact problem — most often a COD template without
      // two quick-reply buttons.
      toast.error(error?.data?.message || "Could not save order messages");
    }
  };

  const runTest = async (event: OrderEventName) => {
    if (!testPhone.trim()) {
      toast.error("Enter a number to send the test to");
      return;
    }
    setTestingEvent(event);
    try {
      const result = await sendTest({ storeId, phone: testPhone.replace(/\D/g, ""), event }).unwrap();
      toast.success(result?.message || "Test sent");
    } catch (error: any) {
      toast.error(error?.data?.message || "Test failed");
    } finally {
      setTestingEvent(null);
    }
  };

  if (loadingStores) {
    return <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }

  if (!stores.length) {
    return (
      <>
        <CommonHeader title="Order Messages" description="WhatsApp updates at each step of a store order." />
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-12 text-center">
          <h3 className="text-lg font-semibold text-primary">Connect a store first</h3>
          <p className="mt-1 text-sm text-slate-500">Order messages run per store.</p>
        </div>
      </>
    );
  }

  return (
    <>
      <CommonHeader
        title="Order Messages"
        description="WhatsApp updates at each step of a store order, and Cash on Delivery confirmation."
        rightContent={
          <div className="flex items-center gap-2">
            <a href={ORDER_MESSAGES_GUIDE} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="h-12 gap-2">
                <BookOpen size={16} />
                Setup guide
              </Button>
            </a>
            <Button onClick={save} disabled={isSaving || !storeId} className="h-12">
              {isSaving && <Loader2 size={16} className="mr-2 animate-spin" />}
              Save changes
            </Button>
          </div>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Select value={storeId} onValueChange={setStoreId}>
          <SelectTrigger className="h-11 w-64"><SelectValue placeholder="Pick a store" /></SelectTrigger>
          <SelectContent>
            {stores.map((item) => <SelectItem key={item._id} value={item._id}>{item.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {isLoading || !cod ? (
        <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            {events.map((entry) => {
              const copy = ORDER_EVENT_COPY[entry.event];
              const template = templates.find((item) => item._id === entry.template_id);
              const isCod = COD_EVENTS.includes(entry.event);
              const bodyVars = template?.body_variables || [];
              const unit = units[entry.event] || inferUnit(entry.delay_minutes);

              return (
                <div key={entry.event} className="rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-primary">{copy.title}</h3>
                        {PROMOTIONAL_ORDER_EVENTS.includes(entry.event) && (
                          <Badge className="text-[10px] bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/40 dark:text-violet-300 dark:border-violet-900">
                            Promotional
                          </Badge>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-gray-400">{copy.when}</p>
                    </div>
                    <Switch checked={entry.is_active} onCheckedChange={(value) => patchEvent(entry.event, { is_active: value })} />
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Template</Label>
                      <Select value={entry.template_id || ""} onValueChange={(value) => patchEvent(entry.event, { template_id: value })}>
                        <SelectTrigger><SelectValue placeholder="Pick an approved template" /></SelectTrigger>
                        <SelectContent>
                          {templates.map((item) => (
                            <SelectItem key={item._id} value={item._id}>{item.template_name} ({item.language})</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {DELAYED_EVENTS.includes(entry.event) ? (
                      <div className="space-y-2">
                        <Label>Send after</Label>
                        <div className="flex gap-2">
                          <Input
                            type="number"
                            min={1}
                            className="flex-1"
                            value={entry.delay_minutes ? entry.delay_minutes / UNIT_MINUTES[unit] : ""}
                            onChange={(event) => patchEvent(entry.event, {
                              delay_minutes: event.target.value === "" ? 0 : Math.round(Number(event.target.value) * UNIT_MINUTES[unit]),
                            })}
                          />
                          <Select
                            value={unit}
                            onValueChange={(value) => {
                              const next = value as DelayUnit;
                              // Keep the number on screen; only its unit changes.
                              const shown = entry.delay_minutes ? entry.delay_minutes / UNIT_MINUTES[unit] : 0;
                              setUnits((prev) => ({ ...prev, [entry.event]: next }));
                              patchEvent(entry.event, { delay_minutes: Math.round(shown * UNIT_MINUTES[next]) });
                            }}
                          >
                            <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="minutes">minutes</SelectItem>
                              <SelectItem value="hours">hours</SelectItem>
                              <SelectItem value="days">days</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <p className="text-[11px] text-slate-400">{DELAY_HINTS[entry.event]}</p>
                      </div>
                    ) : (
                      <div className="flex items-end">
                        <Button
                          variant="outline"
                          className="w-full"
                          disabled={isTesting || !entry.template_id}
                          onClick={() => runTest(entry.event)}
                        >
                          {testingEvent === entry.event ? <Loader2 size={15} className="mr-2 animate-spin" /> : <Send size={15} className="mr-2" />}
                          Send as a test
                        </Button>
                      </div>
                    )}
                  </div>

                  {isCod && (
                    <p className="mt-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3 py-2 text-[11px] text-slate-600 dark:text-gray-400">
                      The template needs two <strong>quick-reply</strong> buttons. The <strong>first</strong> confirms the order,
                      the <strong>second</strong> cancels it.
                    </p>
                  )}

                  {isCod && template && template.quick_reply_count < 2 && (
                    <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 px-3 py-2 text-[11px] text-amber-800 dark:text-amber-200">
                      <AlertTriangle size={13} className="mt-0.5 shrink-0" />
                      This template has {template.quick_reply_count} quick-reply button{template.quick_reply_count === 1 ? "" : "s"}, so the shopper
                      would have nothing to tap. Pick one with two.
                    </p>
                  )}

                  {entry.event === "feedback" && (
                    <p className="mt-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3 py-2 text-[11px] text-slate-600 dark:text-gray-400">
                      Give the template <strong>quick-reply</strong> buttons, for example Loved it · It was okay · Not happy — plain
                      words, as Meta refuses emojis in button labels. The shopper&apos;s tap is saved on the order, and they get the
                      thank-you text below.
                    </p>
                  )}

                  {entry.event === "feedback" && template && template.quick_reply_count === 0 && (
                    <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 px-3 py-2 text-[11px] text-amber-800 dark:text-amber-200">
                      <AlertTriangle size={13} className="mt-0.5 shrink-0" />
                      This template has no quick-reply buttons, so the shopper cannot answer with one tap.
                    </p>
                  )}

                  {entry.is_active && !entry.template_id && (
                    <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3 py-2 text-[11px] text-slate-600 dark:text-gray-400">
                      <AlertTriangle size={13} className="mt-0.5 shrink-0" />
                      On, but no template picked — it will not send.
                    </p>
                  )}

                  {bodyVars.length > 0 && (
                    <div className="mt-4">
                      <Label className="text-xs">Fill the template&apos;s placeholders</Label>
                      <div className="mt-2 space-y-2">
                        {bodyVars.map((variable) => (
                          <div key={variable.key} className="flex items-center gap-2">
                            <code className="w-24 shrink-0 rounded bg-slate-100 dark:bg-slate-800 px-2 py-1 text-[11px]">{`{{${variable.key}}}`}</code>
                            <Select
                              value={entry.variables_mapping?.[variable.key] || ""}
                              onValueChange={(value) => patchEvent(entry.event, {
                                variables_mapping: { ...entry.variables_mapping, [variable.key]: value },
                              })}
                            >
                              <SelectTrigger className="h-9"><SelectValue placeholder="Pick a value" /></SelectTrigger>
                              <SelectContent>
                                {variables.map((name) => (
                                  <SelectItem key={name} value={name}>{ORDER_VARIABLE_HINTS[name] || name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {DELAYED_EVENTS.includes(entry.event) && (
                    <div className="mt-4 flex justify-end">
                      <Button variant="outline" size="sm" disabled={isTesting || !entry.template_id} onClick={() => runTest(entry.event)}>
                        {testingEvent === entry.event ? <Loader2 size={14} className="mr-1.5 animate-spin" /> : <Send size={14} className="mr-1.5" />}
                        Send as a test
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}

            <div className="rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5">
              <h3 className="text-sm font-semibold text-primary">After the shopper taps</h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-gray-400">
                Sent as plain text — the shopper has just replied, so no template or approval is needed. You can use{" "}
                <code className="text-[11px]">{"{{order_number}}"}</code> and the other variables.
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>When they tap Confirm</Label>
                  <Textarea rows={3} value={cod.confirmed_text} onChange={(event) => setCod({ ...cod, confirmed_text: event.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>When they tap Cancel</Label>
                  <Textarea rows={3} value={cod.cancelled_text} onChange={(event) => setCod({ ...cod, cancelled_text: event.target.value })} />
                </div>
              </div>

              {feedback && (
                <div className="mt-4 space-y-2">
                  <Label>When they answer the feedback request</Label>
                  <Textarea rows={2} value={feedback.thanks_text} onChange={(event) => setFeedback({ ...feedback, thanks_text: event.target.value })} />
                </div>
              )}

              {store?.platform === "shopify" ? (
                <div className="mt-5 border-t border-slate-100 dark:border-(--card-border-color) pt-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Tag the order in Shopify</Label>
                      <p className="text-[11px] text-slate-400">So your own fulfilment flow can act on the answer.</p>
                    </div>
                    <Switch checked={cod.write_shopify_tags} onCheckedChange={(value) => setCod({ ...cod, write_shopify_tags: value })} />
                  </div>
                  {cod.write_shopify_tags && (
                    <div className="mt-3 grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label className="text-xs">Tag on Confirm</Label>
                        <Input value={cod.confirm_tag} onChange={(event) => setCod({ ...cod, confirm_tag: event.target.value })} />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Tag on Cancel</Label>
                        <Input value={cod.cancel_tag} onChange={(event) => setCod({ ...cod, cancel_tag: event.target.value })} />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="mt-5 border-t border-slate-100 dark:border-(--card-border-color) pt-4 text-xs text-slate-500 dark:text-gray-400">
                  Your store hears the answer through a webhook. In{" "}
                  <Link href={ROUTES.IntegrationTools} className="text-primary hover:underline">Integration Tools → Webhooks</Link>, subscribe
                  your store&apos;s URL to <strong>COD order confirmed</strong> and <strong>COD order cancelled</strong>.
                </p>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5">
              <h3 className="text-sm font-semibold text-primary">Send a test</h3>
              <p className="mt-1 text-[11px] text-slate-400">
                Uses a sample order. On a COD test the buttons work: tap one to see the reply. Nothing is tagged in Shopify.
              </p>
              <Input className="mt-3" value={testPhone} onChange={(event) => setTestPhone(event.target.value)} placeholder="919876543210" />
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-primary">Recent orders</h3>
                {loadingOrders && <Loader2 size={14} className="animate-spin text-slate-400" />}
              </div>
              {orders.length ? (
                <div className="mt-3 space-y-3">
                  {orders.slice(0, 15).map((order) => (
                    <div key={order._id} className="border-t border-slate-100 dark:border-(--card-border-color) pt-3 first:border-0 first:pt-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-slate-800 dark:text-gray-200">{order.order_number || order.external_order_id}</span>
                        <span className="text-xs tabular-nums text-slate-500">{money(order.total, order.currency)}</span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {order.payment_method === "cod" ? "COD" : order.payment_method === "prepaid" ? "Prepaid" : "Payment unknown"} · {order.status}
                        {order.payment_method === "cod" && ` · ${COD_STATE_LABELS[order.cod.state]}`}
                      </p>
                      {order.feedback?.answer && (
                        <p className="text-[11px] text-slate-600 dark:text-gray-300">
                          Feedback: <strong>{order.feedback.answer}</strong>
                        </p>
                      )}
                      {order.messages?.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {order.messages.map((message, index) => (
                            <Badge key={index} className={`text-[10px] ${MESSAGE_STATUS_STYLES[message.status] || ""}`} title={message.error || message.reason || ""}>
                              {humanEvent(message.event)}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-xs text-slate-500">No orders yet. They appear here as your store posts them.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default OrderMessagesPage;
