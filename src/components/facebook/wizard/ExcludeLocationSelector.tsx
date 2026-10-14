/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { CITY_RADIUS_KM } from "@/src/data/facebook";
import { Input } from "@/src/elements/ui/input";
import { Label } from "@/src/elements/ui/label";
import { Badge } from "@/src/elements/ui/badge";
import { cn } from "@/src/lib/utils";
import { Building2, Globe, Loader2, MapPin, MapPinOff, Search, X } from "lucide-react";

/**
 * Places the ad must NOT reach — "all of Maharashtra except Mumbai".
 *
 * The same Meta location search the included-locations picker uses, without
 * the map: an exclusion is a short list, not something anyone chooses by
 * clicking on a map. Values carry Meta's own keys, as everywhere else.
 */

interface GeoResult {
  key: string;
  name: string;
  type: "country" | "region" | "city" | string;
  label?: string;
  country_code?: string | null;
}

export interface ExcludedGeo {
  countries: string[];
  regions: { key: string; name: string }[];
  cities: { key: string; name: string; radius?: number; distance_unit?: string }[];
}

interface ExcludeLocationSelectorProps {
  value: ExcludedGeo;
  onChange: (next: ExcludedGeo) => void;
}

const typeMeta: Record<string, { icon: React.ElementType; className: string; label: string }> = {
  country: { icon: Globe, className: "bg-rose-500/10 text-rose-600 border-rose-500/20", label: "Country" },
  region: { icon: Building2, className: "bg-rose-500/10 text-rose-600 border-rose-500/20", label: "Region" },
  city: { icon: MapPin, className: "bg-rose-500/10 text-rose-600 border-rose-500/20", label: "City" },
};

export const ExcludeLocationSelector: React.FC<ExcludeLocationSelectorProps> = ({ value, onChange }) => {
  const { t } = useTranslation();
  const current = useMemo<ExcludedGeo>(
    () => ({
      countries: value?.countries || [],
      regions: value?.regions || [],
      cities: value?.cities || [],
    }),
    [value],
  );
  const total = current.countries.length + current.regions.length + current.cities.length;

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeoResult[]>([]);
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
        const res = await fetch(
          `/api/facebook-ads/geo-search?q=${encodeURIComponent(term)}&types=country,region,city&limit=25`,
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
  }, [query]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const isSelected = useCallback(
    (item: GeoResult) => {
      if (item.type === "country") return current.countries.includes(item.key);
      if (item.type === "region") return current.regions.some((r) => r.key === item.key);
      if (item.type === "city") return current.cities.some((c) => c.key === item.key);
      return false;
    },
    [current],
  );

  const add = useCallback(
    (item: GeoResult) => {
      if (isSelected(item)) {
        toast.info(`${item.name} ${t("already_selected", "is already selected")}`);
        return;
      }
      if (item.type === "country") onChange({ ...current, countries: [...current.countries, item.key] });
      else if (item.type === "region") onChange({ ...current, regions: [...current.regions, { key: item.key, name: item.name }] });
      else if (item.type === "city") onChange({ ...current, cities: [...current.cities, { key: item.key, name: item.name, radius: CITY_RADIUS_KM.default, distance_unit: "kilometer" }] });
      setQuery("");
      setResults([]);
      setOpen(false);
    },
    [current, isSelected, onChange, t],
  );

  return (
    <div className="space-y-3">
      <Label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
        <MapPinOff size={14} className="text-primary" />
        {t("exclude_locations", "Exclude Locations")}
        <span className="normal-case font-medium text-[10px] text-slate-400 tracking-normal">{t("optional", "optional")}</span>
      </Label>

      <div className="relative" ref={boxRef}>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => results.length > 0 && setOpen(true)}
            placeholder={t("search_exclude_locations", "Search a place to leave out, e.g. a city inside a targeted state")}
            className="h-12 pl-9 pr-9 bg-white dark:bg-(--page-body-bg) border-slate-200 dark:border-(--card-border-color)"
          />
          {searching && <Loader2 className="w-4 h-4 animate-spin text-emerald-500 absolute right-3 top-1/2 -translate-y-1/2" />}
        </div>

        {open && (
          <div className="absolute z-50 mt-1 w-full max-h-72 overflow-y-auto rounded-lg border border-slate-200 dark:border-(--card-border-color) bg-white dark:bg-(--card-color) shadow-lg">
            {results.length === 0 && !searching && (
              <div className="px-3 py-3 text-xs text-slate-500">{t("no_locations_found", "No locations found")}</div>
            )}
            {results.map((item) => {
              const meta = typeMeta[item.type] || typeMeta.city;
              const Icon = meta.icon;
              const already = isSelected(item);
              return (
                <button
                  type="button"
                  key={`${item.type}:${item.key}`}
                  onClick={() => add(item)}
                  disabled={already}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors",
                    already && "opacity-50 cursor-not-allowed",
                  )}
                >
                  <Icon size={14} className="text-slate-400 shrink-0" />
                  <span className="flex-1 text-sm text-slate-700 dark:text-slate-200 truncate">{item.label || item.name}</span>
                  <Badge variant="outline" className={cn("text-[10px] shrink-0", meta.className)}>{meta.label}</Badge>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {total === 0 ? (
        <p className="text-[11px] text-slate-400">{t("no_exclusion_hint", "Nothing excluded.")}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {current.countries.map((code) => (
            <Badge key={`c-${code}`} variant="outline" className={cn("gap-1.5 py-1.5 pl-2 pr-1.5", typeMeta.country.className)}>
              <Globe size={12} />
              {code}
              <button type="button" onClick={() => onChange({ ...current, countries: current.countries.filter((c) => c !== code) })} aria-label={`Remove ${code}`}>
                <X size={12} className="opacity-60 hover:opacity-100" />
              </button>
            </Badge>
          ))}
          {current.regions.map((r) => (
            <Badge key={`r-${r.key}`} variant="outline" className={cn("gap-1.5 py-1.5 pl-2 pr-1.5", typeMeta.region.className)}>
              <Building2 size={12} />
              {r.name}
              <button type="button" onClick={() => onChange({ ...current, regions: current.regions.filter((x) => x.key !== r.key) })} aria-label={`Remove ${r.name}`}>
                <X size={12} className="opacity-60 hover:opacity-100" />
              </button>
            </Badge>
          ))}
          {current.cities.map((c) => (
            <Badge key={`ci-${c.key}`} variant="outline" className={cn("gap-1.5 py-1.5 pl-2 pr-1.5", typeMeta.city.className)}>
              <MapPin size={12} />
              {c.name}
              <button type="button" onClick={() => onChange({ ...current, cities: current.cities.filter((x) => x.key !== c.key) })} aria-label={`Remove ${c.name}`}>
                <X size={12} className="opacity-60 hover:opacity-100" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExcludeLocationSelector;
