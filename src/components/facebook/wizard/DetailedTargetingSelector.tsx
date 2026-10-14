/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Badge } from "@/src/elements/ui/badge";
import { cn } from "@/src/lib/utils";
import { DETAILED_TARGETING_TYPE_LABELS } from "@/src/data/facebook";
import { Loader2, Lock, Search, SlidersHorizontal, Users, X } from "lucide-react";

/**
 * Behaviour and demographic targeting — Meta's "detailed targeting" beyond
 * interests. Every option comes from Meta's own category search and carries
 * the `type` Meta returned, which is the key the publish must send it under.
 *
 * `disabled` is the Special Ad Category lock: Meta refuses this on housing,
 * employment and credit ads, so the control is taken away with the reason
 * rather than left to fail at publish.
 */

export interface MetaTargetingOption {
  id: string;
  name: string;
  type: string;
  path?: string[];
  audience_lower?: number | null;
  audience_upper?: number | null;
}

interface DetailedTargetingSelectorProps {
  value: MetaTargetingOption[];
  onChange: (next: MetaTargetingOption[]) => void;
  disabled?: boolean;
}

const MAX = 25;
const compact = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });

const audienceLabel = (item: MetaTargetingOption) => {
  const lo = item.audience_lower;
  const hi = item.audience_upper;
  if (!lo && !hi) return null;
  if (lo && hi && lo !== hi) return `${compact.format(lo)} – ${compact.format(hi)}`;
  return compact.format((hi || lo) as number);
};

export const DetailedTargetingSelector: React.FC<DetailedTargetingSelectorProps> = ({ value, onChange, disabled }) => {
  const { t } = useTranslation();
  const selected = useMemo(() => (Array.isArray(value) ? value : []), [value]);

  const [klass, setKlass] = useState<"behaviors" | "demographics">("behaviors");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MetaTargetingOption[]>([]);
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (disabled) return;
    const term = query.trim();
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      // Demographics is a browse on Meta's side, so an empty query is allowed
      // for it; behaviours need at least two characters to be useful.
      if (klass === "behaviors" && term.length < 2) {
        setResults([]);
        setSearching(false);
        return;
      }
      setSearching(true);
      try {
        const res = await fetch(
          `/api/facebook-ads/targeting-category-search?q=${encodeURIComponent(term)}&class=${klass}&limit=25`,
          { signal: controller.signal },
        );
        const json = await res.json();
        setResults(Array.isArray(json?.data) ? json.data : []);
        setOpen(true);
      } catch (err: any) {
        if (err?.name !== "AbortError") setResults([]);
      } finally {
        setSearching(false);
      }
    }, 350);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, klass, disabled]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const add = useCallback(
    (item: MetaTargetingOption) => {
      if (selected.some((s) => s.id === item.id && s.type === item.type)) {
        toast.info(`${item.name} ${t("already_selected", "is already selected")}`);
        return;
      }
      if (selected.length >= MAX) {
        toast.error(t("detailed_targeting_limit", `Up to ${MAX} options. Past that the list stops narrowing the audience.`));
        return;
      }
      onChange([...selected, { id: item.id, name: item.name, type: item.type, path: item.path || [] }]);
      setQuery("");
      setResults([]);
      setOpen(false);
    },
    [selected, onChange, t],
  );

  const remove = useCallback(
    (item: MetaTargetingOption) => onChange(selected.filter((s) => !(s.id === item.id && s.type === item.type))),
    [selected, onChange],
  );

  const typeLabel = (type: string) => DETAILED_TARGETING_TYPE_LABELS[type] || type;

  return (
    <div className={cn("space-y-3", disabled && "opacity-60")}>
      <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
        <SlidersHorizontal size={14} className="text-primary" />
        {t("detailed_targeting", "Behaviours & Demographics")}
        <span className="normal-case font-medium text-[10px] text-slate-400 tracking-normal">{t("optional", "optional")}</span>
      </Label>

      {disabled ? (
        <div className="flex gap-2.5 p-3 rounded-lg bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50">
          <Lock size={14} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <p className="text-[11px] sm:text-xs text-slate-700 dark:text-slate-300">
            {t("detailed_targeting_locked", "A special ad category is declared on step 1. Meta does not allow behaviour or demographic targeting on those ads.")}
          </p>
        </div>
      ) : (
        <>
          <div className="flex gap-2">
            {(["behaviors", "demographics"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setKlass(k);
                  setResults([]);
                  setQuery("");
                }}
                className={cn(
                  "px-3 h-8 rounded-lg border text-xs font-bold transition-all",
                  klass === k
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--page-body-bg) text-slate-500 hover:border-slate-300",
                )}
              >
                {k === "behaviors" ? t("behaviours", "Behaviours") : t("demographics", "Demographics")}
              </button>
            ))}
          </div>

          <div className="relative" ref={boxRef}>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => results.length > 0 && setOpen(true)}
                placeholder={
                  klass === "behaviors"
                    ? t("search_behaviours", "Search behaviours, e.g. frequent travellers, small business owners")
                    : t("search_demographics", "Search demographics, e.g. recently moved, engaged, parents")
                }
                className="h-12 pl-9 pr-9 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)"
              />
              {searching && <Loader2 className="w-4 h-4 animate-spin text-emerald-500 absolute right-3 top-1/2 -translate-y-1/2" />}
            </div>

            {open && (
              <div className="absolute z-50 mt-1 w-full max-h-72 overflow-y-auto rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) shadow-lg">
                {results.length === 0 && !searching && (
                  <div className="px-3 py-3 text-xs text-slate-500">{t("no_targeting_found", "Nothing found. Meta only offers options it tracks — try a broader word.")}</div>
                )}
                {results.map((item) => {
                  const already = selected.some((s) => s.id === item.id && s.type === item.type);
                  const size = audienceLabel(item);
                  const breadcrumb = (item.path || []).join(" › ");
                  return (
                    <button
                      type="button"
                      key={`${item.type}:${item.id}`}
                      onClick={() => add(item)}
                      disabled={already}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors",
                        already && "opacity-50 cursor-not-allowed",
                      )}
                    >
                      <span className="flex-1 min-w-0">
                        <span className="block text-sm text-slate-700 dark:text-slate-200 truncate">{item.name}</span>
                        {breadcrumb && <span className="block text-[10px] text-slate-400 truncate">{breadcrumb}</span>}
                      </span>
                      <Badge variant="outline" className="text-[10px] shrink-0 text-slate-500">{typeLabel(item.type)}</Badge>
                      {size && (
                        <Badge variant="outline" className="text-[10px] shrink-0 gap-1 text-slate-500">
                          <Users size={10} />
                          {size}
                        </Badge>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {selected.length === 0 ? (
            <p className="text-[11px] text-slate-400">
              {t("no_detailed_targeting_hint", "Nothing chosen — the ad reaches everyone who matches the location, age and interests above.")}
            </p>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {selected.map((item) => (
                  <Badge
                    key={`${item.type}:${item.id}`}
                    variant="outline"
                    className="gap-1.5 py-1.5 pl-2 pr-1.5 text-violet-700 border-violet-200 bg-violet-50/60 dark:text-violet-300 dark:border-violet-900/50 dark:bg-violet-950/20"
                  >
                    {item.name}
                    <span className="text-[9px] uppercase tracking-wider opacity-70">{typeLabel(item.type)}</span>
                    <button type="button" onClick={() => remove(item)} aria-label={`Remove ${item.name}`}>
                      <X size={12} className="opacity-60 hover:opacity-100" />
                    </button>
                  </Badge>
                ))}
              </div>
              <p className="text-[11px] text-slate-400">
                {t("detailed_targeting_hint", "Meta shows the ad to people matching ANY of these — adding more widens the audience, it does not narrow it.")}
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default DetailedTargetingSelector;
