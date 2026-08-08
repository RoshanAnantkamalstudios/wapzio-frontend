/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Textarea } from "@/src/elements/ui/textarea";
import { ROUTES } from "@/src/constants";
import { useGetCatalogueSettingsQuery, useUpdateCatalogueSettingsMutation } from "@/src/redux/api/catalogueSettingsApi";
import type { CatalogueSettings } from "@/src/types/catalogue";
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Loader2,
  MapPin,
  MessagesSquare,
  Save,
  ShoppingCart,
  Store,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

type StepField = keyof CatalogueSettings;

interface Step {
  key: StepField;
  label: string;
  when: string;
  icon: React.ReactNode;
  placeholder: string;
  /** Empty is legitimate — the built-in wording is used instead. */
  optional?: boolean;
  multiline?: boolean;
  maxLength?: number;
}

// Ordered as the customer experiences them, so the page reads as the flow.
const STEPS: Step[] = [
  {
    key: "cart_review_body",
    label: "Cart review — intro line",
    when: "Sent the moment a cart arrives, above the itemised order",
    icon: <ShoppingCart size={18} />,
    placeholder: "Optional line above the order summary, e.g. Thanks for your order!",
    optional: true,
    multiline: true,
  },
  {
    key: "cart_review_footer",
    label: "Cart review — footer",
    when: "Small grey line under the Confirm and Cancel buttons",
    icon: <ShoppingCart size={18} />,
    placeholder: "Leave empty to send no footer",
    optional: true,
  },
  {
    key: "confirm_button_text",
    label: "Confirm button",
    when: "The button the customer taps to accept the order",
    icon: <CheckCircle2 size={18} />,
    placeholder: "Yes, I confirm!",
    maxLength: 20,
  },
  {
    key: "cancel_button_text",
    label: "Cancel button",
    when: "The button that cancels the order",
    icon: <Ban size={18} />,
    placeholder: "Cancel order",
    maxLength: 20,
  },
  {
    key: "order_confirmed_message",
    label: "After Confirm",
    when: "Thank-you sent once they confirm — status becomes Confirmed",
    icon: <CheckCircle2 size={18} />,
    placeholder: "Thank you for confirming your order!",
    multiline: true,
  },
  {
    key: "fulfilment_prompt_message",
    label: "How to receive the order",
    when: "Asks Self Pickup / In Store / Delivery, built from your enabled methods",
    icon: <Truck size={18} />,
    placeholder: "How would you like to receive your order?",
    multiline: true,
  },
  {
    key: "self_pickup_message",
    label: "Chose Self Pickup",
    when: "Confirmation for pickup — status becomes Ready to Ship",
    icon: <Store size={18} />,
    placeholder: "Thanks! We'll let you know when it's ready to collect.",
    multiline: true,
  },
  {
    key: "in_store_message",
    label: "Chose In Store",
    when: "Confirmation for in-store — status becomes Ready to Ship",
    icon: <Store size={18} />,
    placeholder: "Thanks! We'll be waiting for you.",
    multiline: true,
  },
  {
    key: "address_message",
    label: "Chose Delivery — ask for address",
    when: "Sent with WhatsApp's address form, or as text if that is unavailable",
    icon: <MapPin size={18} />,
    placeholder: "Please share your delivery address.",
    multiline: true,
  },
  {
    key: "address_received_message",
    label: "Address received",
    when: "Confirmation once the address is in — status becomes Ready to Ship",
    icon: <MapPin size={18} />,
    placeholder: "Thanks! We've saved your delivery address.",
    multiline: true,
  },
  {
    key: "order_cancelled_message",
    label: "Order cancelled",
    when: "Sent when the customer taps Cancel",
    icon: <Ban size={18} />,
    placeholder: "Your order has been cancelled.",
    multiline: true,
  },
];

const PLACEHOLDERS = [
  "order_id",
  "customer_name",
  "total",
  "subtotal",
  "shipping",
  "discount",
  "items",
  "items_count",
  "address",
  "business_name",
];

const ConversationCopySection = () => {
  const { data, isLoading } = useGetCatalogueSettingsQuery();
  const [updateSettings, { isLoading: isSaving }] = useUpdateCatalogueSettingsMutation();

  const settings = data?.data?.settings;

  // The exact wording that goes out when a box is left empty. Shown as the
  // placeholder so the operator reads the real message rather than a summary of
  // it, while the field stays genuinely empty — which is what keeps an unedited
  // step following any later improvement to that text.
  const defaults = data?.data?.conversation_defaults || {};

  const [form, setForm] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!settings) return;
    const next: Record<string, string> = {};
    STEPS.forEach((step) => {
      next[step.key as string] = (settings as any)[step.key] || "";
    });
    setForm(next);
  }, [settings]);

  const isDirty = useMemo(() => {
    if (!settings) return false;
    return STEPS.some((step) => (form[step.key as string] || "") !== ((settings as any)[step.key] || ""));
  }, [form, settings]);

  const handleSave = async () => {
    const body = new FormData();
    // Only the conversation keys are sent. Posting the whole settings object
    // would let this page silently overwrite the storefront identity and
    // shipping rules that live on another screen.
    STEPS.forEach((step) => body.append(step.key as string, form[step.key as string] ?? ""));

    try {
      await updateSettings(body).unwrap();
      toast.success("Conversation messages saved");
    } catch (error: any) {
      toast.error(error?.data?.error || error?.data?.message || "Failed to save");
    }
  };

  const conversationOn = !!settings?.auto_conversation_enabled;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-slate-400">
        <Loader2 className="animate-spin" size={20} />
        Loading...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!conversationOn && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 dark:border-amber-500/30 dark:bg-amber-500/10">
          <div className="flex items-start gap-2.5">
            <AlertTriangle size={17} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div className="text-sm">
              <p className="font-bold text-amber-800 dark:text-amber-300">The automatic conversation is off</p>
              <p className="text-xs text-amber-700 dark:text-amber-400">
                These messages are saved but never sent until you switch it on. Customers currently get only the single
                acknowledgement below.
              </p>
            </div>
          </div>
          <Link
            href={ROUTES.CatalogueSettings}
            className="rounded-lg bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
          >
            Turn it on
          </Link>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-(--card-border-color) dark:bg-(--card-color)">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-(--card-border-color)">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-primary/10 p-2 text-primary">
              <MessagesSquare size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">Order Conversation</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                What the bot says at each step, from cart to ready-to-ship. Leave a box empty to use the built-in wording.
              </p>
            </div>
          </div>
          <Button
            onClick={handleSave}
            disabled={isSaving || !isDirty}
            className="h-11 gap-2 rounded-lg bg-primary px-6 font-bold text-white disabled:opacity-50"
          >
            {isSaving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
            Save Messages
          </Button>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2.5 dark:bg-(--page-body-bg)">
          <span className="mr-1 text-[11px] font-bold uppercase tracking-wide text-slate-400">Placeholders</span>
          {PLACEHOLDERS.map((name) => (
            <code
              key={name}
              className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] text-primary dark:bg-(--card-color)"
            >{`{{${name}}}`}</code>
          ))}
        </div>

        <div className="space-y-4">
          {STEPS.map((step, index) => (
            <div
              key={step.key as string}
              className="rounded-lg border border-slate-100 p-4 dark:border-(--card-border-color)"
            >
              <div className="mb-2.5 flex items-start gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-500 dark:bg-(--page-body-bg)">
                  {index + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <Label className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                    <span className="text-primary">{step.icon}</span>
                    {step.label}
                    {step.optional && (
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-(--page-body-bg)">
                        optional
                      </span>
                    )}
                  </Label>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{step.when}</p>
                </div>
              </div>

              {(() => {
                const value = form[step.key as string] || "";
                const builtIn = defaults[step.key as string] || "";
                const usingDefault = !value.trim();
                // Falls back to the short hint only for steps that genuinely
                // have no built-in text (the two optional cart-review fields).
                const placeholder = builtIn || step.placeholder;

                return (
                  <>
                    {step.multiline ? (
                      <Textarea
                        value={value}
                        onChange={(e) => setForm((p) => ({ ...p, [step.key as string]: e.target.value }))}
                        placeholder={placeholder}
                        className="min-h-20 dark:border-(--card-border-color) dark:bg-(--page-body-bg)"
                      />
                    ) : (
                      <Input
                        value={value}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            [step.key as string]: step.maxLength
                              ? e.target.value.slice(0, step.maxLength)
                              : e.target.value,
                          }))
                        }
                        placeholder={placeholder}
                        maxLength={step.maxLength}
                        className="h-11 dark:border-(--card-border-color) dark:bg-(--page-body-bg)"
                      />
                    )}

                    <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[11px] text-slate-400">
                        {usingDefault
                          ? builtIn
                            ? "Grey text above is what is sent now. Type to replace it."
                            : "Nothing is sent for this step unless you write something."
                          : "Using your wording. Clear the box to go back to the built-in text."}
                      </p>
                      {step.maxLength && (
                        <span className="text-[11px] text-slate-400">
                          {value.length}/{step.maxLength} · WhatsApp rejects longer button titles
                        </span>
                      )}
                    </div>
                  </>
                );
              })()}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ConversationCopySection;
