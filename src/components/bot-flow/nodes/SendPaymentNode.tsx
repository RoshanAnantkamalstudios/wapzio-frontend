/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Textarea } from "@/src/elements/ui/textarea";
import { useListGatewaysQuery } from "@/src/redux/api/paymentGatewayApi";
import { useReactFlow } from "@xyflow/react";
import { CreditCard, ExternalLink } from "lucide-react";
import { useState } from "react";
import { BaseNode } from "./BaseNode";

/**
 * Asks the contact for money, mid-conversation.
 *
 * The builder had no payment node, so a bot that charged a fee pasted a
 * payment-form URL onto a link button. That works, and nothing then knows about
 * it: no transaction, no webhook to mark it paid, no later step able to ask
 * whether it was. The site-visit fee on the bot this platform was proved on is
 * exactly that, and "wire the confirmation up by hand" is still an open item on
 * its list.
 *
 * This node mints a real link through the account's own gateway and records a
 * transaction, so the payment webhook marks it paid like any other. A fixed
 * form URL is still a perfectly good answer — it is a Call To Action, and this
 * node says so rather than pretending to be one.
 */
export function SendPaymentNode({ data, id }: any) {
  const { setNodes } = useReactFlow();
  const [touched, setTouched] = useState(false);
  const { data: gatewaysResponse, isLoading } = useListGatewaysQuery();

  const gateways = (gatewaysResponse as any)?.data || [];
  const active = gateways.filter((gateway: any) => gateway.is_active !== false);

  const amount = data.amount ?? "";
  const errors: string[] = [];
  if (touched || data.forceValidation) {
    if (!(Number(amount) > 0)) errors.push("An amount greater than zero is required.");
    if (!data.gateway_config_id) errors.push("Pick the gateway that will take the payment.");
  }

  const update = (patch: Record<string, any>) => {
    if (!touched) setTouched(true);
    setNodes((nodes) =>
      nodes.map((node) =>
        node.id === id ? { ...node, data: { ...node.data, ...patch } } : node,
      ),
    );
  };

  return (
    <BaseNode
      id={id}
      title="Take a Payment"
      icon={<CreditCard size={16} />}
      iconBgColor="bg-emerald-600"
      iconColor="text-white"
      borderColor="border-emerald-200"
      handleColor="bg-green-500!"
      errors={errors}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-2 space-y-1">
            <Label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
              Amount
            </Label>
            <Input
              type="number"
              min={1}
              placeholder="30"
              value={amount}
              onFocus={() => setTouched(true)}
              onChange={(e) => update({ amount: e.target.value })}
              className={`h-8 bg-white text-xs dark:bg-(--card-color) ${
                (touched || data.forceValidation) && !(Number(amount) > 0) ? "border-red-400" : ""
              }`}
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
              Currency
            </Label>
            <Input
              placeholder="INR"
              value={data.currency ?? "INR"}
              onChange={(e) => update({ currency: e.target.value.toUpperCase().slice(0, 3) })}
              className="h-8 bg-white text-xs uppercase dark:bg-(--card-color)"
            />
          </div>
        </div>

        <div className="space-y-1">
          <Label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
            Payment gateway
          </Label>
          <select
            value={data.gateway_config_id ?? ""}
            onFocus={() => setTouched(true)}
            onChange={(e) => update({ gateway_config_id: e.target.value })}
            className={`h-8 w-full rounded-md border bg-white px-2 text-xs dark:bg-(--card-color) ${
              (touched || data.forceValidation) && !data.gateway_config_id
                ? "border-red-400"
                : "border-gray-200 dark:border-(--card-border-color)"
            }`}
          >
            <option value="">{isLoading ? "Loading…" : "Choose a gateway"}</option>
            {active.map((gateway: any) => (
              <option key={gateway._id} value={gateway._id}>
                {gateway.gateway_name || gateway.provider} {gateway.mode ? `(${gateway.mode})` : ""}
              </option>
            ))}
          </select>
          {!isLoading && active.length === 0 && (
            <p className="text-[10px] text-amber-600 dark:text-amber-400">
              No active gateway on this account. Add one under Payment Gateways — or,
              for a fixed payment-form link, use a <strong>Call to Action</strong> node
              instead.
            </p>
          )}
        </div>

        <div className="space-y-1">
          <Label className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
            What it is for
          </Label>
          <Textarea
            placeholder="Site visit booking fee"
            value={data.description ?? ""}
            onChange={(e) => update({ description: e.target.value })}
            className="min-h-[48px] resize-none bg-white text-xs dark:bg-(--card-color)"
          />
          <p className="text-[10px] text-gray-400">
            Shown to the contact and on the gateway page. Placeholders work.
          </p>
        </div>

        <div className="flex gap-2 rounded-md border border-emerald-100 bg-emerald-50 p-2 dark:border-emerald-900/30 dark:bg-emerald-900/10">
          <ExternalLink size={11} className="mt-0.5 shrink-0 text-emerald-600" />
          <p className="text-[10px] leading-tight text-emerald-700 dark:text-emerald-400">
            A real payment link is created and recorded, so the payment webhook marks it
            paid and a later step can read{" "}
            <code className="rounded bg-emerald-100 px-0.5 dark:bg-emerald-800/30">
              {"{{payment_link}}"}
            </code>
            . The simulator never mints one.
          </p>
        </div>
      </div>
    </BaseNode>
  );
}
