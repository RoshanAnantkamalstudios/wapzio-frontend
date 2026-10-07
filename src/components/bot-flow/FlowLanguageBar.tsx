"use client";

import { Button } from "@/src/elements/ui/button";
import { cn } from "@/src/lib/utils";
import { CONTENT_LANGUAGE_MAP, languageLabel } from "@/src/lib/contentLanguages";
import { Languages, Loader2, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { useFlowLanguage } from "./FlowLanguageContext";
import { applyNodeTranslations, pendingTranslations } from "./contentFields";

/**
 * The canvas-level language switch, plus the one-click machine translation.
 *
 * Hidden entirely for a single-language tenant: a product that shows a tab strip
 * with one tab in it has made every user pay attention to a feature they are not
 * using.
 */

interface FlowLanguageBarProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  nodes: any[];
  /** Writes translated node data back onto the canvas, keyed by node id. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onApplyTranslations: (updates: Record<string, any>) => void;
}

export function FlowLanguageBar({ nodes, onApplyTranslations }: FlowLanguageBarProps) {
  const { languages, defaultLanguage, activeLanguage, setActiveLanguage, isMultilingual } =
    useFlowLanguage();
  const [isTranslating, setIsTranslating] = useState(false);
  const [notice, setNotice] = useState<{ tone: "ok" | "warn" | "error"; text: string } | null>(null);

  /**
   * Everything on the canvas with source text but nothing in the current tab.
   *
   * Computed from the live nodes rather than from the last save, so the count
   * drops as the tenant types.
   */
  const outstanding = useMemo(() => {
    if (activeLanguage === defaultLanguage) return [];
    return nodes.flatMap((node) =>
      pendingTranslations(node?.data, activeLanguage, defaultLanguage).map((field) => ({
        nodeId: node.id,
        ...field,
      })),
    );
  }, [nodes, activeLanguage, defaultLanguage]);

  if (!isMultilingual) return null;

  const translateMissing = async () => {
    setNotice(null);
    if (outstanding.length === 0) {
      setNotice({ tone: "ok", text: `Nothing left to translate in ${languageLabel(activeLanguage)}.` });
      return;
    }

    setIsTranslating(true);
    try {
      const response = await fetch("/api/content-languages/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target_language: activeLanguage,
          source_language: defaultLanguage,
          // Namespaced by node id so two nodes with a field at the same path
          // cannot collide and overwrite one another.
          items: outstanding.map((field) => ({
            path: `${field.nodeId}::${field.path}`,
            text: field.source,
            max_length: field.limit,
          })),
        }),
      });

      const payload = await response.json();
      if (!response.ok || !payload?.success) {
        setNotice({ tone: "error", text: payload?.message || "The translation could not be completed." });
        return;
      }

      const byNode: Record<string, Record<string, string>> = {};
      for (const [key, text] of Object.entries(payload.data?.translations || {})) {
        const separator = key.indexOf("::");
        if (separator < 0) continue;
        const nodeId = key.slice(0, separator);
        const path = key.slice(separator + 2);
        byNode[nodeId] = byNode[nodeId] || {};
        byNode[nodeId][path] = text as string;
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const updates: Record<string, any> = {};
      let applied = 0;
      for (const node of nodes) {
        const map = byNode[node.id];
        if (!map || Object.keys(map).length === 0) continue;
        updates[node.id] = applyNodeTranslations(node.data, activeLanguage, map, defaultLanguage);
        applied += Object.keys(map).length;
      }

      if (applied > 0) onApplyTranslations(updates);

      const warnings = payload.data?.warnings || [];
      setNotice(
        warnings.length > 0
          ? {
            tone: "warn",
            // Named rather than counted: "3 fields need attention" sends a tenant
            // hunting across forty nodes for which three.
            text: `Translated ${applied} of ${outstanding.length}. ${warnings.length} need${warnings.length === 1 ? "s" : ""} a look — ${warnings
              .slice(0, 3)
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              .map((w: any) => w.message)
              .join(" ")}`,
          }
          : {
            tone: "ok",
            text: `Translated ${applied} field${applied === 1 ? "" : "s"} into ${languageLabel(activeLanguage)}. Read them before publishing.`,
          },
      );
    } catch {
      setNotice({ tone: "error", text: "Could not reach the translation service." });
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white/95 px-2 py-1.5 shadow-sm backdrop-blur dark:border-(--card-border-color) dark:bg-(--card-color)">
        <Languages size={14} className="shrink-0 text-gray-400" />

        <div className="flex items-center gap-1">
          {languages.map((code) => {
            const isActive = code === activeLanguage;
            const isDefault = code === defaultLanguage;
            return (
              <button
                key={code}
                type="button"
                onClick={() => setActiveLanguage(code)}
                title={
                  isDefault
                    ? `${CONTENT_LANGUAGE_MAP[code]?.label || code} — the default. Button IDs and conditions are built from this language.`
                    : CONTENT_LANGUAGE_MAP[code]?.label || code
                }
                className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  isActive
                    ? "bg-primary text-white shadow-sm"
                    : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5",
                )}
              >
                {languageLabel(code)}
                {isDefault && (
                  <span className={cn("ml-1 text-[9px]", isActive ? "text-white/70" : "text-gray-400")}>
                    default
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {activeLanguage !== defaultLanguage && (
          <>
            <span className="h-4 w-px bg-gray-200 dark:bg-white/10" />
            <span
              className={cn(
                "text-[11px] font-medium tabular-nums",
                outstanding.length > 0 ? "text-amber-600 dark:text-amber-500" : "text-emerald-600",
              )}
            >
              {outstanding.length > 0
                ? `${outstanding.length} field${outstanding.length === 1 ? "" : "s"} left`
                : "complete"}
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={translateMissing}
              disabled={isTranslating || outstanding.length === 0}
              className="h-7 gap-1.5 px-2 text-[11px]"
            >
              {isTranslating ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
              {isTranslating ? "Translating…" : "Fill with AI"}
            </Button>
          </>
        )}
      </div>

      {notice && (
        <div
          className={cn(
            "max-w-120 rounded-md px-2.5 py-1.5 text-[11px] leading-relaxed",
            notice.tone === "ok" && "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
            notice.tone === "warn" && "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-500",
            notice.tone === "error" && "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",
          )}
        >
          {notice.text}
        </div>
      )}
    </div>
  );
}
