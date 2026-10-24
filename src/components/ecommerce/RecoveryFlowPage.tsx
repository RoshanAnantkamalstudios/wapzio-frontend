/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Badge } from "@/src/elements/ui/badge";
import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/elements/ui/select";
import { Switch } from "@/src/elements/ui/switch";
import { useGetEcommerceStoresQuery } from "@/src/redux/api/ecommerceStoreApi";
import {
  useGetRecoveryFlowQuery,
  useSendRecoveryTestMutation,
  useUpdateRecoveryFlowMutation,
} from "@/src/redux/api/cartRecoveryApi";
import CommonHeader from "@/src/shared/CommonHeader";
import PlanFeature from "@/src/shared/PlanFeature";
import RecoveryCopyDialog from "./RecoveryCopyDialog";
import { VARIABLE_HINTS, type RecoveryStep, type QuietHours } from "@/src/types/ecommerce";
import { AlertTriangle, BookOpen, Clock, Loader2, Plus, Send, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const RECOVERY_GUIDE = "/help_center/commerce-cart-order-messages/set-up-cart-recovery";

const MAX_STEPS = 5;

/** 20 → "20m", 180 → "3h", 1440 → "1 day" */
const humanDelay = (minutes: number) => {
  if (minutes < 60) return `${minutes}m`;
  if (minutes < 1440) return `${Math.round((minutes / 60) * 10) / 10}h`;
  const days = minutes / 1440;
  return days === 1 ? "1 day" : `${Math.round(days * 10) / 10} days`;
};

/** "21:00" → "9:00 PM", independent of the browser's own time format. */
const to12h = (value: string) => {
  const [hours, minutes] = (value || "").split(":").map(Number);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return value || "—";
  const period = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${period}`;
};

const RecoveryFlowPage = () => {
  const { data: storesData, isLoading: loadingStores } = useGetEcommerceStoresQuery();
  const stores = storesData?.data?.stores || [];

  const [storeId, setStoreId] = useState("");

  useEffect(() => {
    if (!storeId && stores.length) setStoreId(stores[0]._id);
  }, [stores, storeId]);

  const { data, isLoading, isFetching } = useGetRecoveryFlowQuery(storeId, { skip: !storeId });
  const [updateFlow, { isLoading: isSaving }] = useUpdateRecoveryFlowMutation();
  const [sendTest, { isLoading: isTesting }] = useSendRecoveryTestMutation();

  const [steps, setSteps] = useState<RecoveryStep[]>([]);
  const [quietHours, setQuietHours] = useState<QuietHours | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [dailyCap, setDailyCap] = useState(2);
  const [minValue, setMinValue] = useState(0);
  const [requireOptIn, setRequireOptIn] = useState(true);
  const [testPhone, setTestPhone] = useState("");
  const [isCopyDialogOpen, setIsCopyDialogOpen] = useState(false);

  const templates = data?.data?.templates || [];
  const variables = data?.data?.variables || [];
  const linkBase = data?.data?.recovery_link_base || "";

  useEffect(() => {
    const flow = data?.data?.flow;
    if (!flow) return;

    setSteps(flow.steps || []);
    setQuietHours(flow.quiet_hours);
    setIsActive(flow.is_active);
    setDailyCap(flow.max_messages_per_contact_per_day);
    setMinValue(flow.min_cart_value);
    setRequireOptIn(flow.require_opt_in);
  }, [data]);

  const patchStep = (index: number, patch: Partial<RecoveryStep>) => {
    setSteps((prev) => prev.map((step, i) => (i === index ? { ...step, ...patch } : step)));
  };

  const addStep = () => {
    if (steps.length >= MAX_STEPS) return;
    const last = steps[steps.length - 1];
    setSteps((prev) => [
      ...prev,
      {
        step: prev.length + 1,
        // Twice the previous gap: a sensible next nudge without asking the
        // merchant to invent a number.
        delay_minutes: last ? last.delay_minutes * 2 : 20,
        template_id: null,
        variables_mapping: {},
        discount_code: "",
        is_active: true,
      },
    ]);
  };

  const save = async (overrides: Record<string, unknown> = {}) => {
    try {
      await updateFlow({
        storeId,
        body: {
          steps,
          quiet_hours: quietHours || undefined,
          max_messages_per_contact_per_day: dailyCap,
          min_cart_value: minValue,
          require_opt_in: requireOptIn,
          ...overrides,
        },
      }).unwrap();
      toast.success("Recovery flow saved");
      return true;
    } catch (error: any) {
      toast.error(error?.data?.message || "Could not save the flow");
      return false;
    }
  };

  const toggleActive = async (next: boolean) => {
    const ok = await save({ is_active: next });
    if (ok) setIsActive(next);
  };

  const runTest = async (step: number) => {
    if (!testPhone.trim()) {
      toast.error("Enter a number to send the test to");
      return;
    }
    try {
      const result = await sendTest({ storeId, phone: testPhone.replace(/\D/g, ""), step }).unwrap();
      toast.success(result?.message || "Test sent");
    } catch (error: any) {
      toast.error(error?.data?.message || "Test failed");
    }
  };

  if (loadingStores) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!stores.length) {
    return (
      <>
        <CommonHeader title="Recovery Flows" description="Decide what WhatsApp sends after a cart is abandoned, and when." />
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-12 text-center">
          <h3 className="text-lg font-semibold text-primary">Connect a store first</h3>
          <p className="mt-1 text-sm text-slate-500">Recovery runs per store, so there is nothing to configure yet.</p>
        </div>
      </>
    );
  }

  return (
    <>
      <CommonHeader
        title="Recovery Flows"
        description="Decide what WhatsApp sends after a cart is abandoned, and when."
        rightContent={
          <div className="flex items-center gap-2">
            {/* Opened in its own tab: the guide is read while this screen is
                half-filled in, and navigating away would lose the edits. */}
            {/* Beside the manual path, never instead of it: picking an
                approved template on each step still works exactly as before. */}
            <PlanFeature feature="ai_prompts">
              <Button
                variant="outline"
                onClick={() => setIsCopyDialogOpen(true)}
                disabled={!storeId}
                className="h-12 gap-2"
              >
                <Sparkles size={16} />
                Write the copy with AI
              </Button>
            </PlanFeature>
            <a href={RECOVERY_GUIDE} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="h-12 gap-2">
                <BookOpen size={16} />
                Setup guide
              </Button>
            </a>
            <Button onClick={() => save()} disabled={isSaving} className="h-12">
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
            {stores.map((store) => (
              <SelectItem key={store._id} value={store._id}>{store.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) px-4 py-2.5">
          <Switch checked={isActive} onCheckedChange={toggleActive} disabled={isSaving} />
          <span className="text-sm font-semibold text-primary">
            {isActive ? "Recovery is on" : "Recovery is off"}
          </span>
        </div>

        {isFetching && <Loader2 size={16} className="animate-spin text-slate-400" />}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            {steps.map((step, index) => {
              const template = templates.find((item) => item._id === step.template_id);
              const bodyVars = template?.body_variables || [];

              return (
                <div
                  key={index}
                  className="rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                        {index + 1}
                      </span>
                      <span className="text-sm font-semibold text-primary">
                        Reminder {index + 1}
                      </span>
                      <Badge className="gap-1 bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300">
                        <Clock size={11} /> {humanDelay(step.delay_minutes)} after abandoning
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2">
                      <Switch
                        checked={step.is_active}
                        onCheckedChange={(value) => patchStep(index, { is_active: value })}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:text-red-600"
                        onClick={() => setSteps((prev) => prev.filter((_, i) => i !== index))}
                      >
                        <Trash2 size={15} />
                      </Button>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Send after (minutes)</Label>
                      {/* Emptying the field must leave it empty. Snapping "" to 1 meant
                          clearing "20" and typing "2" produced "12". An empty or zero
                          delay is refused by the API on save, with the step named. */}
                      <Input
                        type="number"
                        min={1}
                        value={step.delay_minutes || ""}
                        onChange={(event) =>
                          patchStep(index, {
                            delay_minutes: event.target.value === "" ? 0 : Number(event.target.value),
                          })
                        }
                      />
                      <p className="text-[11px] text-slate-400">
                        Counted from the shopper&apos;s last activity, so editing the cart pushes it back.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label>Template</Label>
                      <Select
                        value={step.template_id || ""}
                        onValueChange={(value) => patchStep(index, { template_id: value })}
                      >
                        <SelectTrigger><SelectValue placeholder="Pick an approved template" /></SelectTrigger>
                        <SelectContent>
                          {templates.map((item) => (
                            <SelectItem key={item._id} value={item._id}>
                              {item.template_name} ({item.language})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* An enabled step with no template is skipped at send time. It
                      looks armed on screen, which is exactly the kind of thing a
                      merchant only discovers by nothing arriving. */}
                  {step.is_active && !step.template_id && (
                    <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3 py-2 text-[11px] text-slate-600 dark:text-gray-400">
                      <AlertTriangle size={13} className="mt-0.5 shrink-0" />
                      <span>
                        This reminder is on but has no template, so it will never send. Pick one, or switch
                        the reminder off.
                      </span>
                    </p>
                  )}

                  {template && !template.has_dynamic_url_button && (
                    <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 px-3 py-2 text-[11px] text-amber-800 dark:text-amber-200">
                      <AlertTriangle size={13} className="mt-0.5 shrink-0" />
                      <span>
                        This template has no URL button with a placeholder, so the message cannot carry the
                        shopper back to their own cart. Add a website button linking to{" "}
                        {/* Taken from the API, not hardcoded: the redirect lives on the API host,
                            which is a different domain on test and prod. */}
                        <code className="rounded bg-white/60 dark:bg-black/20 px-1">{linkBase}</code>{" "}
                        and resubmit it to Meta.
                      </span>
                    </p>
                  )}

                  {bodyVars.length > 0 && (
                    <div className="mt-4">
                      <Label className="text-xs">Fill the template&apos;s placeholders</Label>
                      <div className="mt-2 space-y-2">
                        {bodyVars.map((variable) => (
                          <div key={variable.key} className="flex items-center gap-2">
                            <code className="w-24 shrink-0 rounded bg-slate-100 dark:bg-slate-800 px-2 py-1 text-[11px]">
                              {`{{${variable.key}}}`}
                            </code>
                            <Select
                              value={step.variables_mapping?.[variable.key] || ""}
                              onValueChange={(value) =>
                                patchStep(index, {
                                  variables_mapping: { ...step.variables_mapping, [variable.key]: value },
                                })
                              }
                            >
                              <SelectTrigger className="h-9"><SelectValue placeholder="Pick a value" /></SelectTrigger>
                              <SelectContent>
                                {variables.map((name) => (
                                  <SelectItem key={name} value={name}>
                                    {VARIABLE_HINTS[name] || name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Discount code (optional)</Label>
                      <Input
                        value={step.discount_code}
                        onChange={(event) => patchStep(index, { discount_code: event.target.value.toUpperCase() })}
                        placeholder="CART10"
                      />
                    </div>
                    <div className="flex items-end">
                      <Button
                        variant="outline"
                        className="w-full"
                        disabled={isTesting || !step.template_id}
                        onClick={() => runTest(step.step)}
                      >
                        {isTesting ? <Loader2 size={15} className="mr-2 animate-spin" /> : <Send size={15} className="mr-2" />}
                        Send this step as a test
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}

            {steps.length < MAX_STEPS && (
              <Button variant="outline" onClick={addStep} className="w-full">
                <Plus size={16} className="mr-2" /> Add another reminder
              </Button>
            )}
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5">
              <h3 className="text-sm font-semibold text-primary">Send a test</h3>
              <p className="mt-1 text-[11px] text-slate-400">
                Uses a sample cart, so no real shopper is touched and no cart changes.
              </p>
              <Input
                className="mt-3"
                value={testPhone}
                onChange={(event) => setTestPhone(event.target.value)}
                placeholder="917709638776"
              />
            </div>

            {quietHours && (
              <div className="rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-primary">Quiet hours</h3>
                  <Switch
                    checked={quietHours.enabled}
                    onCheckedChange={(value) => setQuietHours({ ...quietHours, enabled: value })}
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  Cart reminders, feedback and reorder messages due inside this window wait until it ends — they are
                  never dropped.
                </p>
                {/* One per row: side by side, the boxes were too narrow for the
                    browser to show AM/PM, and 9 PM read as 9 AM. */}
                <div className="mt-3 grid gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">From</Label>
                    <Input
                      type="time"
                      value={quietHours.start}
                      onChange={(event) => setQuietHours({ ...quietHours, start: event.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">To</Label>
                    <Input
                      type="time"
                      value={quietHours.end}
                      onChange={(event) => setQuietHours({ ...quietHours, end: event.target.value })}
                    />
                  </div>
                </div>
                <div className="mt-3 space-y-1.5">
                  <Label className="text-xs">Timezone</Label>
                  <Input
                    value={quietHours.timezone}
                    onChange={(event) => setQuietHours({ ...quietHours, timezone: event.target.value })}
                    placeholder="Asia/Kolkata"
                  />
                </div>

                {/* Spelled out in 12-hour time, whatever the browser's own time
                    format, so the window cannot be misread. */}
                {quietHours.enabled && quietHours.start !== quietHours.end && (
                  <p className="mt-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 px-3 py-2 text-[11px] text-slate-600 dark:text-gray-300">
                    Held back from <strong>{to12h(quietHours.start)}</strong> to <strong>{to12h(quietHours.end)}</strong>
                    {quietHours.start > quietHours.end ? " the next morning" : ""} ({quietHours.timezone || "Asia/Kolkata"}).
                  </p>
                )}

                {/* Equal times are a zero-length window: the toggle reads as on
                    while nothing is ever held back. Silently doing nothing is the
                    worst of the three possible behaviours, so say so. */}
                {quietHours.enabled && quietHours.start === quietHours.end && (
                  <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 px-3 py-2 text-[11px] text-amber-800 dark:text-amber-200">
                    <AlertTriangle size={13} className="mt-0.5 shrink-0" />
                    <span>
                      From and To are the same, so this window is empty and nothing will ever be held back.
                      Set two different times, or switch quiet hours off.
                    </span>
                  </p>
                )}
              </div>
            )}

            <div className="rounded-xl border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5 space-y-4">
              <h3 className="text-sm font-semibold text-primary">Limits</h3>

              <div className="space-y-1.5">
                <Label className="text-xs">Max carts reminded per contact per day</Label>
                <Input
                  type="number"
                  min={1}
                  max={10}
                  value={dailyCap || ""}
                  onChange={(event) => setDailyCap(event.target.value === "" ? 0 : Number(event.target.value))}
                />
                <p className="text-[11px] text-slate-400">
                  A shopper who abandons several carts in a day is only chased about this many. A cart
                  already being reminded always gets the rest of its reminders.
                </p>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Minimum cart value</Label>
                <Input
                  type="number"
                  min={0}
                  value={minValue || ""}
                  placeholder="0"
                  onChange={(event) => setMinValue(event.target.value === "" ? 0 : Number(event.target.value))}
                />
                <p className="text-[11px] text-slate-400">
                  Below this, the reminders cost more than the cart is worth. 0 means no minimum.
                </p>
              </div>

              <div className="flex items-center justify-between">
                <Label className="text-xs">Require marketing consent</Label>
                <Switch checked={requireOptIn} onCheckedChange={setRequireOptIn} />
              </div>

              <div className="flex items-center justify-between opacity-60">
                <Label className="text-xs">Stop when the order arrives</Label>
                <Switch checked disabled />
              </div>
              <p className="text-[11px] text-slate-400">
                Always on. A shopper who has paid never gets another reminder.
              </p>
            </div>
          </div>
        </div>
      )}

      <RecoveryCopyDialog
        open={isCopyDialogOpen}
        onClose={() => setIsCopyDialogOpen(false)}
        storeId={storeId}
      />
    </>
  );
};

export default RecoveryFlowPage;
