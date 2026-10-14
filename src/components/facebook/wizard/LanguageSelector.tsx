/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Badge } from "@/src/elements/ui/badge";
import { cn } from "@/src/lib/utils";
import { Languages, Loader2, Search, X } from "lucide-react";

/**
 * Language targeting. Meta calls them locales and takes only its own numeric
 * keys, so — like locations and interests — the client picks from Meta's
 * list and the key travels with the choice.
 */

export interface MetaLocale {
  key: number;
  name: string;
}

interface LanguageSelectorProps {
  value: MetaLocale[];
  onChange: (next: MetaLocale[]) => void;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ value, onChange }) => {
  const { t } = useTranslation();
  const selected = useMemo(() => (Array.isArray(value) ? value : []), [value]);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MetaLocale[]>([]);
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const term = query.trim();
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      if (term.length < 2) {
        setResults([]);
        setSearching(false);
        return;
      }
      setSearching(true);
      try {
        const res = await fetch(`/api/facebook-ads/locale-search?q=${encodeURIComponent(term)}&limit=25`, { signal: controller.signal });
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
  }, [query]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const add = useCallback(
    (item: MetaLocale) => {
      if (selected.some((s) => s.key === item.key)) {
        toast.info(`${item.name} ${t("already_selected", "is already selected")}`);
        return;
      }
      onChange([...selected, { key: item.key, name: item.name }]);
      setQuery("");
      setResults([]);
      setOpen(false);
    },
    [selected, onChange, t],
  );

  const remove = useCallback((key: number) => onChange(selected.filter((s) => s.key !== key)), [selected, onChange]);

  return (
    <div className="space-y-3">
      <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
        <Languages size={14} className="text-primary" />
        {t("language_targeting", "Languages")}
        <span className="normal-case font-medium text-[10px] text-slate-400 tracking-normal">{t("optional", "optional")}</span>
      </Label>

      <div className="relative" ref={boxRef}>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => results.length > 0 && setOpen(true)}
            placeholder={t("search_languages", "Search languages, e.g. Hindi, Marathi, English")}
            className="h-12 pl-9 pr-9 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)"
          />
          {searching && <Loader2 className="w-4 h-4 animate-spin text-emerald-500 absolute right-3 top-1/2 -translate-y-1/2" />}
        </div>

        {open && (
          <div className="absolute z-50 mt-1 w-full max-h-72 overflow-y-auto rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) shadow-lg">
            {results.length === 0 && !searching && (
              <div className="px-3 py-3 text-xs text-slate-500">{t("no_languages_found", "No languages found.")}</div>
            )}
            {results.map((item) => {
              const already = selected.some((s) => s.key === item.key);
              return (
                <button
                  type="button"
                  key={item.key}
                  onClick={() => add(item)}
                  disabled={already}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors",
                    already && "opacity-50 cursor-not-allowed",
                  )}
                >
                  <Languages size={14} className="text-slate-400 shrink-0" />
                  <span className="flex-1 text-sm text-slate-700 dark:text-slate-200 truncate">{item.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {selected.length === 0 ? (
        <p className="text-[11px] text-slate-400">
          {t("no_language_selected_hint", "No language chosen — the ad reaches people in any language.")}
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {selected.map((item) => (
            <Badge
              key={item.key}
              variant="outline"
              className="gap-1.5 py-1.5 pl-2 pr-1.5 text-sky-700 border-sky-200 bg-sky-50/60 dark:text-sky-300 dark:border-sky-900/50 dark:bg-sky-950/20"
            >
              <Languages size={12} />
              {item.name}
              <button type="button" onClick={() => remove(item.key)} aria-label={`Remove ${item.name}`}>
                <X size={12} className="opacity-60 hover:opacity-100" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageSelector;
