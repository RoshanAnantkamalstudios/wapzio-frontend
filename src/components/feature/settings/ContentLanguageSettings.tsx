"use client";

import { Button } from "@/src/elements/ui/button";
import { Label } from "@/src/elements/ui/label";
import { Switch } from "@/src/elements/ui/switch";
import { cn } from "@/src/lib/utils";
import {
  CONTENT_LANGUAGES,
  DEFAULT_CONTENT_LANGUAGE,
  normalizeLanguage,
} from "@/src/lib/contentLanguages";
import ConfirmModal from "@/src/shared/ConfirmModal";
import { Check, Globe, Loader2, Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

/**
 * Which languages this account writes to CONTACTS in.
 *
 * Not the panel language — that is a per-user display preference. This decides
 * what a customer on WhatsApp receives, which is an account-wide decision with
 * consequences for every flow already built.
 */

interface CatalogEntry {
  code: string;
  label: string;
  native: string;
  direction: "ltr" | "rtl";
  supports_meta_template: boolean;
}

const STATIC_CATALOG: CatalogEntry[] = CONTENT_LANGUAGES.map((lang) => ({
  code: lang.code,
  label: lang.label,
  native: lang.native,
  direction: lang.dir,
  supports_meta_template: lang.meta !== null,
}));

export default function ContentLanguageSettings() {
  const [catalog, setCatalog] = useState<CatalogEntry[]>(STATIC_CATALOG);
  const [enabled, setEnabled] = useState<string[]>([DEFAULT_CONTENT_LANGUAGE]);
  const [defaultLanguage, setDefaultLanguage] = useState<string>(DEFAULT_CONTENT_LANGUAGE);
  const [promptEnabled, setPromptEnabled] = useState(false);

  const [saved, setSaved] = useState<{ enabled: string[]; default: string; prompt: boolean } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmRemoval, setConfirmRemoval] = useState<string[] | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const response = await fetch("/api/content-languages");
        const payload = await response.json();
        if (cancelled) return;

        if (!response.ok || !payload?.success) {
          toast.error(payload?.message || "Could not load the content languages.");
          return;
        }

        const list: string[] = (payload.data?.enabled || [])
          .map(normalizeLanguage)
          .filter(Boolean);
        const base = normalizeLanguage(payload.data?.default) || list[0] || DEFAULT_CONTENT_LANGUAGE;

        if (Array.isArray(payload.data?.catalog) && payload.data.catalog.length > 0) {
          setCatalog(payload.data.catalog);
        }
        setEnabled(list.length > 0 ? list : [DEFAULT_CONTENT_LANGUAGE]);
        setDefaultLanguage(base);
        setPromptEnabled(payload.data?.prompt_enabled === true);
        setSaved({
          enabled: list.length > 0 ? list : [DEFAULT_CONTENT_LANGUAGE],
          default: base,
          prompt: payload.data?.prompt_enabled === true,
        });
      } catch {
        if (!cancelled) toast.error("Could not reach the server.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const removed = useMemo(
    () => (saved ? saved.enabled.filter((code) => !enabled.includes(code)) : []),
    [saved, enabled],
  );

  const isDirty = useMemo(() => {
    if (!saved) return false;
    return (
      saved.default !== defaultLanguage ||
      saved.prompt !== promptEnabled ||
      saved.enabled.length !== enabled.length ||
      saved.enabled.some((code) => !enabled.includes(code))
    );
  }, [saved, enabled, defaultLanguage, promptEnabled]);

  const toggle = (code: string) => {
    setEnabled((current) => {
      if (current.includes(code)) {
        // The default cannot be switched off while it is the default — it is the
        // language every button id, condition and routing key is built from.
        if (code === defaultLanguage) {
          toast.error("Make another language the default before switching this one off.");
          return current;
        }
        if (current.length === 1) {
          toast.error("At least one language has to stay on.");
          return current;
        }
        return current.filter((c) => c !== code);
      }
      return [...current, code];
    });
  };

  const persist = async () => {
    setIsSaving(true);
    try {
      const response = await fetch("/api/content-languages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled,
          default: defaultLanguage,
          prompt_enabled: promptEnabled,
        }),
      });
      const payload = await response.json();

      if (!response.ok || !payload?.success) {
        toast.error(payload?.message || "Could not save the languages.");
        return;
      }

      const affected = payload.data?.flows_with_translations || 0;
      toast.success(
        affected > 0 && removed.length > 0
          ? `Saved. ${affected} flow${affected === 1 ? "" : "s"} still hold text in the language you switched off — it is kept, not deleted.`
          : "Content languages saved.",
      );

      setSaved({ enabled: [...enabled], default: defaultLanguage, prompt: promptEnabled });
    } catch {
      toast.error("Could not reach the server.");
    } finally {
      setIsSaving(false);
      setConfirmRemoval(null);
    }
  };

  const handleSave = () => {
    // Switching a language off stops every flow sending it. That is reversible —
    // the text stays on the nodes — but it is not obvious, so it is said out loud
    // before it happens rather than reported after.
    if (removed.length > 0) {
      setConfirmRemoval(removed);
      return;
    }
    persist();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-sm text-gray-400">
        <Loader2 size={16} className="animate-spin" />
        Loading languages…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-600 dark:bg-sky-500/10">
          <Globe size={20} />
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
            Customer languages
          </h2>
          <p className="mt-0.5 text-[13px] leading-relaxed text-gray-500 dark:text-gray-400">
            The languages you write to customers in. Switch one on and every text field in the
            automation builder grows a tab for it, so one flow serves every language instead of
            one flow per language. This is separate from the language your own dashboard is in.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-gray-100 dark:border-(--card-border-color)">
        <div className="border-b border-gray-100 px-4 py-3 dark:border-(--card-border-color)">
          <Label className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
            Available languages
          </Label>
        </div>

        <div className="grid grid-cols-1 gap-2 p-4 sm:grid-cols-2 lg:grid-cols-3">
          {catalog.map((lang) => {
            const isOn = enabled.includes(lang.code);
            const isDefault = lang.code === defaultLanguage;

            return (
              <div
                key={lang.code}
                className={cn(
                  "rounded-lg border p-3 transition-colors",
                  isOn
                    ? "border-sky-200 bg-sky-50/40 dark:border-sky-500/30 dark:bg-sky-500/5"
                    : "border-gray-100 dark:border-(--card-border-color)",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggle(lang.code)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-semibold text-gray-800 dark:text-gray-100">
                        {lang.native}
                      </span>
                      {isOn && <Check size={13} className="shrink-0 text-sky-600" />}
                    </div>
                    <div className="truncate text-[11px] text-gray-400">{lang.label}</div>
                  </button>

                  <Switch checked={isOn} onCheckedChange={() => toggle(lang.code)} />
                </div>

                {isOn && (
                  <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-sky-100/70 pt-2 dark:border-sky-500/20">
                    <button
                      type="button"
                      disabled={isDefault}
                      onClick={() => setDefaultLanguage(lang.code)}
                      className={cn(
                        "rounded px-1.5 py-0.5 text-[10px] font-semibold transition-colors",
                        isDefault
                          ? "bg-sky-600 text-white"
                          : "text-sky-700 hover:bg-sky-100 dark:text-sky-400 dark:hover:bg-sky-500/10",
                      )}
                    >
                      {isDefault ? "Default" : "Make default"}
                    </button>

                    {!lang.supports_meta_template && (
                      <span
                        className="text-[10px] text-amber-600 dark:text-amber-500"
                        title="WhatsApp has no approved-template language for this. Flow messages work normally; Send Template nodes fall back to another language."
                      >
                        no WhatsApp template
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-gray-100 p-4 dark:border-(--card-border-color)">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <Label className="text-sm font-semibold text-gray-800 dark:text-gray-100">
              Ask new contacts to pick a language
            </Label>
            <p className="mt-0.5 text-[12px] leading-relaxed text-gray-500 dark:text-gray-400">
              Off by default. An extra question at the top of every first conversation costs you
              something, so most accounts are better served dropping an <strong>Ask Language</strong>{" "}
              node into the one or two flows where it belongs.
            </p>
          </div>
          <Switch
            checked={promptEnabled}
            onCheckedChange={setPromptEnabled}
            disabled={enabled.length < 2}
          />
        </div>
      </div>

      <div className="rounded-lg border border-gray-100 bg-gray-50/60 p-3 text-[12px] leading-relaxed text-gray-500 dark:border-(--card-border-color) dark:bg-(--page-body-bg) dark:text-gray-400">
        <strong className="text-gray-700 dark:text-gray-300">About the default.</strong> It is more
        than a fallback: button IDs, branch conditions and routing keys are all built from the
        default language so that they do not move when a customer switches theirs. Changing it after
        flows are built changes those keys, so set it once and leave it alone.
      </div>

      <div className="flex items-center justify-end gap-3">
        {isDirty && <span className="text-[11px] text-amber-600">Unsaved changes</span>}
        <Button onClick={handleSave} disabled={!isDirty || isSaving} className="gap-2">
          {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          {isSaving ? "Saving…" : "Save languages"}
        </Button>
      </div>

      <ConfirmModal
        isOpen={confirmRemoval !== null}
        onClose={() => setConfirmRemoval(null)}
        onConfirm={persist}
        isLoading={isSaving}
        variant="warning"
        title="Switch off these languages?"
        subtitle={
          `Flows will stop sending ${(confirmRemoval || [])
            .map((code) => catalog.find((l) => l.code === code)?.label || code)
            .join(", ")}. Contacts set to one of them will be written to in the default language instead. ` +
          "Any text you have already translated is kept on the nodes, so switching the language back on restores it exactly."
        }
        confirmText="Switch off"
      />
    </div>
  );
}
