/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/src/elements/ui/button";
import { Checkbox } from "@/src/elements/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Switch } from "@/src/elements/ui/switch";
import {
  ExternalWebhook,
  ExternalWebhookEvent,
  ExternalWebhookHeader,
  useCreateExternalWebhookMutation,
  useDeleteExternalWebhookMutation,
  useGetExternalWebhookDeliveriesQuery,
  useGetExternalWebhooksQuery,
  useRegenerateExternalWebhookSecretMutation,
  useTestExternalWebhookMutation,
  useToggleExternalWebhookMutation,
  useUpdateExternalWebhookMutation,
} from "@/src/redux/api/externalWebhookApi";
import CommonHeader from "@/src/shared/CommonHeader";
import ConfirmModal from "@/src/shared/ConfirmModal";
import { DataTable } from "@/src/shared/DataTable";
import { Column } from "@/src/types/shared";
import { formatDate } from "@/src/utils";
import { AlertTriangle, Check, ClipboardList, Copy, Eye, EyeOff, Pencil, Plus, RefreshCw, Trash2, Webhook, Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import Can from "../shared/Can";
import CodeBlock from "./CodeBlock";

const EVENT_OPTIONS: { id: ExternalWebhookEvent; label: string; description: string }[] = [
  {
    id: "message.received",
    label: "Incoming message",
    description: "A customer sent you a WhatsApp message — text, image, audio, document, location or a button reply.",
  },
  {
    id: "message.sent",
    label: "Message sent",
    description:
      "You sent a customer a message — an agent reply, a chatbot or flow reply, a template, a campaign, or a send through the API.",
  },
  {
    id: "message.status",
    label: "Message status",
    description: "A message you sent was marked sent, delivered, read or failed.",
  },
  {
    id: "order.cod_confirmed",
    label: "COD order confirmed",
    description: "A shopper tapped Confirm on a Cash on Delivery confirmation message.",
  },
  {
    id: "order.cod_cancelled",
    label: "COD order cancelled",
    description: "A shopper tapped Cancel on a Cash on Delivery confirmation message.",
  },
  {
    id: "order.feedback",
    label: "Order feedback",
    description: "A shopper answered a feedback message with one of its quick-reply buttons.",
  },
];

const SAMPLE_PAYLOAD = `{
  "event": "message.received",
  "sent_at": "2026-08-14T10:22:31.412Z",
  "data": {
    "message": {
      "id": "66bd21f0c4a1d9f2c3b45678",
      "wamid": "wamid.HBgMOTE5ODc2NTQzMjEwFQIAEhgU...",
      "conversation_id": "66b1f0c2e4a1d9f2c3b45678",
      "from": "919876543210",
      "to": "917776953337",
      "contact": { "name": "Ramesh Patil", "wa_id": "919876543210" },
      "type": "text",
      "text": "Haan, kal 3 baje kar sakte hain?",
      "media": null,
      "interactive": null,
      "reply_to": null,
      "timestamp": "2026-08-14T10:22:29.000Z",
      "raw": { "...": "Meta's original message object" }
    }
  }
}`;

const SAMPLE_MEDIA_PAYLOAD = `"type": "document",
"text": "Invoice for August",          // the caption, null when there is none
"media": {
  "url": "https://api.wapzio.com/media/whatsapp/2026/08/ab12cd34.pdf",
  "mime_type": "application/pdf",
  "file_name": "invoice-aug.pdf",
  "id": "1234567890123456"
}`;

const VERIFY_SNIPPET = `// Node — reject anything that is not genuinely from Wapzio
const crypto = require("crypto");

function verify(req, secret) {
  const ts  = req.headers["x-wapzio-timestamp"];
  const sig = req.headers["x-wapzio-signature"];      // "sha256=<hex>"
  const raw = req.rawBody;                            // the body BEFORE JSON.parse

  // Replay guard: refuse anything older than 5 minutes.
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;

  const expected = "sha256=" + crypto
    .createHmac("sha256", secret)
    .update(ts + "." + raw)
    .digest("hex");

  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}`;

const emptyForm = {
  name: "",
  url: "",
  events: ["message.received"] as ExternalWebhookEvent[],
  custom_headers: [] as ExternalWebhookHeader[],
};

const WebhookManager = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<ExternalWebhook | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [secretShownFor, setSecretShownFor] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [regenerateId, setRegenerateId] = useState<string | null>(null);
  const [deliveriesFor, setDeliveriesFor] = useState<ExternalWebhook | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);

  const { data: result, isLoading, isFetching, refetch } = useGetExternalWebhooksQuery({ page, limit, search: searchTerm || undefined });
  const [createWebhook, { isLoading: isCreating }] = useCreateExternalWebhookMutation();
  const [updateWebhook, { isLoading: isUpdating }] = useUpdateExternalWebhookMutation();
  const [toggleWebhook] = useToggleExternalWebhookMutation();
  const [testWebhook] = useTestExternalWebhookMutation();
  const [regenerateSecret, { isLoading: isRegenerating }] = useRegenerateExternalWebhookSecretMutation();
  const [deleteWebhook, { isLoading: isDeleting }] = useDeleteExternalWebhookMutation();

  const webhooks = result?.data || [];
  const totalCount = result?.pagination?.totalItems || 0;

  const copy = async (value: string, label = "Copied") => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(label);
    } catch {
      toast.error("Could not copy — select the value and copy it manually.");
    }
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setIsFormOpen(true);
  };

  const openEdit = (webhook: ExternalWebhook) => {
    setEditing(webhook);
    setForm({
      name: webhook.name,
      url: webhook.url,
      events: webhook.events?.length ? webhook.events : ["message.received"],
      custom_headers: webhook.custom_headers || [],
    });
    setErrors({});
    setIsFormOpen(true);
  };

  const handleSubmit = async () => {
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors.name = "Name is required";
    if (!form.url.trim()) nextErrors.url = "URL is required";
    if (form.url.trim() && !/^https?:\/\//i.test(form.url.trim())) nextErrors.url = "URL must start with http:// or https://";
    if (!form.events.length) nextErrors.events = "Select at least one event";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const body = {
      name: form.name.trim(),
      url: form.url.trim(),
      events: form.events,
      custom_headers: form.custom_headers.filter((h) => h.key.trim()),
    };

    try {
      if (editing) {
        await updateWebhook({ id: editing.id, body }).unwrap();
        toast.success("Webhook updated");
      } else {
        await createWebhook(body).unwrap();
        toast.success("Webhook created — send a test event to confirm your server receives it.");
      }
      setIsFormOpen(false);
    } catch (error: any) {
      toast.error(error?.data?.message || "Could not save the webhook");
    }
  };

  const handleToggle = async (webhook: ExternalWebhook) => {
    try {
      await toggleWebhook(webhook.id).unwrap();
      toast.success(webhook.is_active ? "Webhook paused" : "Webhook activated");
    } catch (error: any) {
      toast.error(error?.data?.message || "Could not change the status");
    }
  };

  const handleTest = async (webhook: ExternalWebhook) => {
    setTestingId(webhook.id);
    try {
      const response = await testWebhook({ id: webhook.id, event: webhook.events?.[0] }).unwrap();
      if (response.success) {
        toast.success(response.message || "Test event delivered");
      } else {
        toast.error(response.message || "Test event failed");
      }
    } catch (error: any) {
      toast.error(error?.data?.message || "Test event failed");
    } finally {
      setTestingId(null);
    }
  };

  const handleRegenerate = async () => {
    if (!regenerateId) return;
    try {
      const response = await regenerateSecret(regenerateId).unwrap();
      toast.success(response.message || "Secret regenerated");
      setSecretShownFor(regenerateId);
      setRegenerateId(null);
    } catch (error: any) {
      toast.error(error?.data?.message || "Could not regenerate the secret");
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteWebhook(deleteId).unwrap();
      toast.success("Webhook deleted");
      setDeleteId(null);
    } catch (error: any) {
      toast.error(error?.data?.message || "Could not delete the webhook");
    }
  };

  const setHeader = (index: number, patch: Partial<ExternalWebhookHeader>) => {
    setForm((prev) => ({
      ...prev,
      custom_headers: prev.custom_headers.map((h, i) => (i === index ? { ...h, ...patch } : h)),
    }));
  };

  const columns: Column<ExternalWebhook>[] = [
    {
      header: "Name",
      accessorKey: "name",
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-primary flex items-center justify-center shrink-0">
            <Webhook size={14} />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-slate-900 dark:text-white truncate">{row.name}</p>
            <p className="text-[11px] text-slate-400 font-mono truncate max-w-64" title={row.url}>
              {row.url}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: "Events",
      cell: (row) => (
        <div className="flex flex-wrap gap-1">
          {(row.events || []).map((event) => (
            <span key={event} className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md bg-slate-100 dark:bg-(--dark-body) text-slate-600 dark:text-slate-300">
              {event}
            </span>
          ))}
        </div>
      ),
    },
    {
      header: "Secret",
      cell: (row) => (
        <div className="flex items-center gap-2">
          <code className="text-xs font-mono bg-slate-100 dark:bg-(--dark-body) px-2 py-1 rounded text-slate-600 dark:text-emerald-400 max-w-52 truncate">
            {secretShownFor === row.id ? row.secret : "whsec_••••••••••••••••"}
          </code>
          <Button variant="outline" size="icon" title={secretShownFor === row.id ? "Hide" : "Reveal"} className="h-8 w-8 border-none bg-[unset]! text-slate-500 hover:text-primary" onClick={() => setSecretShownFor(secretShownFor === row.id ? null : row.id)}>
            {secretShownFor === row.id ? <EyeOff size={14} /> : <Eye size={14} />}
          </Button>
          <Button variant="outline" size="icon" title="Copy secret" className="h-8 w-8 border-none bg-[unset]! text-slate-500 hover:text-primary" onClick={() => copy(row.secret, "Secret copied")}>
            <Copy size={14} />
          </Button>
        </div>
      ),
    },
    {
      header: "Last delivery",
      cell: (row) => {
        const stats = row.stats || {};
        if (!stats.last_delivery_at) {
          return <span className="text-xs text-slate-400">No deliveries yet</span>;
        }
        const ok = !!stats.last_status_code && stats.last_status_code >= 200 && stats.last_status_code < 300;
        return (
          <div className="text-xs">
            <span className={ok ? "text-primary font-bold" : "text-red-500 font-bold"}>{stats.last_status_code || "failed"}</span>
            <span className="text-slate-400"> · {formatDate(stats.last_delivery_at)}</span>
            <p className="text-[10px] text-slate-400 mt-0.5">
              {stats.total_deliveries || 0} sent · {stats.total_failed || 0} failed
            </p>
          </div>
        );
      },
    },
    {
      header: "Status",
      cell: (row) => (
        <Can permission="update.external_webhooks">
          <Switch checked={row.is_active} onCheckedChange={() => handleToggle(row)} className="data-[state=checked]:bg-primary" />
        </Can>
      ),
    },
    {
      header: "Actions",
      className: "text-right",
      cell: (row) => (
        <div className="flex items-center justify-end gap-1">
          <Can permission="update.external_webhooks">
            <Button variant="outline" size="icon" title="Send test event" disabled={testingId === row.id} className="w-9 h-9 border-none bg-[unset]! text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/10" onClick={() => handleTest(row)}>
              <Zap size={14} className={testingId === row.id ? "animate-pulse" : ""} />
            </Button>
          </Can>
          <Button variant="outline" size="icon" title="Delivery logs" className="w-9 h-9 border-none bg-[unset]! text-slate-500 hover:text-primary hover:bg-slate-100 dark:hover:bg-(--table-hover)" onClick={() => setDeliveriesFor(row)}>
            <ClipboardList size={14} />
          </Button>
          <Can permission="update.external_webhooks">
            <Button variant="outline" size="icon" title="Regenerate secret" className="w-9 h-9 border-none bg-[unset]! text-slate-500 hover:text-primary hover:bg-slate-100 dark:hover:bg-(--table-hover)" onClick={() => setRegenerateId(row.id)}>
              <RefreshCw size={14} />
            </Button>
            <Button variant="outline" size="icon" title="Edit" className="w-9 h-9 border-none bg-[unset]! text-primary hover:bg-primary/10" onClick={() => openEdit(row)}>
              <Pencil size={14} />
            </Button>
          </Can>
          <Can permission="delete.external_webhooks">
            <Button variant="outline" size="icon" title="Delete" className="w-9 h-9 border-none bg-[unset]! text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => setDeleteId(row.id)}>
              <Trash2 size={14} />
            </Button>
          </Can>
        </div>
      ),
    },
  ];

  return (
    <div className="p-4 md:p-8 pb-20 pt-0! overflow-y-auto h-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 custom-scrollbar">
      <CommonHeader
        title="Outbound Webhooks"
        description="Wapzio POSTs WhatsApp events to your own server the moment they happen — incoming replies and delivery receipts."
        onSearch={(value: string) => {
          setSearchTerm(value);
          setPage(1);
        }}
        searchTerm={searchTerm}
        searchPlaceholder="Search webhooks..."
        onRefresh={() => {
          refetch();
          toast.success("Webhooks refreshed");
        }}
        onAddClick={openCreate}
        addLabel="Add Webhook"
        addPermission="create.external_webhooks"
        isLoading={isLoading}
      />

      {/* The two panels below are the whole integration contract. An integrator should be
          able to wire this up without asking us for a spec. */}
      <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 shrink-0 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-primary flex items-center justify-center">
            <Webhook size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-slate-900 dark:text-white">What lands on your URL</p>
            <p className="text-sm text-slate-600 dark:text-gray-400 mt-1">
              A JSON <span className="font-mono text-xs">POST</span> per event. Answer <span className="font-mono text-xs">2xx</span> within 10 seconds — anything else is retried 3 more times (5s, 10s, 20s).
            </p>
          </div>
        </div>

        <CodeBlock code={SAMPLE_PAYLOAD} language="json" />

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Image / audio / document</p>
          <p className="text-sm text-slate-600 dark:text-gray-400 mb-2">
            Same shape — only <span className="font-mono text-xs">type</span> and <span className="font-mono text-xs">media</span> change. The URL is directly downloadable, no second API call needed.
          </p>
          <CodeBlock code={SAMPLE_MEDIA_PAYLOAD} language="json" />
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5 space-y-4">
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">Verifying the request</p>
          <p className="text-sm text-slate-600 dark:text-gray-400 mt-1">
            Every delivery carries <span className="font-mono text-xs">X-Wapzio-Signature</span>, <span className="font-mono text-xs">X-Wapzio-Timestamp</span>, <span className="font-mono text-xs">X-Wapzio-Event</span> and <span className="font-mono text-xs">X-Wapzio-Delivery</span>. The signature is an HMAC-SHA256 of <span className="font-mono text-xs">timestamp + &quot;.&quot; + raw body</span>, keyed with this webhook&apos;s secret.
          </p>
        </div>
        <CodeBlock code={VERIFY_SNIPPET} language="javascript" />
      </div>

      <DataTable
        data={webhooks}
        columns={columns}
        isLoading={isLoading}
        isFetching={isFetching}
        totalCount={totalCount}
        page={page}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={(value: number) => {
          setLimit(value);
          setPage(1);
        }}
        enableSelection={false}
        getRowId={(item) => item.id}
        emptyMessage="No outbound webhooks yet. Add one to start receiving WhatsApp events on your own server."
      />

      {/* Create / edit */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-150 max-h-[90vh] overflow-y-auto custom-scrollbar dark:bg-(--card-color) dark:border-(--card-border-color)">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-(--dark-body) text-primary flex items-center justify-center">
                <Plus size={18} />
              </div>
              {editing ? "Edit webhook" : "Add webhook"}
            </DialogTitle>
            <DialogDescription>Wapzio will POST the selected events to this URL as they happen.</DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-2">
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-slate-700 dark:text-gray-300">Name</Label>
              <Input placeholder="n8n inbound" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-11 rounded-lg" />
              {errors.name && <p className="text-[11px] text-red-500 font-medium">{errors.name}</p>}
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold text-slate-700 dark:text-gray-300">Endpoint URL</Label>
              <Input placeholder="https://n8n.example.com/webhook/wa-inbound" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} className="h-11 rounded-lg font-mono text-sm" />
              {errors.url && <p className="text-[11px] text-red-500 font-medium">{errors.url}</p>}
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold text-slate-700 dark:text-gray-300">Events</Label>
              <div className="space-y-2">
                {EVENT_OPTIONS.map((option) => {
                  const checked = form.events.includes(option.id);
                  return (
                    <label key={option.id} className="flex items-start gap-3 rounded-lg border border-slate-200 dark:border-(--card-border-color) p-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-(--table-hover) transition-colors">
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(value) =>
                          setForm((prev) => ({
                            ...prev,
                            events: value === true ? [...prev.events, option.id] : prev.events.filter((e) => e !== option.id),
                          }))
                        }
                        className="mt-0.5"
                      />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-slate-900 dark:text-white">{option.label}</span>
                        <span className="block text-xs text-slate-500 dark:text-gray-400 mt-0.5">{option.description}</span>
                        <span className="block text-[10px] font-mono text-slate-400 mt-1">{option.id}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
              {errors.events && <p className="text-[11px] text-red-500 font-medium">{errors.events}</p>}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-semibold text-slate-700 dark:text-gray-300">Custom headers (optional)</Label>
                <Button
                  variant="outline"
                  className="h-8 px-3 text-xs rounded-lg"
                  onClick={() => setForm((prev) => ({ ...prev, custom_headers: [...prev.custom_headers, { key: "", value: "" }] }))}
                >
                  Add header
                </Button>
              </div>
              <p className="text-xs text-slate-500 dark:text-gray-400">
                Sent with every delivery — use this for a gateway token your server already expects (for example n8n header auth).
              </p>
              {form.custom_headers.map((header, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Input placeholder="Authorization" value={header.key} onChange={(e) => setHeader(index, { key: e.target.value })} className="h-10 rounded-lg font-mono text-xs" />
                  <Input placeholder="Bearer ..." value={header.value} onChange={(e) => setHeader(index, { value: e.target.value })} className="h-10 rounded-lg font-mono text-xs" />
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-10 w-10 shrink-0 border-none text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                    onClick={() => setForm((prev) => ({ ...prev, custom_headers: prev.custom_headers.filter((_, i) => i !== index) }))}
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <div className="flex gap-2 w-full">
              <Button variant="outline" onClick={() => setIsFormOpen(false)} className="flex-1 rounded-lg h-11">
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={isCreating || isUpdating} className="flex-1 rounded-lg text-white h-11">
                {isCreating || isUpdating ? "Saving..." : editing ? "Save changes" : "Create webhook"}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Deliveries */}
      <Dialog open={!!deliveriesFor} onOpenChange={(open) => !open && setDeliveriesFor(null)}>
        <DialogContent className="sm:max-w-4xl! max-w-[calc(100%-2rem)] max-h-[90vh] overflow-hidden flex flex-col dark:bg-(--card-color) dark:border-(--card-border-color)">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ClipboardList size={18} className="text-primary" />
              Deliveries — {deliveriesFor?.name}
            </DialogTitle>
            <DialogDescription>Every HTTP attempt against your URL, newest first. Kept for 30 days.</DialogDescription>
          </DialogHeader>
          {deliveriesFor && <DeliveriesTable webhookId={deliveriesFor.id} />}
          <DialogFooter>
            <Button onClick={() => setDeliveriesFor(null)} className="rounded-lg text-white h-11 px-8">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmModal
        isOpen={!!regenerateId}
        onClose={() => setRegenerateId(null)}
        onConfirm={handleRegenerate}
        isLoading={isRegenerating}
        title="Regenerate signing secret"
        subtitle="The current secret stops working immediately. Deliveries signed with the new secret will fail verification on your server until you update it there."
        confirmText="Regenerate"
        variant="danger"
      />

      <ConfirmModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        isLoading={isDeleting}
        title="Delete webhook"
        subtitle="Events will stop reaching this URL immediately. This cannot be undone."
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
};

const DeliveriesTable = ({ webhookId }: { webhookId: string }) => {
  const [page, setPage] = useState(1);
  const { data, isLoading, isFetching } = useGetExternalWebhookDeliveriesQuery({ id: webhookId, page, limit: 10 });
  const [expanded, setExpanded] = useState<string | null>(null);

  const deliveries = data?.data || [];

  if (isLoading) {
    return <div className="py-10 text-center text-sm text-slate-400">Loading deliveries…</div>;
  }

  if (!deliveries.length) {
    return (
      <div className="py-10 text-center">
        <p className="text-sm text-slate-500 dark:text-gray-400">No deliveries yet.</p>
        <p className="text-xs text-slate-400 mt-1">Send a test event, or wait for the next matching WhatsApp event.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-1">
      {deliveries.map((delivery) => (
        <div key={delivery.id} className="rounded-lg border border-slate-200 dark:border-(--card-border-color) p-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 min-w-0">
              {delivery.success ? <Check size={14} className="text-primary shrink-0" /> : <AlertTriangle size={14} className="text-red-500 shrink-0" />}
              <span className="text-xs font-mono text-slate-600 dark:text-slate-300 truncate">{delivery.event}</span>
              {delivery.is_test && <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">test</span>}
              <span className="text-[10px] text-slate-400">attempt {delivery.attempt}</span>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className={delivery.success ? "text-primary font-bold" : "text-red-500 font-bold"}>{delivery.status_code || "no response"}</span>
              <span className="text-slate-400">{delivery.duration_ms ?? "–"} ms</span>
              <span className="text-slate-400">{formatDate(delivery.created_at)}</span>
              <Button variant="outline" className="h-7 px-2 text-[11px] rounded-md" onClick={() => setExpanded(expanded === delivery.id ? null : delivery.id)}>
                {expanded === delivery.id ? "Hide" : "Payload"}
              </Button>
            </div>
          </div>

          {delivery.error && <p className="text-[11px] text-red-500 mt-2 break-all">{delivery.error}</p>}

          {expanded === delivery.id && (
            <pre className="mt-3 text-[11px] font-mono bg-slate-900 dark:bg-slate-950 text-emerald-400 rounded-lg p-3 overflow-x-auto max-h-64 custom-scrollbar">
              {JSON.stringify(delivery.payload, null, 2)}
            </pre>
          )}
        </div>
      ))}

      <div className="flex items-center justify-between pt-2">
        <Button variant="outline" disabled={page <= 1 || isFetching} onClick={() => setPage((p) => Math.max(1, p - 1))} className="h-9 px-4 rounded-lg text-xs">
          Previous
        </Button>
        <span className="text-xs text-slate-400">
          Page {data?.pagination?.currentPage || 1} of {data?.pagination?.totalPages || 1}
        </span>
        <Button variant="outline" disabled={isFetching || (data?.pagination ? page >= data.pagination.totalPages : true)} onClick={() => setPage((p) => p + 1)} className="h-9 px-4 rounded-lg text-xs">
          Next
        </Button>
      </div>
    </div>
  );
};

export default WebhookManager;
