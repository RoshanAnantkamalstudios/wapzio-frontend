/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Badge } from "@/src/elements/ui/badge";
import { cn } from "@/src/lib/utils";
import { Heart, Loader2, Search, Users, X } from "lucide-react";

/**
 * Interest targeting, built the same way as the location picker next to it.
 *
 * Deliberately a search over Meta's own index rather than a text box. Meta
 * matches an interest by ITS OWN id, so a typed word has nothing it can match
 * — the previous field accepted free text and produced an ad set with no
 * interest targeting on it and no error to say so. Here the id travels with
 * every choice, because the choice came from Meta.
 */

export interface MetaInterest {
  id: string;
  name: string;
  audience_lower?: number | null;
  audience_upper?: number | null;
  path?: string[];
  topic?: string | null;
}

interface InterestSelectorProps {
  value: MetaInterest[];
  onChange: (next: MetaInterest[]) => void;
}

/** Meta accepts more, but a list past this stops being a decision. */
const MAX_INTERESTS = 25;

const compact = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });

const audienceLabel = (item: MetaInterest) => {
  const lower = item.audience_lower;
  const upper = item.audience_upper;
  if (!lower && !upper) return null;
  if (lower && upper && lower !== upper) return `${compact.format(lower)} – ${compact.format(upper)}`;
  return compact.format((upper || lower) as number);
};

export const InterestSelector: React.FC<InterestSelectorProps> = ({ value, onChange }) => {
  const { t } = useTranslation();
  // Memoised so the empty-array fallback is not a fresh reference each render,
  // which would rebuild the add/remove callbacks on every keystroke.
  const selected = useMemo(() => (Array.isArray(value) ? value : []), [value]);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MetaInterest[]>([]);
  const [searching, setSearching] = useState(false);
  const [openResults, setOpenResults] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  // Same debounce shape as GeoLocationSelector: every state change happens
  // inside the timeout, never in the effect body, so a keystroke does not
  // re-render before the request is even scheduled.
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
        const res = await fetch(
          `/api/facebook-ads/interest-search?q=${encodeURIComponent(term)}&limit=25`,
          { signal: controller.signal },
        );
        const json = await res.json();
        setResults(Array.isArray(json?.data) ? json.data : []);
        setOpenResults(true);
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
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setOpenResults(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const add = useCallback(
    (item: MetaInterest) => {
      if (selected.some((s) => s.id === item.id)) {
        toast.info(`${item.name} ${t("already_selected", "is already selected")}`);
        return;
      }
      if (selected.length >= MAX_INTERESTS) {
        toast.error(t("interest_limit_reached", `You can target up to ${MAX_INTERESTS} interests.`));
        return;
      }
      // Only what Meta needs and what the review screen shows is kept — the
      // description and topic are search affordances, not targeting.
      onChange([
        ...selected,
        {
          id: item.id,
          name: item.name,
          audience_lower: item.audience_lower ?? null,
          audience_upper: item.audience_upper ?? null,
          path: item.path || [],
        },
      ]);
      setQuery("");
      setResults([]);
      setOpenResults(false);
    },
    [selected, onChange, t],
  );

  const remove = useCallback(
    (id: string) => onChange(selected.filter((s) => s.id !== id)),
    [selected, onChange],
  );

  return (
    <div className="space-y-3">
      <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
        <Heart size={14} className="text-primary" />
        {t("interest_targeting", "Interest Targeting")}
        <span className="normal-case font-medium text-[10px] text-slate-400 tracking-normal">
          {t("optional", "optional")}
        </span>
      </Label>

      <div className="relative" ref={searchBoxRef}>
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => results.length > 0 && setOpenResults(true)}
            placeholder={t("search_interests", "Search interests, e.g. yoga, real estate, online shopping")}
            className="h-12 pl-9 pr-9 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)"
          />
          {searching && (
            <Loader2 className="w-4 h-4 animate-spin text-emerald-500 absolute right-3 top-1/2 -translate-y-1/2" />
          )}
        </div>

        {openResults && (
          <div className="absolute z-50 mt-1 w-full max-h-72 overflow-y-auto rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) shadow-lg">
            {results.length === 0 && !searching && (
              <div className="px-3 py-3 text-xs text-slate-500">
                {t("no_interests_found", "No interests found. Meta only offers interests it tracks — try a broader word.")}
              </div>
            )}
            {results.map((item) => {
              const already = selected.some((s) => s.id === item.id);
              const size = audienceLabel(item);
              // "Interests > Fitness and wellness > Yoga" — without it, two
              // interests with the same name cannot be told apart.
              const breadcrumb = (item.path || []).join(" › ");
              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => add(item)}
                  disabled={already}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors",
                    already && "opacity-50 cursor-not-allowed",
                  )}
                >
                  <Heart size={14} className="text-slate-400 shrink-0" />
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm text-slate-700 dark:text-slate-200 truncate">
                      {item.name}
                    </span>
                    {breadcrumb && (
                      <span className="block text-[10px] text-slate-400 truncate">{breadcrumb}</span>
                    )}
                  </span>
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
          {t(
            "no_interest_selected_hint",
            "No interests chosen — the ad reaches everyone who matches the location, age and gender above.",
          )}
        </p>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {selected.map((item) => (
              <Badge
                key={item.id}
                variant="outline"
                className="gap-1.5 py-1.5 pl-2 pr-1.5 text-emerald-700 border-emerald-200 bg-emerald-50/60 dark:text-emerald-300 dark:border-emerald-900/50 dark:bg-emerald-950/20"
              >
                <Heart size={12} />
                {item.name}
                <button type="button" onClick={() => remove(item.id)} aria-label={`Remove ${item.name}`}>
                  <X size={12} className="opacity-60 hover:opacity-100" />
                </button>
              </Badge>
            ))}
          </div>
          <p className="text-[11px] text-slate-400">
            {t(
              "interest_targeting_hint",
              "Meta shows the ad to people matching ANY of these, inside the location and age you set above.",
            )}
          </p>
        </>
      )}
    </div>
  );
};

export default InterestSelector;
