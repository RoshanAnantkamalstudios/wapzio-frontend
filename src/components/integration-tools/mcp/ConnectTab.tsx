/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { AlertTriangle, Check, Copy, Eye, FilePlus2, Key, Plus, Send, ShieldCheck } from "lucide-react";
import { Button } from "@/src/elements/ui/button";
import { Checkbox } from "@/src/elements/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/src/elements/ui/dialog";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import Can from "@/src/components/shared/Can";
import CodeBlock from "../CodeBlock";
import { PUBLIC_API_BASE_URL } from "../apiMeta";
import { useCreateMcpKeyMutation } from "@/src/redux/api/mcpApi";
import { MCP_SCOPES, type McpScope } from "@/src/types/mcp";

export const MCP_URL = `${PUBLIC_API_BASE_URL}/api/mcp`;

const KEY_PLACEHOLDER = "<your-wapzio-api-key>";

// navigator.clipboard is undefined outside a secure context; fall back like ApiKeyManager does.
const copyToClipboard = async (value: string) => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
};

const ConnectTab = () => {
  const { t } = useTranslation();
  const [createKey, { isLoading: isCreating }] = useCreateMcpKeyMutation();
  const [createOpen, setCreateOpen] = useState(false);
  const [keyName, setKeyName] = useState("");
  const [scopes, setScopes] = useState<McpScope[]>(["read", "campaigns:draft"]);
  // The full key exists in the browser for this one dialog only (server keeps a sha256 hash).
  const [newKey, setNewKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [client, setClient] = useState<"claude_web" | "claude_code" | "claude_desktop" | "cursor">("claude_web");

  const scopeMeta: Record<McpScope, { label: string; desc: string; icon: ReactNode }> = {
    read: {
      label: t("mcp_scope_read", "Read"),
      desc: t("mcp_scope_read_desc", "Templates, contacts, segments, tags, campaign status and insights. Always on."),
      icon: <Eye size={14} />,
    },
    "campaigns:draft": {
      label: t("mcp_scope_draft", "Draft campaigns"),
      desc: t("mcp_scope_draft_desc", "Create campaign drafts. Nothing is sent."),
      icon: <FilePlus2 size={14} />,
    },
    "campaigns:send": {
      label: t("mcp_scope_send", "Request sends"),
      desc: t("mcp_scope_send_desc", "Ask you for approval and send after you approve. Every send still needs your approval."),
      icon: <Send size={14} />,
    },
    "templates:draft": {
      label: t("mcp_scope_template_draft", "Draft templates"),
      desc: t("mcp_scope_template_draft_desc", "Create WhatsApp template drafts. Nothing is submitted to Meta."),
      icon: <FilePlus2 size={14} />,
    },
    "templates:submit": {
      label: t("mcp_scope_template_submit", "Request template submissions"),
      desc: t("mcp_scope_template_submit_desc", "Ask you for approval and submit a template to Meta after you approve. Every submission still needs your approval."),
      icon: <Send size={14} />,
    },
  };

  const toggleScope = (s: McpScope, on: boolean) => {
    if (s === "read") return;
    setScopes((prev) => (on ? Array.from(new Set([...prev, s])) : prev.filter((x) => x !== s)));
  };

  const handleCreate = async () => {
    if (!keyName.trim()) {
      toast.error(t("enter_key_name_error", "Please enter a key name"));
      return;
    }
    try {
      const res = await createKey({ name: keyName.trim(), scopes }).unwrap();
      if (res.success && res.api_key) {
        setCreateOpen(false);
        setKeyName("");
        setCopiedKey(false);
        setNewKey(res.api_key);
        toast.success(t("create_success", "Created successfully"));
      }
    } catch (err: any) {
      toast.error(err?.data?.message || t("create_key_failed", "Failed to create key"));
    }
  };

  const handleCopy = async (value: string, which: "key" | "url") => {
    const ok = await copyToClipboard(value);
    if (ok) {
      if (which === "key") setCopiedKey(true);
      else setCopiedUrl(true);
      toast.success(t("copied", "Copied"));
    } else {
      toast.error(t("api_key_copy_failed", "Could not copy automatically — select the text and copy it manually."));
    }
  };

  const snippets: Record<typeof client, { title: string; hint: string; code?: string; language?: string; steps?: string[] }> = {
    claude_web: {
      title: "Claude.ai / ChatGPT",
      hint: t("mcp_claude_web_hint", "No key, no terminal — just sign in. Best for non-technical teammates."),
      steps: [
        t("mcp_claude_web_step1", "Open Claude.ai (or ChatGPT) → Settings → Connectors → Add custom connector."),
        t("mcp_claude_web_step2", "Paste the MCP server URL from above and click Connect."),
        t("mcp_claude_web_step3", "You'll be sent to Wapzio's own login page — sign in like you normally would."),
        t("mcp_claude_web_step4", "Review what the assistant is asking for and click Allow. That's it — no key to copy.")
      ]
    },
    claude_code: {
      title: "Claude Code",
      hint: t("mcp_claude_code_hint", "Run once in your terminal, then ask Claude about your Wapzio account."),
      language: "bash",
      code: `claude mcp add --transport http wapzio ${MCP_URL} --header "Authorization: Bearer ${KEY_PLACEHOLDER}"`,
    },
    claude_desktop: {
      title: "Claude Desktop",
      hint: t("mcp_claude_desktop_hint", "Add this to claude_desktop_config.json (Settings → Developer → Edit Config) and restart Claude Desktop."),
      language: "json",
      code: JSON.stringify(
        {
          mcpServers: {
            wapzio: {
              command: "npx",
              args: ["-y", "mcp-remote", MCP_URL, "--header", "Authorization:${AUTH_HEADER}"],
              env: { AUTH_HEADER: `Bearer ${KEY_PLACEHOLDER}` },
            },
          },
        },
        null,
        2
      ),
    },
    cursor: {
      title: "Cursor / other MCP clients",
      hint: t("mcp_cursor_hint", "Any client that supports remote MCP servers with a custom header (Cursor: .cursor/mcp.json)."),
      language: "json",
      code: JSON.stringify(
        { mcpServers: { wapzio: { url: MCP_URL, headers: { Authorization: `Bearer ${KEY_PLACEHOLDER}` } } } },
        null,
        2
      ),
    },
  };

  return (
    <div className="space-y-6">
      {/* How it works */}
      <div className="rounded-lg border border-emerald-100 dark:border-emerald-500/20 bg-emerald-50/60 dark:bg-emerald-500/10 p-5">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 shrink-0 rounded-lg bg-white dark:bg-emerald-500/20 text-primary flex items-center justify-center">
            <ShieldCheck size={18} />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-slate-900 dark:text-white">{t("mcp_how_title", "The AI never sends on its own")}</p>
            <p className="text-sm text-slate-600 dark:text-gray-400 mt-1 leading-relaxed">
              {t(
                "mcp_how_desc",
                "Connected assistants (Claude, Cursor, …) can read your templates and contacts and prepare campaign drafts. Every send comes to you as an approval request — in the assistant's own dialog or in the Approvals tab here — and only an approved request can be sent, once, within 15 minutes."
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Endpoint */}
      <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5">
        <p className="font-semibold text-slate-900 dark:text-white">{t("mcp_server_url", "MCP server URL")}</p>
        <p className="text-sm text-slate-600 dark:text-gray-400 mt-1">{t("mcp_server_url_desc", "Streamable HTTP. Authenticate with a Wapzio API key as a Bearer token.")}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <code className="text-xs font-mono bg-slate-50 dark:bg-(--dark-body) border border-slate-200 dark:border-(--card-border-color) text-slate-700 dark:text-emerald-400 px-3 py-2 rounded-lg break-all">{MCP_URL}</code>
          <Button variant="outline" size="sm" onClick={() => handleCopy(MCP_URL, "url")} className="rounded-lg h-9 flex items-center gap-2">
            {copiedUrl ? <Check size={14} className="text-primary" /> : <Copy size={14} />}
            {t("copy", "Copy")}
          </Button>
        </div>
      </div>

      {/* Key */}
      <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-semibold text-slate-900 dark:text-white">{t("mcp_key_title", "Create a key for your assistant")}</p>
            <p className="text-sm text-slate-600 dark:text-gray-400 mt-1">
              {t("mcp_key_desc", "Only needed for Claude Code, Claude Desktop or Cursor. Claude.ai and ChatGPT sign in directly and don't need a key. Keys from the API Credentials tab also work, but are read-only for assistants.")}
            </p>
          </div>
          <Can permission="create.api_key">
            <Button onClick={() => setCreateOpen(true)} className="h-10 px-4 rounded-lg text-white font-semibold flex items-center gap-2">
              <Plus size={16} />
              {t("mcp_create_key", "Create assistant key")}
            </Button>
          </Can>
        </div>
      </div>

      {/* Client setup */}
      <div className="rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) p-5 space-y-4">
        <p className="font-semibold text-slate-900 dark:text-white">{t("mcp_setup_title", "Connect your assistant")}</p>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(snippets) as Array<typeof client>).map((k) => (
            <Button
              key={k}
              variant={client === k ? "default" : "outline"}
              size="sm"
              onClick={() => setClient(k)}
              className={client === k ? "rounded-lg text-white" : "rounded-lg"}
            >
              {snippets[k].title}
            </Button>
          ))}
        </div>
        <p className="text-sm text-slate-600 dark:text-gray-400">{snippets[client].hint}</p>
        {snippets[client].steps ? (
          <ol className="space-y-2 list-decimal list-inside">
            {snippets[client].steps!.map((step, i) => (
              <li key={i} className="text-sm text-slate-700 dark:text-gray-300 leading-relaxed">{step}</li>
            ))}
          </ol>
        ) : (
          <>
            <CodeBlock code={snippets[client].code!} language={snippets[client].language!} />
            <p className="text-xs text-slate-500 dark:text-gray-500">
              {t("mcp_setup_replace", "Replace {{placeholder}} with the key from Step 1.", { placeholder: KEY_PLACEHOLDER })}
            </p>
          </>
        )}
      </div>

      {/* Create dialog */}
      <Dialog
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open);
          if (!open) setKeyName("");
        }}
      >
        <DialogContent className="sm:max-w-125 dark:bg-(--card-color) dark:border-(--card-border-color)">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-(--dark-body) text-primary flex items-center justify-center">
                <Key size={16} />
              </div>
              {t("mcp_create_key", "Create assistant key")}
            </DialogTitle>
            <DialogDescription>{t("mcp_create_key_desc", "Choose what the assistant may do with this key. You can always revoke it from API Credentials.")}</DialogDescription>
          </DialogHeader>

          <div className="py-2 space-y-5">
            <div className="space-y-2 flex flex-col">
              <Label className="text-sm font-semibold text-slate-700 dark:text-gray-300">{t("key_name_label", "Key name")}</Label>
              <Input placeholder={t("mcp_key_name_placeholder", "e.g. Claude on my laptop")} value={keyName} onChange={(e) => setKeyName(e.target.value)} className="rounded-lg h-11 border-(--input-border-color) bg-(--input-color) dark:border-(--card-border-color)" autoFocus />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold text-slate-700 dark:text-gray-300">{t("mcp_scopes_label", "Permissions")}</Label>
              <div className="space-y-2">
                {MCP_SCOPES.map((s) => {
                  const checked = scopes.includes(s);
                  return (
                    <label key={s} className="flex items-start gap-3 rounded-lg border border-slate-200 dark:border-(--card-border-color) p-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-(--table-hover)">
                      <Checkbox checked={checked} disabled={s === "read"} onCheckedChange={(v) => toggleScope(s, v === true)} className="mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                          <span className="text-primary">{scopeMeta[s].icon}</span>
                          {scopeMeta[s].label}
                          <code className="text-[10px] font-mono text-slate-400">{s}</code>
                        </p>
                        <p className="text-xs text-slate-500 dark:text-gray-500 mt-0.5">{scopeMeta[s].desc}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <DialogFooter>
            <div className="flex gap-2 w-full">
              <Button variant="outline" onClick={() => setCreateOpen(false)} className="flex-1 rounded-lg h-11">
                {t("cancel", "Cancel")}
              </Button>
              <Button onClick={handleCreate} disabled={isCreating} className="flex-1 rounded-lg text-white h-11">
                {isCreating ? t("creating", "Creating…") : t("create_key", "Create key")}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reveal dialog: the only time the full key is readable. */}
      <Dialog open={!!newKey} onOpenChange={(open) => !open && setNewKey(null)}>
        <DialogContent className="sm:max-w-125 dark:bg-(--card-color) dark:border-(--card-border-color)" onInteractOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-(--dark-body) text-primary flex items-center justify-center">
                <Key size={16} />
              </div>
              {t("api_key_created_title", "API key created")}
            </DialogTitle>
            <DialogDescription>{t("api_key_created_desc", "Copy this key now and store it somewhere safe.")}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-3">
              <AlertTriangle size={16} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <p className="text-xs font-medium leading-relaxed text-amber-800 dark:text-amber-300">
                {t("api_key_created_warning", "This is the only time the full key is shown. We store a one-way hash of it, so it cannot be displayed again. If you lose it, delete this key and generate a new one.")}
              </p>
            </div>
            <code className="block w-full break-all cursor-text select-all rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-slate-50 dark:bg-(--dark-body) px-3 py-3 font-mono text-xs leading-relaxed text-slate-800 dark:text-emerald-400">{newKey}</code>
          </div>
          <DialogFooter>
            <div className="flex gap-2 w-full">
              <Button variant="outline" onClick={() => newKey && handleCopy(newKey, "key")} className="flex-1 rounded-lg h-11 flex items-center justify-center gap-2">
                {copiedKey ? <Check size={16} className="text-primary" /> : <Copy size={16} />}
                {copiedKey ? t("copied", "Copied") : t("copy_api_key", "Copy API Key")}
              </Button>
              <Button onClick={() => setNewKey(null)} className="flex-1 rounded-lg text-white h-11">
                {copiedKey ? t("done", "Done") : t("api_key_saved_it", "I have saved it")}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ConnectTab;
